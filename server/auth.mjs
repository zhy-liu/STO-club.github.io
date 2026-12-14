import { DatabaseSync } from 'node:sqlite'
import { promisify } from 'node:util'
import { scrypt, randomBytes, randomInt, timingSafeEqual, createHash } from 'node:crypto'
import { mkdirSync, appendFileSync } from 'node:fs'
import nodemailer from 'nodemailer'
const derive = promisify(scrypt)
const token = () => randomBytes(24).toString('hex')
const digest = (x) => createHash('sha256').update(x).digest('hex')
const day = 86400000
export const ensure = (ok, msg = 'invalid') => {
  if (!ok) throw new Error(msg)
}
async function hash(password, salt = token()) {
  return salt + ':' + (await derive(password, salt, 64)).toString('hex')
}
export async function authStore(path, local) {
  mkdirSync(path, { recursive: true, mode: 0o700 })
  const db = new DatabaseSync(path + '/club.sqlite')
  db.exec(`
    CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY, name TEXT NOT NULL UNIQUE COLLATE NOCASE,
      password TEXT NOT NULL,email TEXT UNIQUE,admin INTEGER DEFAULT 0,status TEXT NOT NULL,composer TEXT,created INTEGER);
    CREATE TABLE IF NOT EXISTS sessions(key TEXT PRIMARY KEY,uid INTEGER,expires INTEGER);
    CREATE TABLE IF NOT EXISTS posts(id INTEGER PRIMARY KEY AUTOINCREMENT,uid INTEGER,board INTEGER,parent INTEGER,title TEXT,body TEXT,created INTEGER);
    CREATE TABLE IF NOT EXISTS codes(email TEXT PRIMARY KEY,code TEXT,expires INTEGER,tries INTEGER);
  `)
  const run = (sql, ...p) => db.prepare(sql).run(...p)
  const get = (sql, ...p) => db.prepare(sql).get(...p)
  const fields = 'id,name,email,status,admin,composer,created'
  if (!get('SELECT id FROM users WHERE admin=1')) {
    const initial = process.env.ADMIN_PASSWORD || (local ? token().slice(0, 20) : '')
    ensure(initial.length >= 12 && initial.length <= 128, 'set ADMIN_PASSWORD (12–128 characters)')
    run(
      "INSERT INTO users(name,password,admin,status,created) VALUES('admin',?,1,'active',?)",
      await hash(initial),
      Date.now(),
    )
    if (local && !process.env.ADMIN_PASSWORD) console.log('本机初次登录 admin · 临时密码', initial)
  }
  if (!local) {
    const admin = get('SELECT name,password FROM users WHERE admin=1')
    ensure(
      admin.password !== (await hash(admin.name, admin.password.split(':')[0])),
      'Change the default password locally first',
    )
  }
  const attempts = new Map()
  function rate(key, limit) {
    const now = Date.now()
    if (!attempts.has(key) || attempts.get(key).until < now) attempts.set(key, { until: now + 60000, n: 0 })
    ensure(++attempts.get(key).n <= limit, 'rate')
  }
  const mailer =
    process.env.SMTP_HOST &&
    nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT || 465),
      secure: Number(process.env.SMTP_PORT || 465) === 465,
      requireTLS: true,
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    })
  const cleanEmail = (x) => {
    const e = String(x || '')
      .trim()
      .toLowerCase()
    ensure(
      /^[a-z0-9][a-z0-9._+-]{0,63}@shanghaitech\.edu\.cn$/.test(e) && !e.includes('..') && !e.includes('.@'),
      'domain',
    )
    return e
  }
  const validPassword = (p) => ensure(typeof p === 'string' && p.length >= 8 && p.length <= 128, 'password')
  const validName = (n) => ensure(typeof n === 'string' && /^[\p{L}\p{N}_.-]{2,30}$/u.test(n), 'name')
  const available = (name, email) =>
    ensure(!get('SELECT 1 FROM users WHERE name=? OR email=?', name, email), 'exists')
  const clear = () => {
    run('DELETE FROM sessions WHERE expires<?', Date.now())
    run('DELETE FROM codes WHERE expires<?', Date.now())
    for (const [k, v] of attempts) if (v.until < Date.now()) attempts.delete(k)
  }
  setInterval(clear, 60000).unref()
  function current(req) {
    req.key = digest(req.headers.cookie?.match(/(?:^|; *)sto=([a-f0-9]+)/)?.[1] || '')
    return get(
      'SELECT ' +
        fields +
        " FROM users WHERE status='active' AND id=(SELECT uid FROM sessions WHERE key=? AND expires>?)",
      req.key,
      Date.now(),
    )
  }
  async function handle(route, d, req, res, user) {
    const ip = req.socket.remoteAddress
    const cookie = (value) =>
      res.setHeader(
        'Set-Cookie',
        'sto=' +
          value +
          '; HttpOnly; SameSite=Lax; Path=/; Max-Age=' +
          (value ? 604800 : 0) +
          (process.env.SECURE_COOKIE === '1' ? '; Secure' : ''),
      )
    if (route === 'me') return { user, localMail: local && !mailer }
    if (route === 'login') {
      rate(ip + 'login', 25)
      ensure(typeof d.password === 'string' && d.password.length <= 128)
      const found = get(
        'SELECT * FROM users WHERE name=? OR email=?',
        String(d.name).trim(),
        String(d.name).trim().toLowerCase(),
      )
      const candidate = await hash(d.password, found?.password.split(':')[0])
      ensure(found && timingSafeEqual(Buffer.from(found.password), Buffer.from(candidate)), 'login')
      ensure(found.status === 'active', found.status)
      const value = token()
      run('DELETE FROM sessions WHERE key=?', req.key)
      run('INSERT INTO sessions VALUES(?,?,?)', digest(value), found.id, Date.now() + 7 * day)
      cookie(value)
      return { user: get('SELECT ' + fields + ' FROM users WHERE id=?', found.id) }
    }
    if (route === 'logout') {
      run('DELETE FROM sessions WHERE key=?', req.key)
      cookie('')
      return {}
    }
    if (route === 'code') {
      const email = cleanEmail(d.email)
      rate(ip + 'code', 10)
      rate(email, 1)
      ensure(local || mailer, 'mail')
      const code = String(randomInt(100000, 1000000))
      run('INSERT OR REPLACE INTO codes VALUES(?,?,?,0)', email, digest(code), Date.now() + 600000)
      if (mailer)
        await mailer.sendMail({
          from: process.env.SMTP_FROM || process.env.SMTP_USER,
          to: email,
          subject: '上海科技大学管弦乐团 · 验证码',
          text: 'STO 验证码 / Verification code: ' + code + ' (10 min)',
        })
      else
        appendFileSync(path + '/outbox.txt', new Date().toISOString() + ' ' + email + ' ' + code + '\n', {
          mode: 0o600,
        })
      return {}
    }
    if (route === 'register') {
      const { name, password } = d,
        email = cleanEmail(d.email)
      validPassword(password)
      validName(name)
      available(name, email)
      const check = get('SELECT * FROM codes WHERE email=?', email)
      ensure(check && check.tries < 5 && check.expires > Date.now(), 'code')
      run('UPDATE codes SET tries=tries+1 WHERE email=?', email)
      ensure(check.code === digest(String(d.code)), 'code')
      run('DELETE FROM codes WHERE email=?', email)
      const secret = await hash(password)
      available(name, email)
      run(
        "INSERT INTO users(name,email,password,status,created) VALUES(?,?,?,'pending',?)",
        name,
        email,
        secret,
        Date.now(),
      )
      return {}
    }
    ensure(user, 'auth')
    if (route === 'board') {
      const { board, action, parent, id } = d
      ensure(Number.isInteger(board) && board >= 0 && board < 6)
      if (action === 'publish') {
        rate('post' + user.id, 12)
        const title = String(d.title || '').trim(),
          body = String(d.body || '').trim()
        ensure(body && body.length <= 1800)
        if (parent === null) ensure(title && title.length <= 90)
        else
          ensure(
            Number.isInteger(parent) &&
              (parent === -board - 1 ||
                get('SELECT 1 FROM posts WHERE id=? AND board=? AND parent IS NULL', parent, board)),
          )
        run(
          'INSERT INTO posts(uid,board,parent,title,body,created) VALUES(?,?,?,?,?,?)',
          user.id,
          board,
          parent,
          parent === null ? title : null,
          body,
          Date.now(),
        )
      } else if (action === 'remove') {
        ensure(Number.isInteger(id) && id > 0)
        const author = get('SELECT uid FROM posts WHERE id=? AND board=?', id, board)
        ensure(author && (author.uid === user.id || user.admin), 'forbidden')
        run('DELETE FROM posts WHERE id=? OR parent=?', id, id)
      }
      const rows = db
        .prepare(
          'SELECT posts.*,users.name FROM posts JOIN users ON users.id=posts.uid WHERE board=? ORDER BY posts.id DESC',
        )
        .all(board)
      return { rows }
    }
    if (route === 'password') {
      validPassword(d.password)
      rate(ip + 'pwd', 10)
      const old = get('SELECT password FROM users WHERE id=?', user.id).password
      ensure(typeof d.old === 'string' && old === (await hash(d.old, old.split(':')[0])), 'login')
      run('UPDATE users SET password=? WHERE id=?', await hash(d.password), user.id)
      run('DELETE FROM sessions WHERE uid=? AND key!=?', user.id, req.key)
      return {}
    }
    if (route === 'symbol') {
      ensure(Number.isInteger(d.composer) && d.composer >= 0 && d.composer < 32)
      run('UPDATE users SET composer=? WHERE id=?', String(d.composer), user.id)
      return { user: { ...user, composer: String(d.composer) } }
    }
    ensure(user.admin, 'forbidden')
    if (route === 'add') {
      ensure(Array.isArray(d.list) && d.list.length && d.list.length <= 100)
      const names = new Set(),
        rows = []
      for (const { name, password } of d.list) {
        validName(name)
        validPassword(password)
        available(name, null)
        ensure(!names.has(name.toLowerCase()), 'exists')
        names.add(name.toLowerCase())
        rows.push([name, await hash(password)])
      }
      db.exec('BEGIN')
      try {
        for (const [n, p] of rows) {
          available(n, null)
          run("INSERT INTO users(name,password,status,created) VALUES(?,?,'active',?)", n, p, Date.now())
        }
        db.exec('COMMIT')
      } catch (e) {
        db.exec('ROLLBACK')
        throw e
      }
    } else if (route === 'review') {
      ensure(Number.isInteger(d.id) && ['active', 'disabled', 'rejected'].includes(d.status))
      run('UPDATE users SET status=? WHERE id=? AND admin=0', d.status, d.id)
      if (d.status !== 'active')
        run('DELETE FROM sessions WHERE uid=? AND uid IN (SELECT id FROM users WHERE admin=0)', d.id)
    } else ensure(route === 'users')
    return {
      users: db
        .prepare('SELECT ' + fields + " FROM users ORDER BY status='pending' DESC, created DESC")
        .all(),
    }
  }
  return { current, handle, rate }
}
