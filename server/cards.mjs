// Available both in Node and in the shared-device browser games.
export function randomInt(limit) {
  const sample = new Uint32Array(1)
  const ceiling = 2 ** 32 - (2 ** 32 % limit)
  do {
    globalThis.crypto.getRandomValues(sample)
  } while (sample[0] >= ceiling)
  return sample[0] % limit
}
export function check(ok) {
  if (!ok) throw new Error('invalidAction')
}
export function shuffle(size = 52) {
  const cards = Array.from({ length: size }, (_, i) => i)
  for (let i = size - 1; i > 0; i--) {
    const j = randomInt(i + 1)
    ;[cards[i], cards[j]] = [cards[j], cards[i]]
  }
  return cards
}
// Card ids run from 2 to ace in each suit. A higher lexicographic score wins.
export function evaluate(cards) {
  const ranks = cards.map((v) => (v % 13) + 2).sort((a, b) => b - a)
  const groups = [...new Set(ranks)]
    .map((x) => [ranks.filter((k) => k === x).length, x])
    .sort((a, b) => b[0] - a[0] || b[1] - a[1])
  const flush = cards.every((c) => Math.floor(c / 13) === Math.floor(cards[0] / 13))
  const straight =
    groups.length === 5 && (ranks[0] - ranks[4] === 4 ? ranks[0] : ranks.join() === '14,5,4,3,2' ? 5 : 0)
  const [a, b] = groups
  const tier =
    straight && flush
      ? 8
      : a[0] === 4
        ? 7
        : a[0] === 3 && b[0] === 2
          ? 6
          : flush
            ? 5
            : straight
              ? 4
              : a[0] === 3
                ? 3
                : a[0] === 2 && b[0] === 2
                  ? 2
                  : a[0] === 2
                    ? 1
                    : 0
  const values = straight ? [straight] : groups.map((g) => g[1])
  return { tier, score: [tier, ...values].reduce((s, n) => s * 15 + n, 0) * 15 ** (5 - values.length) }
}
export function bestHand(cards) {
  if (cards.length === 5) return evaluate(cards)
  return cards
    .map((_, i) => bestHand(cards.filter((_, j) => j !== i)))
    .reduce((a, b) => (a.score > b.score ? a : b))
}
const after = (ids, id) => ids[(ids.indexOf(id) + 1) % ids.length]
function order(ids, id) {
  const cut = ids.indexOf(id) + 1
  return ids.slice(cut).concat(ids.slice(0, cut))
}
function pay(g, id, amount) {
  g.stack[id] -= amount
  g.bet[id] += amount
  g.total[id] += amount
}
function showdown(g, ids, alive) {
  g.phase = 'show'
  g.turn = null
  const rank = Object.fromEntries(
    alive.map((id) => [id, alive.length > 1 ? bestHand(g.hands[id].concat(g.board)) : { score: 1 }]),
  )
  const payout = Object.fromEntries(ids.map((id) => [id, 0]))
  let last = 0
  for (const level of [...new Set(Object.values(g.total))].sort((a, b) => a - b)) {
    const pot = ids.filter((id) => g.total[id] >= level).length * (level - last)
    last = level
    const eligible = alive.filter((id) => g.total[id] >= level)
    const high = Math.max(...eligible.map((id) => rank[id].score))
    const winners = order(ids, g.dealer).filter((id) => eligible.includes(id) && rank[id].score === high)
    winners.forEach((id, i) => {
      payout[id] += Math.floor(pot / winners.length) + Number(i < pot % winners.length)
    })
  }
  g.results = ids.map((id) => ({ id, ...rank[id], win: payout[id], net: payout[id] - g.total[id] }))
}
// Each hand starts with 100 play chips. Pending contains seats still owed a decision.
function advance(g, ids, uid) {
  const alive = ids.filter((id) => !g.folded.includes(id))
  if (alive.length === 1) return showdown(g, ids, alive)
  const active = alive.filter((id) => g.stack[id] > 0)
  while (true) {
    const actionable = order(ids, uid).filter(
      (id) => active.includes(id) && g.pending.includes(id) && (active.length > 1 || g.bet[id] < g.target),
    )
    if (actionable.length) {
      g.turn = actionable[0]
      return
    }
    if (g.board.length === 5) return showdown(g, ids, alive)
    g.deck.pop()
    g.board.push(...g.deck.splice(0, g.board.length ? 1 : 3))
    g.pending = active
    g.target = 0
    g.minRaise = 2
    ids.forEach((id) => (g.bet[id] = 0))
    uid = g.dealer
  }
}
export function texas(g, ids, uid, { action, amount }) {
  if (action === 'deal') {
    check(ids.length >= 2 && ids.length <= 6 && ['show', 'lobby'].includes(g.phase))
    const dealer = g.dealer ? after(ids, g.dealer) : ids[0]
    const sb = ids.length === 2 ? dealer : after(ids, dealer),
      bb = after(ids, sb)
    Object.assign(g, {
      phase: 'bet',
      board: [],
      hands: {},
      deck: shuffle(),
      total: {},
      bet: {},
      stack: {},
      folded: [],
      dealer,
      pending: ids.slice(),
      target: 2,
      minRaise: 2,
      results: [],
    })
    for (const id of ids) {
      g.stack[id] = 100
      g.bet[id] = 0
      g.total[id] = 0
      g.hands[id] = g.deck.splice(0, 2)
    }
    pay(g, sb, 1)
    pay(g, bb, 2)
    return advance(g, ids, bb)
  }
  check(g.phase === 'bet' && g.turn === uid)
  if (action === 'fold') g.folded.push(uid)
  else if (action === 'call') pay(g, uid, Math.min(g.stack[uid], g.target - g.bet[uid]))
  else {
    check(action === 'raise' && Number.isInteger(amount) && amount > g.target)
    const max = g.bet[uid] + g.stack[uid]
    check(amount <= max && (amount === max || amount - g.target >= g.minRaise))
    check(ids.some((id) => id !== uid && !g.folded.includes(id) && g.stack[id] > 0))
    g.minRaise = Math.max(g.minRaise, amount - g.target)
    g.target = amount
    pay(g, uid, amount - g.bet[uid])
    g.pending = ids.slice()
  }
  g.pending = g.pending.filter((id) => id !== uid)
  advance(g, ids, uid)
}
export const weight = (c) => (c >= 52 ? c - 39 : ((c % 13) + 12) % 13)
export function pattern(cards) {
  const n = cards.length
  const ranks = cards.map(weight).sort((a, b) => a - b)
  const groups = [...new Set(ranks)].map((x) => ({ rank: x, count: ranks.filter((r) => r === x).length }))
  const withCount = (count) => groups.filter((g) => g.count === count).map((g) => g.rank)
  const set = (type, top) => ({ type, top, n })
  const run = (arr) => arr.at(-1) < 12 && arr.at(-1) - arr[0] === arr.length - 1
  if (!n) return
  if (n === 2 && ranks[0] === 13 && ranks[1] === 14) return set('rocket', 14)
  if (groups.length === 1) return set(['', 'single', 'pair', 'triple', 'bomb'][n], ranks[0])
  const fours = withCount(4),
    threes = withCount(3),
    pairs = withCount(2)
  if (n === 4 && threes.length) return set('plusOne', threes[0])
  if (n === 5 && threes.length && pairs.length) return set('plusPair', threes[0])
  if (n === 6 && fours.length) return set('fourTwo', fours[0])
  if (n === 8 && fours.length === 1 && pairs.length === 2) return set('fourPairs', fours[0])
  if (n >= 5 && groups.length === n && run(ranks)) return set('straight', ranks[n - 1])
  if (n >= 6 && pairs.length * 2 === n && run(pairs)) return set('runPairs', pairs.at(-1))
  for (const size of [3, 4, 5]) {
    const len = n / size
    if (!Number.isInteger(len) || len < 2) continue
    for (let i = 0; i + len <= threes.length; i++) {
      const body = threes.slice(i, i + len)
      if (run(body) && (size !== 5 || pairs.length === len)) return set('plane' + size, body.at(-1))
    }
  }
}
export function beats(now, old) {
  if (!now) return false
  if (!old) return true
  if (old.type === 'rocket') return false
  if (now.type === 'rocket' || (now.type === 'bomb' && old.type !== 'bomb')) return true
  return now.type === old.type && now.n === old.n && now.top > old.top
}
function dealLandlord(g, ids) {
  const deck = shuffle(54)
  Object.assign(g, {
    phase: 'bid',
    hands: Object.fromEntries(ids.map((id) => [id, deck.splice(0, 17)])),
    bottom: deck,
    landlord: null,
    high: 0,
    bids: [],
    turn: ids[randomInt(3)],
    prev: null,
    passes: 0,
    winner: null,
  })
}
export function landlord(g, ids, uid, { action, bid, cards }) {
  if (action === 'deal') {
    check(ids.length === 3 && ['lobby', 'show'].includes(g.phase))
    return dealLandlord(g, ids)
  }
  check(g.turn === uid)
  if (g.phase === 'bid') {
    check(action === 'bid' && Number.isInteger(bid) && (bid === 0 || (bid > g.high && bid <= 3)))
    g.bids.push({ uid, bid })
    if (bid) {
      g.high = bid
      g.landlord = uid
    }
    if (bid === 3 || g.bids.length === 3) {
      if (!g.high) return dealLandlord(g, ids)
      g.hands[g.landlord].push(...g.bottom)
      g.phase = 'playing'
      g.turn = g.landlord
    } else g.turn = after(ids, uid)
    return
  }
  check(g.phase === 'playing')
  if (action === 'pass') {
    check(g.prev && g.prev.uid !== uid)
    if (++g.passes === 2) {
      g.passes = 0
      g.prev = null
    }
  } else {
    check(
      action === 'cards' &&
        Array.isArray(cards) &&
        cards.length > 0 &&
        cards.length <= 20 &&
        new Set(cards).size === cards.length,
    )
    check(cards.every((c) => g.hands[uid].includes(c)))
    const shape = pattern(cards)
    ensureCards(beats(shape, g.prev?.shape))
    g.prev = { uid, cards, shape }
    g.passes = 0
    g.hands[uid] = g.hands[uid].filter((c) => !cards.includes(c))
    if (!g.hands[uid].length) {
      g.phase = 'show'
      g.winner = uid
      g.turn = null
      return
    }
  }
  g.turn = after(ids, uid)
}
function ensureCards(ok) {
  if (!ok) throw new Error('cards')
}
