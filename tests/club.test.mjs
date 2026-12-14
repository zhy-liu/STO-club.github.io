import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createTable } from '../src/peer-room.js'
import { bookingSlot, overlaps, shanghaiDay } from '../src/bookings.js'
import { members, sections } from '../src/data.js'
import { featuredDishes } from '../src/food.js'

test('dinner poll uses top picks and counts one editable vote per seat', () => {
  const poll = createTable({ code: 'example', kind: 'dinner' })
  const guest = poll.add()
  assert.deepEqual(poll.snapshot(guest).game.options, ['椒麻鸡拌面', '山东杂粮煎饼'])
  assert.equal(featuredDishes.find((d) => d.title[0] === '自选菜').tier, '拉完了')
  const add = (text) => poll.act(guest, 'play', { action: 'add', text })
  const vote = (id, index) => poll.act(id, 'play', { action: 'vote', index })
  add(' Soup ')
  assert.throws(() => add('soup'))
  assert.throws(() => add('   '))
  assert.throws(() => vote(1, 99))
  vote(1, 0)
  vote(guest, 2)
  vote(guest, 2)
  assert.deepEqual(poll.snapshot(1).game.counts, [1, 0, 1])
  assert.equal(poll.snapshot(guest).game.choice, 2)
  assert.equal(poll.snapshot(guest).game.votes, undefined)
  vote(1, 2)
  assert.deepEqual(poll.snapshot(guest).game.counts, [0, 0, 2])
  vote(1, null)
  poll.drop(guest)
  assert.deepEqual(poll.snapshot(1).game.counts, [0, 0, 0])
})

test('each roster entry has one bilingual instrument in its section', () => {
  assert.deepEqual(
    sections.map((section) => members.filter((m) => m.section === section).length),
    [20, 20, 5],
  )
  assert.equal(new Set(members.map((m) => m.id)).size, 45)
  for (const m of members) {
    assert(m.section.instruments.includes(m.instrument))
    assert(m.instrument.every(Boolean))
  }
})

test('Shanghai dates, invalid slots, and touching endpoints', () => {
  const slot = { day: '2030-02-01', from: '00:10', to: '01:10', program: ' Trio ' }
  const now = Date.parse('2030-01-31T16:01:00Z')
  assert.equal(shanghaiDay(now), slot.day)
  assert.equal(bookingSlot(slot, now).program, 'Trio')
  assert.throws(() => bookingSlot({ ...slot, from: '00:00' }, now), /slot/)
  assert.throws(() => bookingSlot({ ...slot, day: '2030-02-29' }, now), /slot/)
  assert.throws(() => bookingSlot({ ...slot, to: '00:10' }, now), /slot/)
  assert.equal(overlaps(slot, { ...slot, from: '01:10', to: '01:30' }), false)
  assert.equal(overlaps(slot, { ...slot, from: '01:09', to: '03:00' }), true)
})

test('peer host keeps the deck and hands private, handles new arrivals and chat', () => {
  const room = createTable({ code: 'example', kind: 'poker' })
  const guest = room.add()
  room.act(guest, 'chat', { text: 'Hello' })
  room.act(1, 'play', { action: 'deal' })
  assert.throws(() => room.add(), /busy/)
  const view = room.snapshot(guest)
  assert.equal(view.game.deck, undefined)
  assert.deepEqual(Object.keys(view.game.hands), [String(guest)])
  assert.equal(view.game.hands[guest].length, 5)
  assert.equal(room.snapshot(1).chat[0].text, 'Hello')
  room.drop(guest)
  assert.equal(room.snapshot(1).game.phase, 'lobby')
  assert.throws(() => room.act(guest, 'chat', { text: 'Gone' }), /gone/)
})

test('pool limits membership, and music synchronizes the selected movement', () => {
  const pool = createTable({ code: 'example', kind: 'pool' })
  const id = pool.add()
  assert.throws(() => pool.add(), /full/)
  assert.throws(() => pool.act(id, 'play', { angle: 0, power: 1 }))
  pool.drop(id)
  assert.equal(pool.snapshot(1).people.length, 1)
  const music = createTable({ code: 'example', kind: 'music', track: 0, movement: 2 })
  const guest = music.add()
  assert.equal(music.snapshot(guest).game.movement, 2)
  music.act(guest, 'play', { track: 3, movement: 0, position: 25, playing: true })
  assert.equal(music.snapshot(1).game.track, 3)
})
