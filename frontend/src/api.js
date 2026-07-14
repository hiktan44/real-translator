import { Capacitor } from '@capacitor/core'

// Native (iOS/Android) uygulamada API her zaman üretim sunucusuna gider;
// web'de aynı köken (dev'de localhost backend) kullanılır.
const PROD_ORIGIN = 'https://cevirist.com'
export const IS_NATIVE = Capacitor.isNativePlatform()

const BASE = IS_NATIVE ? PROD_ORIGIN : (import.meta.env.DEV ? 'http://localhost:3000' : '')

export const API_BASE = BASE
// Canlı çeviri WebSocket kökeni (native'de üretim sunucusu, web'de sayfa kökeni)
export const NATIVE_WS_BASE = IS_NATIVE ? PROD_ORIGIN.replace(/^http/, 'ws') : null

export async function api(path, { method = 'GET', body, token } = {}) {
  const headers = { 'Content-Type': 'application/json' }
  if (token) headers.Authorization = 'Bearer ' + token
  const resp = await fetch(BASE + path, { method, headers, body: body ? JSON.stringify(body) : undefined })
  const data = await resp.json().catch(() => ({}))
  if (!resp.ok) throw new Error(data.error || 'İstek başarısız (' + resp.status + ')')
  return data
}

export const saveAuth = (token, user) => {
  localStorage.setItem('rt_token', token)
  localStorage.setItem('rt_user', JSON.stringify(user))
}

export const loadAuth = () => {
  try {
    return { token: localStorage.getItem('rt_token'), user: JSON.parse(localStorage.getItem('rt_user') || 'null') }
  } catch { return { token: null, user: null } }
}

export const clearAuth = () => {
  localStorage.removeItem('rt_token')
  localStorage.removeItem('rt_user')
}
