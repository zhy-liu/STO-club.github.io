import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { authStore } from '../server/auth.mjs'

test('local mail, review, login, forum ownership and disabling an account', async () => {
  // Keep test accounts and email codes out of the project database.
  delete process.env.SMTP_HOST
  process.env.ADMIN_PASSWORD = crypto.randomUUID()
  const path = mkdtempSync(join(tmpdir(), 'sto-auth-'))
  const store = await authStore(path, true)
  function client() {
    const req = { socket: { remoteAddress: '127.0.0.1' }, headers: {} }
    const res = {
      setHeader(name, value) {
        if (name === 'Set-Cookie') req.headers.cookie = value.split(';')[0]
      },
    }
    return (route, d = {}) => store.handle(route, d, req, res, store.current(req))
  }
  const admin = client(),
    member = client(),
    guest = client()
  await admin('login', { name: 'admin', password: process.env.ADMIN_PASSWORD })
  const roster = [
    { name: 'violin', password: crypto.randomUUID() },
    { name: 'cello', password: crypto.randomUUID() },
  ]
  await assert.rejects(guest('add', { list: roster }), /auth/)
  await assert.rejects(guest('login', roster[0]), /login/)
  await assert.rejects(admin('add', { list: [...roster, roster[0]] }), /exists/)
  await assert.rejects(guest('login', roster[0]), /login/)
  const imported = await admin('add', { list: roster })
  assert.equal(imported.users.filter((u) => u.status === 'active' && !u.admin).length, 2)
  for (const entry of roster) {
    const player = client()
    const { user } = await player('login', entry)
    assert.equal(user.admin, 0)
    await assert.rejects(player('add', { list: roster }), /forbidden/)
    await player('logout')
    await assert.rejects(player('symbol', { composer: 0 }), /auth/)
  }
  const email = 'test@shanghaitech.edu.cn',
    data = { email, name: 'oboe', password: crypto.randomUUID() }
  await assert.rejects(member('code', { email: email + '.example.org' }), /domain/)
  await assert.rejects(member('code', { email: 'test@myshanghaitech.edu.cn' }), /domain/)
  await member('code', { email })
  const code = readFileSync(join(path, 'outbox.txt'), 'utf8').trim().slice(-6)
  await assert.rejects(member('register', { ...data, code: '000000' }), /code/)
  await member('register', { ...data, code })
  await assert.rejects(member('login', data), /pending/)
  const { users } = await admin('users')
  const id = users.find((u) => u.email === email).id
  assert(!users.some((u) => u.password))
  await admin('review', { id, status: 'active' })
  await member('login', data)
  await assert.rejects(member('users'), /forbidden/)
  await assert.rejects(guest('board', { board: 0 }), /auth/)
  const post = { board: 0, action: 'publish', parent: null, title: 'Hello', body: 'Music' }
  const {
    rows: [row],
  } = await admin('board', post)
  await member('board', { ...post, parent: row.id })
  await assert.rejects(member('board', { board: 0, action: 'remove', id: row.id }), /forbidden/)
  assert.equal((await member('board', { board: 0 })).rows.length, 2)
  assert.equal((await member('board', { board: 1 })).rows.length, 0)
  await admin('board', { board: 0, action: 'remove', id: row.id })
  assert.equal((await member('board', { board: 0 })).rows.length, 0)
  await admin('review', { id, status: 'disabled' })
  await assert.rejects(member('board', { board: 0 }), /auth/)
})
