import { createServer } from 'node:http'
import { createReadStream, statSync } from 'node:fs'
import { resolve, extname, sep } from 'node:path'
import { randomBytes } from 'node:crypto'
import { authStore, ensure } from './server/auth.mjs'
import { start, play, view, kinds } from './server/games.mjs'

const host = process.env.HOST || '127.0.0.1',
  port = Number(process.env.PORT || 5173)
const local = ['127.0.0.1', 'localhost', '::1'].includes(host)
const store = await authStore(process.env.DATA_DIR || '.data', local)
const rooms = new Map()
function leave(room, uid) {
  room.seen.delete(uid)
  room.people = room.people.filter((p) => p.id !== uid)
  if (!room.people.length) {
    rooms.delete(room.id)
    return
  }
  if (['poker', 'texas', 'landlord'].includes(room.kind)) room.game = start(room.kind)
  if (room.game.turn === uid) {
    room.game.turn = room.people[0].id
    room.game.prompt = null
  }
  if (room.kind === 'pool') room.game = start('pool', room.people[0].id)
  if (room.kind === 'dinner') delete room.game.votes[uid]
}
// A closed browser should not strand a game. Allow time to reconnect first.
setInterval(() => {
  for (const [id, r] of rooms) {
    if (Date.now() - r.active > 6 * 3600000) {
      rooms.delete(id)
      continue
    }
    if (r.people.length > 1) {
      for (const [uid, seen] of r.seen) if (Date.now() - seen > 180000) leave(r, uid)
    }
  }
}, 30000).unref()
const participant = ({ id, name, composer }) => ({ id, name, composer })
function events(route, d, user) {
  ensure(user, 'auth')
  if (route === 'create') {
    store.rate('create' + user.id, 24)
    ensure(kinds.includes(d.kind))
    const id = randomBytes(5).toString('hex').toUpperCase()
    const track = Number.isInteger(d.track) && d.track >= 0 && d.track < 5 ? d.track : 0
    const room = {
      id,
      people: [participant(user)],
      active: Date.now(),
      seen: new Map([[user.id, Date.now()]]),
      kind: d.kind,
      game: start(d.kind, user.id, track),
      chat: [],
    }
    if (
      d.kind === 'music' &&
      track === 0 &&
      Number.isInteger(d.movement) &&
      d.movement >= 0 &&
      d.movement < 4
    )
      room.game.movement = d.movement
    rooms.set(id, room)
    return view(room, user.id)
  }
  const room = rooms.get(d.id)
  ensure(room, 'gone')
  const me = room.people.find((p) => p.id === user.id)
  if (route === 'join' && !me) {
    ensure(
      room.people.length < ({ pool: 2, poker: 6, texas: 6, landlord: 3, dinner: 48 }[room.kind] || 40),
      'full',
    )
    ensure(!room.game.phase || ['lobby', 'show'].includes(room.game.phase), 'busy')
    room.people.push(participant(user))
    if (['poker', 'texas', 'landlord'].includes(room.kind)) room.game = start(room.kind)
  } else {
    ensure(me, 'gone')
    me.composer = user.composer
    if (route === 'leave') {
      leave(room, user.id)
      return {}
    }
    if (route === 'play') play(room, user.id, d)
    if (route === 'chat') {
      store.rate('chat' + user.id, 40)
      ensure(typeof d.text === 'string' && d.text.trim() && d.text.length <= 240)
      room.chat.push({ name: user.name, text: d.text.trim() })
      if (room.chat.length > 60) room.chat.shift()
    }
  }
  room.active = Date.now()
  room.seen.set(user.id, room.active)
  return view(room, user.id)
}
const types = {
  '.js': 'text/javascript',
  '.html': 'text/html',
  '.css': 'text/css',
  '.svg': 'image/svg+xml',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
}
const dev = process.argv.includes('--dev')
ensure(!dev || local, 'Dev server is local only')
const vite = dev
  ? await (
      await import('vite')
    ).createServer({
      server: {
        middlewareMode: true,
        hmr: false,
        fs: { deny: ['.env', '.env.*', '**/.data/**', '**/*.sqlite', '**/server/**', '**/.git/**'] },
      },
      appType: 'spa',
    })
  : null
const server = createServer(async (req, res) => {
  res.setHeader('X-Content-Type-Options', 'nosniff')
  res.setHeader('X-Frame-Options', 'SAMEORIGIN')
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin')
  if (!req.url.startsWith('/api/')) {
    if (dev) return vite.middlewares(req, res)
    const path = req.url.split('?')[0]
    const file = resolve('dist', '.' + (path === '/' ? '/index.html' : path))
    if (!file.startsWith(resolve('dist') + sep) || !statSync(file, { throwIfNoEntry: false })?.isFile()) {
      res.writeHead(404)
      return res.end()
    }
    res.setHeader('Content-Type', types[extname(file)] || 'application/octet-stream')
    createReadStream(file).pipe(res)
    return
  }
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.setHeader('Cache-Control', 'no-store')
  try {
    ensure(req.method === 'POST' && req.headers['content-type'] === 'application/json', 'forbidden')
    if (req.headers.origin) ensure(new URL(req.headers.origin).host === req.headers.host, 'forbidden')
    if (local)
      ensure(
        ['127.0.0.1', 'localhost', '[::1]'].includes(new URL('http://' + req.headers.host).hostname),
        'forbidden',
      )
    let raw = ''
    req.setEncoding('utf8')
    for await (const chunk of req) {
      raw += chunk
      ensure(raw.length <= 50000)
    }
    const d = JSON.parse(raw),
      route = req.url.slice(5),
      user = store.current(req)
    const result = ['create', 'join', 'room', 'leave', 'play', 'chat'].includes(route)
      ? events(route, d, user)
      : await store.handle(route, d, req, res, user)
    res.end(JSON.stringify(result))
  } catch (err) {
    const error = /^[a-zA-Z]{2,25}$/.test(err.message) ? err.message : 'invalid'
    if (err.code || error === 'invalid') console.error(err.code || error)
    res.writeHead(error === 'auth' ? 401 : error === 'forbidden' ? 403 : 400)
    res.end(JSON.stringify({ error }))
  }
})
server.listen(port, host, () => console.log('STO http://' + host + ':' + server.address().port))
