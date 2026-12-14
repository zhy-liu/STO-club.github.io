import { rack, simulate } from '../src/pool.mjs'

import { randomInt, check, evaluate, shuffle, texas, landlord } from './cards.mjs'
export const kinds = ['pool', 'poker', 'truth', 'music', 'texas', 'landlord']
export function start(kind, first, track = 0) {
  if (kind === 'music') return { track, playing: false, position: 0, at: Date.now(), movement: 0 }
  if (kind === 'truth') return { turn: first, prompt: null, round: 1 }
  if (kind === 'pool') return { turn: first, balls: rack(), points: {}, until: 0 }
  return { phase: 'lobby' }
}

export function play(room, uid, data) {
  const ids = room.people.map((p) => p.id)
  check(ids.includes(uid))
  const { kind, game: g } = room
  const next = () => ids[(ids.indexOf(uid) + 1) % ids.length]
  if (kind === 'texas') return texas(g, ids, uid, data)
  if (kind === 'landlord') return landlord(g, ids, uid, data)
  if (kind === 'music') {
    const { track, movement, position, playing } = data
    check(
      Number.isInteger(track) &&
        track >= 0 &&
        track < 5 &&
        Number.isInteger(movement) &&
        movement >= 0 &&
        movement < (track === 0 ? 4 : 1),
    )
    check(Number.isFinite(position) && position >= 0 && position < 10800 && typeof playing === 'boolean')
    room.game = { track, movement, position, playing, at: Date.now() }
  } else if (kind === 'truth') {
    check(g.turn === uid)
    if (data.action === 'next') {
      g.prompt = null
      g.turn = next()
      g.round++
    } else {
      check(['truth', 'dare'].includes(data.action) && !g.prompt)
      g.prompt = { type: data.action, index: randomInt(10) }
    }
  } else if (kind === 'poker') {
    if (data.action === 'deal') {
      check(g.phase !== 'draw' && ids.length >= 2 && ids.length <= 6)
      g.deck = shuffle()
      g.hands = Object.fromEntries(ids.map((id) => [id, g.deck.splice(0, 5)]))
      g.ready = []
      g.phase = 'draw'
    } else {
      const swap = data.swap
      check(
        g.phase === 'draw' &&
          !g.ready.includes(uid) &&
          Array.isArray(swap) &&
          swap.length <= 3 &&
          new Set(swap).size === swap.length,
      )
      check(swap.every((i) => Number.isInteger(i) && i >= 0 && i < 5))
      swap.forEach((i) => (g.hands[uid][i] = g.deck.pop()))
      g.ready.push(uid)
      if (g.ready.length === ids.length) {
        g.phase = 'show'
        g.results = ids.map((id) => ({ id, ...evaluate(g.hands[id]) })).sort((a, b) => b.score - a.score)
      }
    }
  } else if (kind === 'pool') {
    check(Date.now() >= g.until)
    if (data.action === 'reset') {
      check(g.over || ids[0] === uid)
      room.game = start('pool', ids[0])
      return
    }
    const { angle, power } = data
    check(
      !g.over &&
        g.turn === uid &&
        Number.isFinite(angle) &&
        Number.isFinite(power) &&
        power >= 1 &&
        power <= 100,
    )
    const at = Date.now(),
      before = g.balls
    const { frames, balls, sunk, foul } = simulate(before, angle, power)
    g.last = { at, before, angle, power, foul, sunk }
    g.until = at + (frames.length * 1000) / 60
    g.balls = balls
    if (!foul) g.points[uid] = (g.points[uid] || 0) + sunk
    if (!sunk || foul) g.turn = next()
    g.over = balls.slice(1).every((b) => b.out)
  }
}
export function view(room, uid) {
  let game = room.game
  if (game.hands) {
    const { deck, hands, ...open } = game
    if (game.phase === 'bid') delete open.bottom
    game = {
      ...open,
      counts: Object.fromEntries(Object.entries(hands).map(([key, value]) => [key, value.length])),
      hands: game.phase === 'show' ? hands : { [uid]: hands[uid] },
    }
  }
  return { id: room.id, kind: room.kind, people: room.people, chat: room.chat, game, now: Date.now() }
}
