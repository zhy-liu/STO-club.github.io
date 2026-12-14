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
  await member('board', { ...post, board: 6, parent: -8 })
  await assert.rejects(member('board', { ...post, board: 9, parent: -8 }), /invalid/)
  await member('board', { ...post, board: 9, parent: -11 })
  await assert.rejects(member('board', { ...post, board: 7, tier: 'unknown' }), /invalid/)
  const dish = { ...post, board: 7, tier: '夯', title: 'Soup', body: '' }
  await member('board', dish)
  assert.equal((await admin('board', { board: 7 })).rows[0].tier, dish.tier)
  assert.equal((await admin('board', { board: 8 })).rows.length, 0)

  const day = '2099-01-01'
  const slot = { day, from: '18:00', to: '19:00', action: 'book', program: 'Trio' }
  await assert.rejects(guest('bookings', slot), /auth/)
  const {
    rows: [booking],
  } = await member('bookings', slot)
  assert.equal(booking.program, 'Trio')
  assert.equal((await admin('bookings', { day })).rows[0].program, null)
  await assert.rejects(admin('bookings', { ...slot, from: '18:59' }), /conflict/)
  await admin('bookings', { ...slot, from: '19:00', to: '20:00' })
  const cancel = { action: 'cancel', day, id: booking.id }
  await assert.rejects(admin('bookings', cancel), /forbidden/)
  assert.equal((await member('bookings', cancel)).rows.length, 1)

  await assert.rejects(
    guest('feedback', { topic: 'UI', area: 'Home', rating: '9', suggestion: 'Test' }),
    /invalid/,
  )
  await guest('feedback', { topic: 'UI', area: 'Home', rating: '5', suggestion: 'Test' })
  await guest('apply', { name: 'Demo', grade: '1', college: 'School', instrument: 'Oboe', years: '1.5' })
  const visit = { name: 'Example', email: 'demo@example.org', visitDay: day, visitors: '2', piece: 'Jupiter' }
  await assert.rejects(guest('observe', { ...visit, visitDay: '2099-02-30' }), /invalid/)
  await guest('observe', visit)
  await assert.rejects(member('applications'), /forbidden/)
  const { rows: responses } = await admin('applications')
  assert.deepEqual(
    responses.map((r) => r.kind),
    ['observe', 'apply', 'feedback'],
  )
  assert.equal(responses[0].entry.piece, 'Jupiter')
  await admin('review', { id, status: 'disabled' })
  await assert.rejects(member('board', { board: 0 }), /auth/)
})
