import React, { useState, useEffect, useCallback } from 'react'
import { api } from './api.js'

const A = {
  page: { minHeight: '100vh', background: '#0b1020', color: '#f8fafc', fontFamily: "'Segoe UI',system-ui,sans-serif", padding: '20px' },
  container: { maxWidth: '1250px', margin: '0 auto' },
  title: { fontSize: '26px', fontWeight: 900, marginBottom: '18px' },
  tabs: { display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '20px' },
  tab: (a) => ({ padding: '10px 18px', borderRadius: '10px', border: a ? '2px solid #60a5fa' : '1px solid #334155', background: a ? 'rgba(37,99,235,0.2)' : '#111827', color: a ? '#93c5fd' : '#94a3b8', fontSize: '14px', fontWeight: 600, cursor: 'pointer' }),
  statGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(200px,1fr))', gap: '14px', marginBottom: '20px' },
  statCard: (c) => ({ background: `linear-gradient(150deg, ${c}22, #111827)`, border: `1px solid ${c}44`, borderRadius: '16px', padding: '20px' }),
  statVal: { fontSize: '30px', fontWeight: 900 },
  statLbl: { fontSize: '13px', color: '#94a3b8', marginTop: '4px' },
  card: { background: '#111827', border: '1px solid rgba(148,163,184,0.12)', borderRadius: '16px', padding: '20px', marginBottom: '16px' },
  cardTitle: { fontSize: '15px', fontWeight: 700, marginBottom: '16px', color: '#cbd5e1' },
  chartRow: { display: 'flex', alignItems: 'flex-end', gap: '6px', height: '140px' },
  chartCol: { flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', alignItems: 'center', height: '100%' },
  bar: (h, c) => ({ width: '100%', maxWidth: '34px', height: Math.max(h, 2) + '%', background: `linear-gradient(180deg,${c},${c}88)`, borderRadius: '6px 6px 0 0' }),
  barLbl: { fontSize: '10px', color: '#64748b', marginTop: '6px', whiteSpace: 'nowrap' },
  table: { width: '100%', borderCollapse: 'collapse', fontSize: '13px' },
  th: { textAlign: 'left', padding: '10px 12px', color: '#94a3b8', borderBottom: '1px solid #1f2937', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '1px' },
  td: { padding: '10px 12px', borderBottom: '1px solid #1f2937' },
  chip: (c) => ({ display: 'inline-block', padding: '3px 10px', borderRadius: '50px', fontSize: '11px', fontWeight: 700, background: c + '22', color: c }),
  input: { padding: '9px 12px', borderRadius: '8px', background: '#0b1020', color: '#f8fafc', border: '1px solid #334155', fontSize: '13px' },
  btn: (c) => ({ padding: '8px 14px', borderRadius: '8px', border: 'none', background: c, color: 'white', fontSize: '12px', fontWeight: 700, cursor: 'pointer' }),
  label: { display: 'block', fontSize: '11px', color: '#94a3b8', margin: '12px 0 5px', fontWeight: 600, textTransform: 'uppercase' },
  ok: { background: 'rgba(20,83,45,0.5)', border: '1px solid #16a34a', color: '#bbf7d0', padding: '10px 14px', borderRadius: '10px', marginBottom: '14px', fontSize: '13px' },
  err: { background: 'rgba(127,29,29,0.5)', border: '1px solid #b91c1c', color: '#fecaca', padding: '10px 14px', borderRadius: '10px', marginBottom: '14px', fontSize: '13px' }
}

const fmtDate = (t) => t ? new Date(t).toLocaleString('tr-TR', { day: '2-digit', month: '2-digit', year: '2-digit', hour: '2-digit', minute: '2-digit' }) : '-'

export default function Admin({ token }) {
  const [tab, setTab] = useState('genel')
  const [stats, setStats] = useState(null)
  const [users, setUsers] = useState([])
  const [logs, setLogs] = useState([])
  const [payments, setPayments] = useState([])
  const [plans, setPlans] = useState([])
  const [settings, setSettings] = useState({})
  const [msg, setMsg] = useState('')
  const [err, setErr] = useState('')
  const [creditInputs, setCreditInputs] = useState({})

  const load = useCallback(async () => {
    setErr('')
    try {
      if (tab === 'genel') setStats((await api('/api/admin/stats', { token })))
      if (tab === 'kullanicilar') setUsers((await api('/api/admin/users', { token })).users)
      if (tab === 'loglar') setLogs((await api('/api/admin/logs', { token })).logs)
      if (tab === 'odemeler') setPayments((await api('/api/admin/payments', { token })).payments)
      if (tab === 'planlar') setPlans((await api('/api/admin/plans', { token })).plans)
      if (tab === 'ayarlar') setSettings((await api('/api/admin/settings', { token })).settings)
    } catch (e) { setErr(e.message) }
  }, [tab, token])

  useEffect(() => { load() }, [load])

  const flash = (m) => { setMsg(m); setTimeout(() => setMsg(''), 3000) }

  const addCredits = async (id) => {
    const amount = Number(creditInputs[id])
    if (!amount) return
    try {
      await api(`/api/admin/users/${id}/credits`, { method: 'POST', token, body: { amount } })
      setCreditInputs(p => ({ ...p, [id]: '' }))
      flash('Kredi yüklendi ✅'); load()
    } catch (e) { setErr(e.message) }
  }

  const toggleUser = async (id) => {
    try {
      await api(`/api/admin/users/${id}/toggle`, { method: 'POST', token })
      flash('Güncellendi ✅'); load()
    } catch (e) { setErr(e.message) }
  }

  const savePlans = async () => {
    try {
      await api('/api/admin/plans', { method: 'POST', token, body: { plans } })
      flash('Planlar kaydedildi ✅')
    } catch (e) { setErr(e.message) }
  }

  const saveSettings = async () => {
    try {
      await api('/api/admin/settings', { method: 'POST', token, body: settings })
      flash('Ayarlar kaydedildi ✅'); load()
    } catch (e) { setErr(e.message) }
  }

  const setPlan = (i, k, v) => setPlans(p => p.map((pl, idx) => idx === i ? { ...pl, [k]: v } : pl))

  const maxMin = stats ? Math.max(...stats.days.map(d => d.minutes), 1) : 1
  const maxRev = stats ? Math.max(...stats.days.map(d => d.revenue), 1) : 1

  return (
    <div style={A.page} className="adm-page">
      <style>{`
        @media (max-width: 640px) {
          .adm-page { padding: 12px 10px !important; }
          .adm-tabs { flex-wrap: nowrap !important; overflow-x: auto; -webkit-overflow-scrolling: touch; padding-bottom: 6px; }
          .adm-tabs button { flex: 0 0 auto; white-space: nowrap; padding: 9px 13px !important; font-size: 13px !important; }
          .adm-title { font-size: 21px !important; }
          .adm-scroll { overflow-x: auto; -webkit-overflow-scrolling: touch; }
          .adm-scroll table { min-width: 620px; }
          .adm-stat { grid-template-columns: 1fr 1fr !important; gap: 10px !important; }
          .adm-stat > div { padding: 14px !important; }
          .adm-stat .adm-sv { font-size: 22px !important; }
        }
      `}</style>
      <div style={A.container}>
        <div style={A.title} className="adm-title">📊 Yönetim Paneli</div>

        <div style={A.tabs} className="adm-tabs">
          {[['genel', '📈 Genel Bakış'], ['kullanicilar', '👥 Kullanıcılar'], ['loglar', '📜 Loglar'], ['odemeler', '💳 Ödemeler'], ['planlar', '🏷 Planlar'], ['ayarlar', '⚙️ Ayarlar']].map(([k, l]) => (
            <button key={k} style={A.tab(tab === k)} onClick={() => setTab(k)}>{l}</button>
          ))}
        </div>

        {msg && <div style={A.ok}>{msg}</div>}
        {err && <div style={A.err}>⚠️ {err}</div>}

        {tab === 'genel' && stats && (
          <>
            <div style={A.statGrid} className="adm-stat">
              <div style={A.statCard('#60a5fa')}><div style={A.statVal} className="adm-sv">{stats.totalUsers}</div><div style={A.statLbl}>Toplam Kullanıcı</div></div>
              <div style={A.statCard('#4ade80')}><div style={A.statVal} className="adm-sv">{stats.activeToday}</div><div style={A.statLbl}>Bugün Aktif</div></div>
              <div style={A.statCard('#a78bfa')}><div style={A.statVal} className="adm-sv">{stats.totalMinutes} dk</div><div style={A.statLbl}>Toplam Kullanım</div></div>
              <div style={A.statCard('#fbbf24')}><div style={A.statVal} className="adm-sv">{stats.totalRevenue.toFixed(0)} ₺</div><div style={A.statLbl}>Toplam Gelir ({stats.paymentsCount} ödeme)</div></div>
            </div>

            <div style={A.card}>
              <div style={A.cardTitle}>Son 14 Gün — Kullanım (dakika)</div>
              <div style={A.chartRow}>
                {stats.days.map((d, i) => (
                  <div key={i} style={A.chartCol} title={d.minutes + ' dk'}>
                    <div style={A.bar(d.minutes / maxMin * 100, '#60a5fa')}></div>
                    <div style={A.barLbl}>{d.label}</div>
                  </div>
                ))}
              </div>
            </div>

            <div style={A.card}>
              <div style={A.cardTitle}>Son 14 Gün — Gelir (₺)</div>
              <div style={A.chartRow}>
                {stats.days.map((d, i) => (
                  <div key={i} style={A.chartCol} title={d.revenue + ' ₺'}>
                    <div style={A.bar(d.revenue / maxRev * 100, '#4ade80')}></div>
                    <div style={A.barLbl}>{d.label}</div>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        {tab === 'kullanicilar' && (
          <div style={A.card} className="adm-scroll">
            <table style={A.table}>
              <thead><tr>
                <th style={A.th}>Kullanıcı</th><th style={A.th}>Rol</th><th style={A.th}>Kredi</th>
                <th style={A.th}>Kullanım</th><th style={A.th}>Son Giriş</th><th style={A.th}>Durum</th><th style={A.th}>İşlem</th>
              </tr></thead>
              <tbody>
                {users.map(u => (
                  <tr key={u.id}>
                    <td style={A.td}><b>{u.name}</b><br /><span style={{ color: '#64748b', fontSize: '11px' }}>{u.email}</span></td>
                    <td style={A.td}><span style={A.chip(u.role === 'admin' ? '#fbbf24' : '#60a5fa')}>{u.role}</span></td>
                    <td style={A.td}><b>{u.credits}</b></td>
                    <td style={A.td}>{u.minutes} dk</td>
                    <td style={A.td}>{fmtDate(u.lastLogin)}</td>
                    <td style={A.td}><span style={A.chip(u.active ? '#4ade80' : '#f87171')}>{u.active ? 'Aktif' : 'Pasif'}</span></td>
                    <td style={A.td}>
                      <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                        <input style={{ ...A.input, width: '70px' }} placeholder="+kredi" value={creditInputs[u.id] || ''}
                          onChange={e => setCreditInputs(p => ({ ...p, [u.id]: e.target.value }))} />
                        <button style={A.btn('#2563eb')} onClick={() => addCredits(u.id)}>Yükle</button>
                        {u.role !== 'admin' && (
                          <button style={A.btn(u.active ? '#b91c1c' : '#16a34a')} onClick={() => toggleUser(u.id)}>
                            {u.active ? 'Kapat' : 'Aç'}
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === 'loglar' && (
          <div style={A.card} className="adm-scroll">
            <table style={A.table}>
              <thead><tr><th style={A.th}>Zaman</th><th style={A.th}>Seviye</th><th style={A.th}>Kullanıcı</th><th style={A.th}>Mesaj</th></tr></thead>
              <tbody>
                {logs.map(l => (
                  <tr key={l.id}>
                    <td style={A.td}>{fmtDate(l.at)}</td>
                    <td style={A.td}><span style={A.chip(l.level === 'warn' ? '#fbbf24' : l.level === 'error' ? '#f87171' : '#60a5fa')}>{l.level}</span></td>
                    <td style={A.td}>{l.email}</td>
                    <td style={A.td}>{l.msg}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === 'odemeler' && (
          <div style={A.card} className="adm-scroll">
            <table style={A.table}>
              <thead><tr><th style={A.th}>Zaman</th><th style={A.th}>Kullanıcı</th><th style={A.th}>Plan</th><th style={A.th}>Tutar</th><th style={A.th}>Kredi</th><th style={A.th}>Sağlayıcı</th></tr></thead>
              <tbody>
                {payments.length === 0 && <tr><td style={A.td} colSpan="6">Henüz ödeme yok</td></tr>}
                {payments.map(p => (
                  <tr key={p.id}>
                    <td style={A.td}>{fmtDate(p.at)}</td>
                    <td style={A.td}>{p.email}</td>
                    <td style={A.td}>{p.planName}</td>
                    <td style={A.td}><b>{p.amount} {p.currency?.toUpperCase()}</b></td>
                    <td style={A.td}>+{p.credits}</td>
                    <td style={A.td}><span style={A.chip('#a78bfa')}>{p.provider}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === 'planlar' && (
          <div style={A.card} className="adm-scroll">
            <div style={A.cardTitle}>Fiyat Planları (kaydetmeyi unutmayın)</div>
            <table style={A.table}>
              <thead><tr><th style={A.th}>Ad</th><th style={A.th}>Kredi</th><th style={A.th}>Fiyat</th><th style={A.th}>Aktif</th></tr></thead>
              <tbody>
                {plans.map((p, i) => (
                  <tr key={p.id}>
                    <td style={A.td}><input style={A.input} value={p.name} onChange={e => setPlan(i, 'name', e.target.value)} /></td>
                    <td style={A.td}><input style={{ ...A.input, width: '90px' }} type="number" value={p.credits} onChange={e => setPlan(i, 'credits', e.target.value)} /></td>
                    <td style={A.td}><input style={{ ...A.input, width: '90px' }} type="number" value={p.price} onChange={e => setPlan(i, 'price', e.target.value)} /></td>
                    <td style={A.td}><input type="checkbox" checked={p.active} onChange={e => setPlan(i, 'active', e.target.checked)} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div style={{ marginTop: '14px', display: 'flex', gap: '10px' }}>
              <button style={A.btn('#374151')} onClick={() => setPlans(p => [...p, { id: 0, name: 'Yeni Plan', credits: 100, price: 50, active: true }])}>+ Plan Ekle</button>
              <button style={A.btn('#16a34a')} onClick={savePlans}>💾 Kaydet</button>
            </div>
          </div>
        )}

        {tab === 'ayarlar' && (
          <div style={A.card}>
            <div style={A.cardTitle}>Uygulama Ayarları</div>
            <label style={A.label}>Uygulama Adı</label>
            <input style={{ ...A.input, width: '100%', boxSizing: 'border-box' }} value={settings.app_name || ''} onChange={e => setSettings(s => ({ ...s, app_name: e.target.value }))} />
            <label style={A.label}>Para Birimi (try / usd / eur)</label>
            <input style={{ ...A.input, width: '160px' }} value={settings.currency || ''} onChange={e => setSettings(s => ({ ...s, currency: e.target.value }))} />
            <label style={A.label}>Yeni Üyeye Hediye Kredi</label>
            <input style={{ ...A.input, width: '160px' }} type="number" value={settings.free_credits ?? ''} onChange={e => setSettings(s => ({ ...s, free_credits: e.target.value }))} />

            <div style={{ ...A.cardTitle, marginTop: '26px' }}>🔑 Google ile Giriş</div>
            <label style={A.label}>Google OAuth Client ID</label>
            <input style={{ ...A.input, width: '100%', boxSizing: 'border-box' }} value={settings.google_client_id || ''} onChange={e => setSettings(s => ({ ...s, google_client_id: e.target.value }))} placeholder="xxxx.apps.googleusercontent.com" />

            <div style={{ ...A.cardTitle, marginTop: '26px' }}>💳 Stripe Ödeme Entegrasyonu</div>
            <div style={{ fontSize: '12px', color: '#94a3b8', marginBottom: '8px' }}>
              Anahtarlarınızı <a href="https://dashboard.stripe.com/apikeys" target="_blank" rel="noreferrer" style={{ color: '#60a5fa' }}>dashboard.stripe.com/apikeys</a> adresinden alın.
            </div>
            <label style={A.label}>Stripe Secret Key (sk_...)</label>
            <input style={{ ...A.input, width: '100%', boxSizing: 'border-box' }} value={settings.stripe_secret || ''} onChange={e => setSettings(s => ({ ...s, stripe_secret: e.target.value }))} placeholder="sk_live_... veya sk_test_..." />
            <label style={A.label}>Stripe Publishable Key (pk_...)</label>
            <input style={{ ...A.input, width: '100%', boxSizing: 'border-box' }} value={settings.stripe_public || ''} onChange={e => setSettings(s => ({ ...s, stripe_public: e.target.value }))} placeholder="pk_live_... veya pk_test_..." />

            <div style={{ ...A.cardTitle, marginTop: '26px' }}>🏦 iyzico (yakında)</div>
            <label style={A.label}>iyzico API Key</label>
            <input style={{ ...A.input, width: '100%', boxSizing: 'border-box' }} value={settings.iyzico_api_key || ''} onChange={e => setSettings(s => ({ ...s, iyzico_api_key: e.target.value }))} />

            <div style={{ marginTop: '20px' }}>
              <button style={A.btn('#16a34a')} onClick={saveSettings}>💾 Ayarları Kaydet</button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
