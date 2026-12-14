// Only for the public GitHub Pages preview. This is a UI demo, not an access
// boundary. Never add member records, server credentials or privileged operations here.
const key = 'sto.pages.demo.v1'
const encoder = new TextEncoder()
const salt = '2a87027717e22ce2eaef5971593028b0'
const testHash = '8ca5161517cbc80ea89a4ded3bbc996b6a9144ad35112825ecc7b35b463d2f26'

function profile() {
  if (sessionStorage.getItem(key) !== 'demo') return null
  return { name: 'admin', admin: 0, composer: localStorage.getItem('sto.composer'), demo: true }
}

export async function pagesDemo(action, data = {}) {
  if (action === 'me') return { user: profile() }
  if (action === 'logout') {
    sessionStorage.removeItem(key)
    return {}
  }
  if (action === 'login') {
    if (data.name?.trim().toLowerCase() !== 'admin' || !data.password) throw new Error('login')
    const material = await crypto.subtle.importKey('raw', encoder.encode(data.password), 'PBKDF2', false, [
      'deriveBits',
    ])
    const bits = await crypto.subtle.deriveBits(
      { name: 'PBKDF2', salt: encoder.encode(salt), iterations: 600000, hash: 'SHA-256' },
      material,
      256,
    )
    const digest = Array.from(new Uint8Array(bits), (n) => n.toString(16).padStart(2, '0')).join('')
    if (digest !== testHash) throw new Error('login')
    sessionStorage.setItem(key, 'demo')
    return { user: profile() }
  }
  if (!profile()) throw new Error('auth')
  if (action === 'symbol' && Number.isInteger(data.composer) && data.composer >= 0 && data.composer < 32) {
    localStorage.setItem('sto.composer', String(data.composer))
    return { user: profile() }
  }
  throw new Error('forbidden')
}
