import React, { useState } from 'react'
import { api, saveAuth } from './api.js'

const L = {
  page: { minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(135deg,#0f172a,#1e1b4b)', fontFamily: "'Segoe UI',system-ui,sans-serif", padding: '20px' },
  card: { width: 'min(420px,94vw)', background: 'rgba(30,41,59,0.9)', border: '1px solid rgba(148,163,184,0.2)', borderRadius: '20px', padding: '32px', color: '#f8fafc' },
  logo: { textAlign: 'center', fontSize: '40px', marginBottom: '8px' },
  title: { textAlign: 'center', fontSize: '24px', fontWeight: 800, marginBottom: '4px', background: 'linear-gradient(90deg,#60a5fa,#a78bfa)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' },
  sub: { textAlign: 'center', color: '#94a3b8', fontSize: '14px', marginBottom: '24px' },
  label: { display: 'block', fontSize: '12px', color: '#94a3b8', margin: '12px 0 5px', fontWeight: 600 },
  input: { width: '100%', boxSizing: 'border-box', padding: '12px', borderRadius: '10px', background: '#0f172a', color: '#f8fafc', border: '1px solid #334155', fontSize: '15px' },
  btn: { width: '100%', marginTop: '20px', padding: '14px', borderRadius: '12px', border: 'none', fontSize: '16px', fontWeight: 700, cursor: 'pointer', color: 'white', background: 'linear-gradient(90deg,#2563eb,#7c3aed)' },
  switch: { textAlign: 'center', marginTop: '16px', fontSize: '14px', color: '#94a3b8' },
  link: { color: '#60a5fa', cursor: 'pointer', fontWeight: 600 },
  error: { background: 'rgba(127,29,29,0.6)', border: '1px solid #b91c1c', color: '#fecaca', padding: '10px 14px', borderRadius: '10px', marginTop: '16px', fontSize: '13px' },
  back: { textAlign: 'center', marginTop: '14px', fontSize: '13px' }
}

export default function Login({ onAuth }) {
  const [isRegister, setIsRegister] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    setError(''); setBusy(true)
    try {
      const path = isRegister ? '/api/register' : '/api/login'
      const body = isRegister ? { email, password, name } : { email, password }
      const r = await api(path, { method: 'POST', body })
      saveAuth(r.token, r.user)
      onAuth(r.token, r.user)
      window.location.hash = '#/app'
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div style={L.page}>
      <div style={L.card}>
        <div style={L.logo}>🎙️</div>
        <div style={L.title}>Realtime Translator</div>
        <div style={L.sub}>{isRegister ? 'Yeni hesap oluşturun' : 'Hesabınıza giriş yapın'}</div>

        <form onSubmit={submit}>
          {isRegister && (
            <>
              <label style={L.label}>Ad Soyad</label>
              <input style={L.input} value={name} onChange={e => setName(e.target.value)} placeholder="Adınız" />
            </>
          )}
          <label style={L.label}>E-posta</label>
          <input style={L.input} type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="ornek@mail.com" required />
          <label style={L.label}>Şifre</label>
          <input style={L.input} type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" required />

          {error && <div style={L.error}>⚠️ {error}</div>}

          <button style={{ ...L.btn, opacity: busy ? 0.6 : 1 }} disabled={busy}>
            {busy ? '⏳ Lütfen bekleyin...' : (isRegister ? '✨ Kayıt Ol' : '🔑 Giriş Yap')}
          </button>
        </form>

        <div style={L.switch}>
          {isRegister ? 'Zaten hesabınız var mı? ' : 'Hesabınız yok mu? '}
          <span style={L.link} onClick={() => { setIsRegister(!isRegister); setError('') }}>
            {isRegister ? 'Giriş yapın' : 'Ücretsiz kayıt olun'}
          </span>
        </div>
        <div style={L.back}>
          <span style={{ ...L.link, color: '#94a3b8' }} onClick={() => { window.location.hash = '#/' }}>← Ana sayfaya dön</span>
        </div>
      </div>
    </div>
  )
}
