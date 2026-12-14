import { bookingSlot, overlaps } from './bookings.js'
import { foodTier, sampleReply, validBoard } from './boards.js'
// This is a browser-only preview. It grants no API or administrator privileges.
import { demoTags } from './demo-tags.js'

const key = 'sto.pages.demo.v2'
const encoder = new TextEncoder()
const hex = (bits) => Array.from(new Uint8Array(bits), (n) => n.toString(16).padStart(2, '0')).join('')

// Only the tag goes into the static site. The browser can recompute it from
// a supplied test login without downloading a plaintext roster.
export async function demoProof(name, password) {
  const material = await crypto.subtle.importKey('raw', encoder.encode(password), 'PBKDF2', false, [
    'deriveBits',
  ])
  return hex(
    await crypto.subtle.deriveBits(
      {
        name: 'PBKDF2',
        salt: encoder.encode('sto-pages-demo:2a87027717e22ce2eaef5971593028b0:' + name),
        iterations: 600000,
        hash: 'SHA-256',
      },
      material,
      256,
    ),
  )
}

export async function demoTag(name, proof) {
  return hex(await crypto.subtle.digest('SHA-256', encoder.encode(JSON.stringify([name, proof]))))
}

async function profile() {
  const session = sessionStorage.getItem(key)
  if (!session) return null
  let saved
  try {
    saved = JSON.parse(session)
  } catch {
    return null
  }
  if (!saved?.name || !saved.proof) return null
  const tag = await demoTag(saved.name, saved.proof)
  if (!demoTags.has(tag)) return null
  // Preserve the first demo account's previously saved selection.
  const storage = saved.name === 'admin' ? 'sto.composer' : 'sto.composer.' + tag
  return {
    storage,
    tag,
    user: { name: saved.name, admin: 0, composer: localStorage.getItem(storage), demo: true },
  }
}

// Static previews are scoped to the signed-in account on this browser.
function previewBoard(session, { board, action, id, parent, title, body = '', tier }) {
  if (!validBoard(board)) throw new Error('invalid')
  const key = 'sto.plaza.' + session.tag + '.' + board
  let rows = JSON.parse(localStorage.getItem(key) || '[]')
  if (action === 'publish') {
    const rank = foodTier(board, parent, tier)
    if ((!rank && !body.trim()) || body.length > 1800) throw new Error('invalid')
    if (parent === null) {
      if (!title?.trim() || title.length > 90) throw new Error('invalid')
    } else if (!sampleReply(board, parent) && !rows.some((p) => p.parent === null && p.id === parent)) {
      throw new Error('invalid')
    }
    const created = Date.now()
    rows.unshift({
      id: Math.max(created, (rows[0]?.id || 0) + 1),
      parent,
      created,
      title: title?.trim(),
      tier: rank,
      body: body.trim(),
    })
  } else if (action === 'remove' && id > 0) {
    rows = rows.filter((p) => p.id !== id && p.parent !== id)
  }
  if (action) localStorage.setItem(key, JSON.stringify(rows))
  return { rows: rows.map((p) => ({ ...p, name: session.user.name })) }
}

export async function pagesDemo(action, data = {}) {
  if (action === 'logout') {
    sessionStorage.removeItem(key)
    sessionStorage.removeItem('sto.pages.demo.v1')
    return {}
  }
  if (action === 'login') {
    const name = data.name?.trim().toLowerCase()
    if (!name || !data.password) throw new Error('login')
    const proof = await demoProof(name, data.password)
    if (!demoTags.has(await demoTag(name, proof))) throw new Error('login')
    sessionStorage.setItem(key, JSON.stringify({ name, proof }))
  }
  const session = await profile()
  if (action === 'me' || action === 'login') return { user: session?.user ?? null }
  if (!session) throw new Error('auth')
  if (action === 'board') return previewBoard(session, data)
  if (action === 'bookings') {
    const key = 'sto.preview.bookings'
    const handle = () => {
      let bookings = JSON.parse(localStorage.getItem(key) || '[]')
      if (data.action === 'book') {
        const slot = bookingSlot(data)
        if (bookings.some((b) => overlaps(b, slot))) throw new Error('conflict')
        bookings.push({ ...slot, id: crypto.randomUUID(), owner: session.tag })
      } else if (data.action === 'cancel') {
        bookings = bookings.filter((b) => b.id !== data.id || b.owner !== session.tag)
      }
      if (data.action) localStorage.setItem(key, JSON.stringify(bookings))
      return {
        rows: bookings
          .filter((b) => b.day === data.day)
          .sort((a, b) => a.from.localeCompare(b.from))
          .map(({ id, from, to, program, owner }) => ({
            id,
            from,
            to,
            mine: owner === session.tag,
            program: owner === session.tag ? program : null,
          })),
      }
    }
    return globalThis.navigator?.locks ? navigator.locks.request(key, async () => handle()) : handle()
  }
  if (action === 'symbol' && Number.isInteger(data.composer) && data.composer >= 0 && data.composer < 32) {
    const composer = String(data.composer)
    localStorage.setItem(session.storage, composer)
    return { user: { ...session.user, composer } }
  }
  throw new Error('forbidden')
}
