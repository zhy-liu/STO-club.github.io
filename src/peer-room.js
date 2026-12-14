// The host tab runs the same rules as the Node server. Only per-seat views
// travel to guests. Session credentials and the member roster stay local.
import { kinds, start, play, view } from '../server/games.mjs'

const limits = { pool: 2, poker: 6, texas: 6, landlord: 3, music: 12, truth: 12, dinner: 48 }
const isCards = (kind) => ['poker', 'texas', 'landlord'].includes(kind)
const randomId = () =>
  Array.from(crypto.getRandomValues(new Uint8Array(8)), (n) => n.toString(16).padStart(2, '0'))
    .join('')
    .toUpperCase()
let pending
export function hostRoom(kind, track = 0, movement = 0) {
  const code = randomId()
  pending = { code, kind, track, movement }
  location.hash = '/room/' + code
}
export function takeHost(code) {
  if (pending?.code !== code) return null
  const setup = pending
  pending = null
  return setup
}

export function createTable({ code, kind, track = 0, movement = 0 }) {
  if (!kinds.includes(kind)) throw new Error('invalid')
  const room = { id: code, kind, people: [{ id: 1 }], game: start(kind, 1, track), chat: [] }
  if (kind === 'music') room.game.movement = movement
  let lastSeat = 1
  return {
    add() {
      if (room.people.length >= limits[kind]) throw new Error('full')
      if (isCards(kind) && !['lobby', 'show'].includes(room.game.phase)) throw new Error('busy')
      const id = ++lastSeat
      room.people.push({ id })
      if (isCards(kind)) room.game = start(kind, 1)
      return id
    },
    drop(id) {
      if (id === 1 || !room.people.some((p) => p.id === id)) return
      room.people = room.people.filter((p) => p.id !== id)
      if (kind === 'dinner') delete room.game.votes[id]
      if (isCards(kind) || kind === 'pool') room.game = start(kind, 1)
      if (kind === 'truth' && room.game.turn === id) {
        room.game.turn = 1
        room.game.prompt = null
      }
    },
    act(id, route, data) {
      if (!room.people.some((p) => p.id === id)) throw new Error('gone')
      if (route === 'chat' && typeof data?.text === 'string' && data.text.trim() && data.text.length <= 240) {
        room.chat.push({ id, text: data.text.trim() })
        // Keep snapshots within the peer data channel's message budget.
        if (room.chat.length > 12) room.chat.shift()
      } else if (route === 'play' && data && typeof data === 'object') {
        play(room, id, data)
      } else throw new Error('invalidAction')
    },
    snapshot(id) {
      if (!room.people.some((p) => p.id === id)) throw new Error('gone')
      return structuredClone({ ...view(room, id), uid: id })
    },
  }
}

// PeerJS Cloud handles discovery. Only the host receives incoming connections.
// A link opens a confirmation screen before the guest makes a WebRTC connection.
export function connectRoom({ code, setup, onState, onError, onNotice }) {
  let peer,
    upstream,
    closed = false,
    ready = false,
    retry,
    deadline
  const table = setup ? createTable(setup) : null
  const guests = new Map()
  function close() {
    if (closed) return
    closed = true
    clearTimeout(deadline)
    clearTimeout(retry)
    peer?.destroy()
    guests.clear()
  }
  function fail(reason) {
    if (closed) return
    close()
    onError(reason)
  }
  function receive(state, offset) {
    if (closed) return
    if (
      state?.id !== code ||
      !kinds.includes(state.kind) ||
      !state.people?.some((p) => p.id === state.uid) ||
      !state.game ||
      !Array.isArray(state.chat)
    )
      return fail('connection')
    ready = true
    clearTimeout(deadline)
    onState(state, offset)
  }
  function broadcast() {
    if (closed) return
    receive(table.snapshot(1), 0)
    for (const [link, id] of guests) {
      if (link.open) link.send({ state: table.snapshot(id) })
    }
  }
  function accept(link) {
    if (!table || link.serialization !== 'json') {
      link.close()
      return
    }
    let seat,
      count = 0,
      since = Date.now()
    const timeout = setTimeout(() => link.close(), 15000)
    function drop() {
      clearTimeout(timeout)
      if (closed || !guests.delete(link)) return
      table.drop(seat)
      broadcast()
    }
    link.on('error', drop)
    link.on('close', drop)
    link.on('data', (msg) => {
      if (closed || !link.open) return
      if (Date.now() - since > 1000) {
        since = Date.now()
        count = 0
      }
      if (++count > 36 || !msg || typeof msg !== 'object') return
      try {
        if (!seat) {
          if (msg.route !== 'join' || msg.code !== code) return link.close()
          seat = table.add()
          clearTimeout(timeout)
          guests.set(link, seat)
        } else if (msg.route === 'leave') {
          drop()
          link.close()
          return
        } else {
          if (!guests.has(link)) return
          table.act(seat, msg.route, msg.data)
        }
        broadcast()
      } catch (e) {
        link.send({ error: seat ? 'invalidAction' : e.message })
        if (!seat) setTimeout(() => link.close(), 500)
      }
    })
  }
  async function open() {
    if (!/^[A-F0-9]{16}$/.test(code)) return fail('gone')
    deadline = setTimeout(() => fail('connection'), 20000)
    const [{ Peer }, hash] = await Promise.all([
      import('peerjs'),
      crypto.subtle.digest('SHA-256', new TextEncoder().encode('sto-room-v1:' + code)),
    ])
    if (closed) return
    const host = 'sto-' + Array.from(new Uint8Array(hash), (x) => x.toString(16).padStart(2, '0')).join('')
    peer = new Peer(table ? host : 'sto-guest-' + randomId(), { secure: true })
    peer.on('connection', accept)
    peer.on('error', (e) => {
      if (e.type === 'peer-unavailable') return fail('gone')
      if (!ready || e.type === 'unavailable-id' || peer.destroyed) fail('connection')
    })
    peer.on('disconnected', () => {
      if (closed || !ready) return
      // A dropped signalling socket does not close existing data channels.
      clearTimeout(retry)
      retry = setTimeout(() => {
        if (!closed && !peer.destroyed && peer.disconnected) peer.reconnect()
      }, 2000)
    })
    peer.on('open', () => {
      if (closed || ready || upstream) return
      if (table) return broadcast()
      upstream = peer.connect(host, { reliable: true, serialization: 'json' })
      let sent,
        offset = 0
      upstream.on('open', () => {
        sent = Date.now()
        upstream.send({ route: 'join', code })
      })
      upstream.on('error', () => fail('connection'))
      upstream.on('close', () => fail(ready ? 'ended' : 'connection'))
      upstream.on('data', (msg) => {
        if (msg?.error) {
          if (!ready) fail(['busy', 'full'].includes(msg.error) ? msg.error : 'connection')
          else onNotice('invalidAction')
          return
        }
        if (!ready && Number.isFinite(msg?.state?.now)) offset = msg.state.now - (sent + Date.now()) / 2
        receive(msg?.state, offset)
      })
    })
  }
  open().catch(() => fail('connection'))
  return {
    close,
    send(route, data) {
      if (closed || !ready) return
      if (table) {
        try {
          table.act(1, route, data)
          broadcast()
        } catch {
          onNotice('invalidAction')
        }
      } else if (upstream?.open) upstream.send({ route, data })
      else fail('ended')
    },
  }
}
