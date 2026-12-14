import { rack, simulate } from '../src/pool.mjs'
import { cleanChoice, dinnerPicks, duplicateChoice } from '../src/food.js'

import { randomInt, check, evaluate, shuffle, texas, landlord } from './cards.mjs'
export const kinds = ['pool', 'poker', 'truth', 'music', 'texas', 'landlord', 'dinner']
export function start(kind, first, track = 0) {
  if (kind === 'dinner') return { options: dinnerPicks.map((dish) => dish.title[0]), votes: {} }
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
  if (kind === 'dinner') {
    if (data.action === 'add') {
      check(typeof data.text === 'string' && data.text.length <= 40 && g.options.length < 48)
      const text = cleanChoice(data.text)
      check(text && !duplicateChoice(g.options, text))
      g.options.push(text)
    } else {
      check(data.action === 'vote')
      if (data.index === null) delete g.votes[uid]
      else {
        check(Number.isInteger(data.index) && data.index >= 0 && data.index < g.options.length)
        g.votes[uid] = data.index
      }
    }
    return
  }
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
  if (room.kind === 'dinner') {
    const counts = game.options.map(() => 0)
    for (const { id } of room.people) if (game.votes[id] !== undefined) counts[game.votes[id]]++
    game = { options: game.options, counts, choice: game.votes[uid] ?? null }
  }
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
