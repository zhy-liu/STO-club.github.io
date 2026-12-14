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
    user: { name: saved.name, admin: 0, composer: localStorage.getItem(storage), demo: true },
  }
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
  if (action === 'symbol' && Number.isInteger(data.composer) && data.composer >= 0 && data.composer < 32) {
    const composer = String(data.composer)
    localStorage.setItem(session.storage, composer)
    return { user: { ...session.user, composer } }
  }
  throw new Error('forbidden')
}
