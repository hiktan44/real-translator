import { Capacitor, registerPlugin } from '@capacitor/core'
import { api } from './api.js'

// iOS'ta yerel "AppleAds" eklentisi (frontend/ios/App/App/AppDelegate.swift içinde tanımlı)
const AppleAds = registerPlugin('AppleAds')

// Kullanıcı giriş yaptıktan sonra bir kez çağrılır. Apple Ads atıf token'ını backend'e yollar.
// Yalnızca iOS native uygulamada çalışır; web ve Android'de hiçbir şey yapmaz.
export async function sendAppleAdsAttribution(token, userId) {
  if (!token || !userId || Capacitor.getPlatform() !== 'ios') return
  const flag = 'cevirist_appleads_sent_' + userId
  try { if (localStorage.getItem(flag)) return } catch { /* depolama yoksa devam */ }
  try {
    const { token: attributionToken } = await AppleAds.getAttributionToken()
    if (!attributionToken) return
    await api('/api/attribution/apple-ads', { method: 'POST', token, body: { attributionToken } })
    try { localStorage.setItem(flag, '1') } catch { /* yoksay */ }
  } catch (e) {
    // Sessiz geç: bir sonraki açılışta tekrar denenir
    console.warn('Apple Ads atıf gönderilemedi:', e?.message || e)
  }
}
