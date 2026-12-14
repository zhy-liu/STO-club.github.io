import { test } from 'node:test'
import assert from 'node:assert/strict'
import { start, view, play } from '../server/games.mjs'
import { bestHand, evaluate, pattern, beats } from '../server/cards.mjs'
import { simulate, rack } from '../src/pool.mjs'
import { advanceDuel, composers } from '../src/composers.js'
import { existsSync } from 'node:fs'
function room(kind, n = 3) {
  return { kind, game: start(kind, 1), people: Array.from({ length: n }, (_, i) => ({ id: i + 1 })) }
}
test('poker rankings: ace-low straights, ties, kickers, best of seven', () => {
  assert.equal(evaluate([12, 0, 14, 15, 16]).tier, 4)
  assert.equal(evaluate([12, 0, 1, 2, 3]).tier, 8)
  assert.equal(evaluate([0, 1, 2, 3, 4]).score, evaluate([13, 14, 15, 16, 17]).score)
  assert.ok(evaluate([5, 18, 11, 8, 7]).score > evaluate([5, 18, 11, 8, 6]).score)
  assert.equal(bestHand([12, 25, 38, 1, 14, 27, 7]).tier, 6)
})
test('five-card draw hides other hands and validates swaps', () => {
  const r = room('poker', 6)
  play(r, 1, { action: 'deal' })
  const mine = view(r, 1).game
  assert.deepEqual(Object.keys(mine.hands), ['1'])
  assert(!mine.deck)
  assert.throws(() => play(r, 1, { swap: [0, 0] }))
  for (const { id } of r.people) play(r, id, { swap: [0, 1, 2] })
  assert.equal(r.game.phase, 'show')
  assert.equal(new Set(Object.values(r.game.hands).flat()).size, 30)
})
test('Texas hold’em advances through each street and rotates the button', () => {
  for (const n of [2, 3, 6]) {
    const r = room('texas', n)
    play(r, 1, { action: 'deal' })
    const g = r.game
    assert.equal(g.turn, n === 2 ? 1 : n === 3 ? 1 : 4)
    assert.throws(() => play(r, g.turn, { action: 'raise', amount: 3 }))
    for (const count of [0, 3, 4, 5]) {
      assert.equal(g.board.length, count)
      for (let i = 0; i < n; i++) play(r, g.turn, { action: 'call' })
    }
    assert.equal(g.phase, 'show')
    assert.equal(
      g.results.reduce((v, p) => v + p.net, 0),
      0,
    )
    play(r, 1, { action: 'deal' })
    assert.equal(g.dealer, 2)
    play(r, g.turn, { action: 'raise', amount: 100 })
    while (g.phase === 'bet') play(r, g.turn, { action: 'call' })
    assert.equal(
      g.results.reduce((v, p) => v + p.win, 0),
      n * 100,
    )
  }
})
test('hand ends immediately when all but one fold', () => {
  const r = room('texas')
  play(r, 1, { action: 'deal' })
  play(r, 1, { action: 'fold' })
  play(r, 2, { action: 'fold' })
  assert.equal(r.game.results[2].win, 3)
})
test('Dou Dizhu ranks, legal runs, planes, bombs and rocket', () => {
  const ranks = (s) => {
    const seen = {}
    return [...s].map((c) => {
      if (c === 'x') return 52
      if (c === 'X') return 53
      const count = seen[c] || 0
      seen[c] = count + 1
      return '23456789TJQKA'.indexOf(c) + 13 * count
    })
  }
  const shape = (s) => pattern(ranks(s))
  for (const [str, type] of Object.entries({
    3334: 'plusOne',
    33344: 'plusPair',
    334455: 'runPairs',
    444555: 'plane3',
    55566689: 'plane4',
    3334445566: 'plane5',
    444467: 'fourTwo',
    55557788: 'fourPairs',
    TJQKA: 'straight',
  }))
    assert.equal(shape(str)?.type, type)
  assert(!shape('JQKA2'))
  assert(beats(shape('xX'), shape('2222')))
  assert(beats(shape('3333'), shape('2')))
  assert(!beats(shape('222'), shape('33')))
})
test('landlord bid conceals bottom, checks turns, resets lead, completes game', () => {
  const r = room('landlord'),
    g = r.game
  play(r, 1, { action: 'deal' })
  assert(!view(r, 1).game.bottom)
  assert.equal(g.hands[1].length, 17)
  play(r, g.turn, { action: 'bid', bid: 3 })
  const uid = g.turn
  assert.equal(g.hands[uid].length, 20)
  assert.throws(() => play(r, uid, { action: 'pass' }))
  for (let i = 0; i < 20; i++) {
    play(r, uid, { action: 'cards', cards: [g.hands[uid][0]] })
    if (g.winner) break
    play(r, g.turn, { action: 'pass' })
    play(r, g.turn, { action: 'pass' })
    assert.equal(g.prev, null)
  }
  assert.equal(g.winner, uid)
})
test('pool motion is deterministic and the server enforces turns', () => {
  const r = room('pool', 2)
  assert.throws(() => play(r, 2, { angle: 0, power: 70 }))
  play(r, 1, { angle: 0, power: 70 })
  assert.deepEqual(r.game.balls, simulate(rack(), 0, 70).balls)
  assert.throws(() => play(r, 1, { angle: 0, power: 70 }))
})
test('truth stays on one prompt until next turn', () => {
  const r = room('truth')
  play(r, 1, { action: 'truth' })
  assert.throws(() => play(r, 1, { action: 'dare' }))
  play(r, 1, { action: 'next' })
  assert.equal(r.game.turn, 2)
})
test('music shares timestamp, track, movement and seek position', () => {
  const r = room('music')
  const data = { position: 37, track: 0, movement: 2, playing: true }
  play(r, 1, data)
  assert.equal(view(r, 2).game.position, 37)
  assert.throws(() => play(r, 2, { ...data, track: 2 }))
  assert.throws(() => play(r, 2, { ...data, position: -1 }))
})
test('32 distinct profiles with local portraits', () => {
  assert.equal(new Set(composers.map((c) => c.id)).size, 32)
  assert.deepEqual(
    [0, 1, 2].map((e) => composers.filter((c) => c.era === e).length),
    [8, 8, 16],
  )
  for (const c of composers) assert(existsSync('public/assets/composers/' + c.id + '.webp'))
})
test('composer showdown keeps the winner against one new challenger until one remains', () => {
  for (const size of [4, 8, 16, 32]) {
    const lineup = Array.from({ length: size }, (_, i) => i)
    for (const strategy of ['left', 'right', 'alternate']) {
      let queue = lineup
      assert.deepEqual(advanceDuel(queue, size - 1), lineup)
      let winner = lineup[0]
      for (let n = 1; n < size; n++) {
        assert.deepEqual(queue.slice(0, 2), [winner, lineup[n]])
        if (strategy === 'right' || (strategy === 'alternate' && n % 2)) winner = lineup[n]
        queue = advanceDuel(queue, winner)
      }
      assert.deepEqual(queue, [winner])
      assert.deepEqual(advanceDuel(queue, winner), [winner])
    }
  }
})
