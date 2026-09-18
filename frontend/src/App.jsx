import React, { useState, useEffect } from 'react'
import { api, loadAuth, saveAuth, clearAuth } from './api.js'
import { sendAppleAdsAttribution } from './appleAds.js'
import Landing from './Landing.jsx'
import { Gizlilik, KVKK, Kullanim, Mesafeli, Hakkimizda, Iletisim } from './Legal.jsx'

function legalPage(hash) {
  if (hash.startsWith('#/gizlilik')) return <Gizlilik />
  if (hash.startsWith('#/kvkk')) return <KVKK />
  if (hash.startsWith('#/kullanim')) return <Kullanim />
  if (hash.startsWith('#/mesafeli')) return <Mesafeli />
  if (hash.startsWith('#/hakkimizda')) return <Hakkimizda />
  if (hash.startsWith('#/iletisim')) return <Iletisim />
  return null
}
import Login from './Login.jsx'
import Translator from './Translator.jsx'
import Admin from './Admin.jsx'
import InstallPrompt from './InstallPrompt.jsx'
import WhatsAppButton from './WhatsAppButton.jsx'

const T = {
  bar: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px min(4vw,30px)', background: '#0b1020', borderBottom: '1px solid rgba(148,163,184,0.12)', fontFamily: "'Segoe UI',system-ui,sans-serif", position: 'sticky', top: 0, zIndex: 500 },
  logo: { fontSize: '17px', fontWeight: 800, color: '#f8fafc', cursor: 'pointer' },
  right: { display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' },
  credit: { padding: '7px 16px', borderRadius: '50px', background: 'rgba(37,99,235,0.2)', border: '1px solid #2563eb', color: '#93c5fd', fontSize: '13px', fontWeight: 700 },
  btn: (c) => ({ padding: '8px 16px', borderRadius: '10px', border: 'none', background: c, color: 'white', fontSize: '13px', fontWeight: 700, cursor: 'pointer' }),
  ghost: { padding: '8px 16px', borderRadius: '10px', border: '1px solid #334155', background: 'transparent', color: '#cbd5e1', fontSize: '13px', fontWeight: 600, cursor: 'pointer' },
  page: { minHeight: '100vh', background: 'linear-gradient(135deg,#0f172a,#1e1b4b)', color: '#f8fafc', fontFamily: "'Segoe UI',system-ui,sans-serif", padding: '40px 20px' },
  center: { maxWidth: '900px', margin: '0 auto', textAlign: 'center' },
  h2: { fontSize: '30px', fontWeight: 900, marginBottom: '10px' },
  sub: { color: '#94a3b8', marginBottom: '36px' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(240px,1fr))', gap: '20px' },
  plan: { background: 'rgba(30,41,59,0.85)', border: '1px solid rgba(148,163,184,0.15)', borderRadius: '18px', padding: '28px', textAlign: 'center' },
  price: { fontSize: '38px', fontWeight: 900, margin: '8px 0' },
  err: { background: 'rgba(127,29,29,0.6)', border: '1px solid #b91c1c', color: '#fecaca', padding: '11px 15px', borderRadius: '10px', margin: '0 auto 20px', fontSize: '14px', maxWidth: '600px' }
}

function useHash() {
  const [hash, setHash] = useState(window.location.hash || '#/')
  useEffect(() => {
    const on = () => setHash(window.location.hash || '#/')
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])
  return hash
}

function Credits({ token, onCredits }) {
  const [plans, setPlans] = useState([])
  const [currency, setCurrency] = useState('usd')
  const [yearly, setYearly] = useState(false)
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    api('/api/plans').then(r => { setPlans(r.plans); setCurrency(r.currency) }).catch(e => setErr(e.message))
  }, [])

  const buy = async (planId) => {
    setErr(''); setBusy(true)
    try {
      const r = await api('/api/pay/checkout', { method: 'POST', token, body: { planId, period: yearly ? 'yearly' : 'monthly' } })
      window.location.href = r.url
    } catch (e) { setErr(e.message); setBusy(false) }
  }

  const cur = currency === 'try' ? '₺' : currency === 'usd' ? '$' : '€'
  return (
    <div style={T.page}>
      <div style={T.center}>
        <div style={T.h2}>💳 Kredi Yükle</div>
        <div style={T.sub}>1 kredi = 1 dakika çeviri. Paketi seçin, güvenli ödemeyle anında yüklensin.</div>
        <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', marginBottom: '28px' }}>
          <button style={T.btn(yearly ? '#374151' : 'linear-gradient(90deg,#2563eb,#7c3aed)')} onClick={() => setYearly(false)}>Aylık</button>
          <button style={T.btn(yearly ? 'linear-gradient(90deg,#2563eb,#7c3aed)' : '#374151')} onClick={() => setYearly(true)}>Yıllık −%20 🎉</button>
        </div>
        {err && <div style={T.err}>⚠️ {err}</div>}
        <div style={T.grid}>
          {plans.map(p => {
            const mPrice = yearly ? p.price * 0.8 : p.price
            const total = yearly ? p.price * 12 * 0.8 : p.price
            const credits = yearly ? p.credits * 12 : p.credits
            return (
              <div key={p.id} style={T.plan}>
                <div style={{ color: '#93c5fd', fontWeight: 800 }}>{p.name}</div>
                <div style={T.price}>{cur}{Number.isInteger(mPrice) ? mPrice : mPrice.toFixed(2)}<span style={{ fontSize: '15px', color: '#94a3b8' }}>/ay</span></div>
                <div style={{ color: '#94a3b8', fontSize: '14px', marginBottom: '18px' }}>
                  {credits.toLocaleString('tr-TR')} kredi{yearly && <div style={{ color: '#4ade80', fontWeight: 700 }}>Tek ödeme: {cur}{total.toFixed(2)}</div>}
                </div>
                <button style={{ ...T.btn('linear-gradient(90deg,#2563eb,#7c3aed)'), width: '100%', padding: '12px', opacity: busy ? 0.6 : 1 }} disabled={busy} onClick={() => buy(p.id)}>
                  Satın Al
                </button>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

function PaySuccess({ token, onCredits }) {
  const [state, setState] = useState('⏳ Ödemeniz doğrulanıyor...')
  useEffect(() => {
    const sid = new URLSearchParams(window.location.hash.split('?')[1] || '').get('session_id')
    if (!sid) { setState('⚠️ Oturum bulunamadı'); return }
    api('/api/pay/confirm', { method: 'POST', token, body: { sessionId: sid } })
      .then(r => { onCredits(r.credits); setState(`✅ Ödeme başarılı! ${r.added ? '+' + r.added + ' kredi yüklendi.' : ''} Yeni bakiye: ${r.credits}`) })
      .catch(e => setState('⚠️ ' + e.message))
  }, [])
  return (
    <div style={T.page}>
      <div style={T.center}>
        <div style={T.h2}>{state}</div>
        <button style={{ ...T.btn('linear-gradient(90deg,#2563eb,#7c3aed)'), marginTop: '20px', padding: '14px 30px' }} onClick={() => { window.location.hash = '#/app' }}>
          🎙️ Çevirmene Dön
        </button>
      </div>
    </div>
  )
}

export default function App() {
  const initial = loadAuth()
  const [token, setToken] = useState(initial.token)
  const [user, setUser] = useState(initial.user)
  const hash = useHash()

  const onAuth = (t, u) => { setToken(t); setUser(u) }
  const onCredits = (credits) => {
    setUser(u => { const nu = { ...u, credits }; saveAuth(token, nu); return nu })
  }
  const logout = () => { clearAuth(); setToken(null); setUser(null); window.location.hash = '#/' }

  // Oturum tazele
  useEffect(() => {
    if (token) api('/api/me', { token }).then(r => setUser(r.user)).catch(() => logout())
  }, [])

  // iOS: Apple Ads atıf token'ını kurulum başına bir kez backend'e gönder
  useEffect(() => {
    if (token && user?.id) sendAppleAdsAttribution(token, user.id)
  }, [token, user?.id])

  const lp = legalPage(hash)
  if (lp) return lp

  if (!token || !user) {
    if (hash.startsWith('#/login')) return <><Login onAuth={onAuth} /><InstallPrompt /><WhatsAppButton /></>
    return <><Landing /><InstallPrompt /><WhatsAppButton /></>
  }

  let page
  if (hash.startsWith('#/admin') && user.role === 'admin') page = <Admin token={token} />
  else if (hash.startsWith('#/credits')) page = <Credits token={token} onCredits={onCredits} />
  else if (hash.startsWith('#/pay-success')) page = <PaySuccess token={token} onCredits={onCredits} />
  else page = <Translator token={token} user={user} onCredits={onCredits} />

  return (
    <div>
      <style>{`@media (max-width: 700px) {
        .rt-topbar { flex-direction: column; gap: 10px; padding: 10px !important; }
        .rt-topbar > div:last-child { justify-content: center; }
      }`}</style>
      <div style={T.bar} className="rt-topbar">
        <div style={T.logo} onClick={() => { window.location.hash = '#/app' }}>🎙️ Çevirist</div>
        <div style={T.right}>
          <span style={T.credit}>⚡ {user.role === 'admin' ? '∞' : user.credits} kredi</span>
          <button style={T.btn('linear-gradient(90deg,#16a34a,#15803d)')} onClick={() => { window.location.hash = '#/credits' }}>💳 Kredi Yükle</button>
          {user.role === 'admin' && (
            <button style={T.btn('linear-gradient(90deg,#d97706,#b45309)')} onClick={() => { window.location.hash = '#/admin' }}>📊 Admin</button>
          )}
          <button style={T.ghost} onClick={logout}>Çıkış ({user.name})</button>
        </div>
      </div>
      {page}
      <InstallPrompt />
      <WhatsAppButton />
    </div>
  )
}
