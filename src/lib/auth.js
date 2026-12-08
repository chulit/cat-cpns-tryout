// Auth lokal (tanpa server). Password di-hash SHA-256 via Web Crypto
// sebelum disimpan di localStorage. Session token berlaku 7 hari.
export async function sha256Hex(text) {
  try {
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))
    return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('')
  } catch {
    let h1 = 0xdeadbeef, h2 = 0x41c6ce57
    for (let i = 0; i < text.length; i++) {
      const ch = text.charCodeAt(i)
      h1 = Math.imul(h1 ^ ch, 2654435761)
      h2 = Math.imul(h2 ^ ch, 1597334677)
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909)
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909)
    return (h2 >>> 0).toString(16) + (h1 >>> 0).toString(16)
  }
}

function loadUsers() {
  try { return JSON.parse(localStorage.getItem('catcpns_users') || '[]') } catch { return [] }
}
function saveUsers(u) { localStorage.setItem('catcpns_users', JSON.stringify(u)) }

export async function register(name, email, password) {
  const em = email.trim().toLowerCase()
  if (!name.trim() || !em.includes('@') || password.length < 6) {
    return { ok: false, error: 'Nama, email yang valid, dan password minimal 6 karakter wajib diisi.' }
  }
  const users = loadUsers()
  if (users.some((u) => u.email === em)) return { ok: false, error: 'Email sudah terdaftar. Silakan masuk.' }
  const hash = await sha256Hex(password)
  users.push({ name: name.trim(), email: em, hash, created: new Date().toISOString() })
  saveUsers(users)
  return login(em, password, true)
}

export async function login(email, password, skipCheck) {
  const em = email.trim().toLowerCase()
  const users = loadUsers()
  const u = users.find((x) => x.email === em)
  if (!u) return { ok: false, error: 'Akun tidak ditemukan. Silakan buat akun dulu.' }
  if (!skipCheck) {
    const hash = await sha256Hex(password)
    if (hash !== u.hash) return { ok: false, error: 'Password salah.' }
  }
  const token = [...crypto.getRandomValues(new Uint8Array(16))].map((b) => b.toString(16).padStart(2, '0')).join('')
  const session = { email: em, name: u.name, token, exp: Date.now() + 7 * 24 * 3600 * 1000 }
  localStorage.setItem('catcpns_session', JSON.stringify(session))
  return { ok: true, user: { email: em, name: u.name } }
}

export function currentUser() {
  try {
    const s = JSON.parse(localStorage.getItem('catcpns_session') || 'null')
    if (!s || !s.email || Date.now() > s.exp) { localStorage.removeItem('catcpns_session'); return null }
    return { email: s.email, name: s.name }
  } catch { return null }
}

export function logout() { localStorage.removeItem('catcpns_session') }

// Kunci per akun — suffix email lowercase, supaya riwayat/progress tidak bocor antar akun.
export function keyFor(email, kind) {
  return `catcpns_${String(email || 'tamu').toLowerCase()}_${kind}`
}
export function loadFor(email, kind, fallback) {
  try { const v = JSON.parse(localStorage.getItem(keyFor(email, kind)) || 'null'); return v ?? fallback } catch { return fallback }
}
export function saveFor(email, kind, value) {
  localStorage.setItem(keyFor(email, kind), JSON.stringify(value))
}
