import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import path from 'path'
import fs from 'fs'
import { fileURLToPath } from 'url'
import { db, save, nextId, addLog } from './db.js'

dotenv.config()

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const APP_URL = process.env.APP_URL || 'http://localhost:5173'

const app = express()
app.use(cors())
app.use(express.json())

const JWT_SECRET = process.env.JWT_SECRET || 'rt-gizli-anahtar-degistir'

// İlk çalıştırmada admin hesabı oluştur
if (db.users.length === 0) {
  db.users.push({
    id: nextId(),
    email: 'admin@panel.com',
    name: 'Yönetici',
    passHash: bcrypt.hashSync('seed-' + Math.random().toString(36) + Date.now(), 10), // rastgele, bilinmeyen şifre — giriş Google ile yapılır
    role: 'admin',
    credits: 999999,
    active: true,
    createdAt: Date.now(),
    lastLogin: null
  })
  save()
  console.log('👑 Admin hesabı oluşturuldu (şifre rastgele; Google ile giriş kullanın)')
}

const pub = (u) => ({ id: u.id, email: u.email, name: u.name, role: u.role, credits: u.credits, active: u.active, createdAt: u.createdAt, lastLogin: u.lastLogin })

// ===== Middleware =====
function auth(req, res, next) {
  const token = (req.headers.authorization || '').replace('Bearer ', '')
  try {
    const payload = jwt.verify(token, JWT_SECRET)
    req.user = db.users.find(u => u.id === payload.id)
    if (!req.user || !req.user.active) return res.status(401).json({ error: 'Hesap devre dışı' })
    next()
  } catch {
    res.status(401).json({ error: 'Giriş gerekli' })
  }
}

function adminOnly(req, res, next) {
  if (req.user?.role !== 'admin') return res.status(403).json({ error: 'Yetki yok' })
  next()
}

// ===== Kayıt / Giriş =====
app.post('/api/register', (req, res) => {
  const { email, password, name } = req.body
  if (!email || !password || password.length < 6) {
    return res.status(400).json({ error: 'Geçerli e-posta ve en az 6 karakter şifre girin' })
  }
  if (db.users.find(u => u.email.toLowerCase() === email.toLowerCase())) {
    return res.status(400).json({ error: 'Bu e-posta zaten kayıtlı' })
  }
  const user = {
    id: nextId(), email, name: name || email.split('@')[0],
    passHash: bcrypt.hashSync(password, 10), role: 'user',
    credits: Number(db.settings.free_credits) || 0,
    active: true, createdAt: Date.now(), lastLogin: Date.now()
  }
  db.users.push(user); save()
  addLog('info', `Yeni kayıt: ${email}`, user.id)
  const token = jwt.sign({ id: user.id }, JWT_SECRET, { expiresIn: '30d' })
  res.json({ token, user: pub(user) })
})

app.post('/api/login', (req, res) => {
  const { email, password } = req.body
  const user = db.users.find(u => u.email.toLowerCase() === (email || '').toLowerCase())
  if (!user || !bcrypt.compareSync(password || '', user.passHash)) {
    addLog('warn', `Başarısız giriş denemesi: ${email}`)
    return res.status(401).json({ error: 'E-posta veya şifre hatalı' })
  }
  if (!user.active) return res.status(403).json({ error: 'Hesabınız devre dışı bırakılmış' })
  user.lastLogin = Date.now(); save()
  addLog('info', `Giriş yapıldı: ${email}`, user.id)
  const token = jwt.sign({ id: user.id }, JWT_SECRET, { expiresIn: '30d' })
  res.json({ token, user: pub(user) })
})

app.get('/api/me', auth, (req, res) => res.json({ user: pub(req.user) }))

// Herkese açık yapılandırma (frontend'in ihtiyaç duyduğu)
app.get('/api/config', (req, res) => {
  res.json({ googleClientId: db.settings.google_client_id || '' })
})

// Bu e-postalar her zaman admin olur (deploy'da veri sıfırlansa bile)
const ADMIN_EMAILS = ['admin@panel.com', 'hikmet044@gmail.com']

// Google ile giriş: frontend'den gelen kimlik jetonunu doğrula
app.post('/api/auth/google', async (req, res) => {
  try {
    const { credential } = req.body
    if (!credential) return res.status(400).json({ error: 'Google jetonu eksik' })
    if (!db.settings.google_client_id) return res.status(400).json({ error: 'Google girişi yapılandırılmamış (Admin → Ayarlar)' })

    const r = await fetch('https://oauth2.googleapis.com/tokeninfo?id_token=' + encodeURIComponent(credential))
    const info = await r.json()
    if (!r.ok || info.aud !== db.settings.google_client_id || info.email_verified !== 'true') {
      return res.status(401).json({ error: 'Google doğrulaması başarısız' })
    }

    let user = db.users.find(u => u.email.toLowerCase() === info.email.toLowerCase())
    if (!user) {
      user = {
        id: nextId(), email: info.email, name: info.name || info.email.split('@')[0],
        passHash: bcrypt.hashSync('google-' + Math.random().toString(36), 10),
        role: ADMIN_EMAILS.includes(info.email.toLowerCase()) ? 'admin' : 'user',
        credits: Number(db.settings.free_credits) || 0,
        active: true, createdAt: Date.now(), lastLogin: Date.now(), google: true
      }
      db.users.push(user)
      addLog('info', `Google ile yeni kayıt: ${info.email}`, user.id)
    } else {
      if (!user.active) return res.status(403).json({ error: 'Hesabınız devre dışı' })
      if (ADMIN_EMAILS.includes(info.email.toLowerCase())) user.role = 'admin'
      user.lastLogin = Date.now()
      addLog('info', `Google ile giriş: ${info.email}`, user.id)
    }
    save()
    const token = jwt.sign({ id: user.id }, JWT_SECRET, { expiresIn: '30d' })
    res.json({ token, user: pub(user) })
  } catch (e) {
    res.status(500).json({ error: 'Google girişi hatası: ' + e.message })
  }
})

app.post('/api/me/password', auth, (req, res) => {
  const { oldPassword, newPassword } = req.body
  if (!bcrypt.compareSync(oldPassword || '', req.user.passHash)) {
    return res.status(400).json({ error: 'Mevcut şifre hatalı' })
  }
  if (!newPassword || newPassword.length < 6) return res.status(400).json({ error: 'Yeni şifre en az 6 karakter olmalı' })
  req.user.passHash = bcrypt.hashSync(newPassword, 10); save()
  addLog('info', 'Şifre değiştirildi', req.user.id)
  res.json({ ok: true })
})

// ===== Kullanım / Kredi =====
app.post('/api/usage/tick', auth, (req, res) => {
  if (req.user.role !== 'admin') {
    if (req.user.credits <= 0) return res.status(402).json({ error: 'Krediniz bitti', credits: 0 })
    req.user.credits -= 1
  }
  db.usage.push({ id: nextId(), userId: req.user.id, mode: req.body.mode || '?', model: req.body.model || '?', seconds: 60, at: Date.now() })
  save()
  res.json({ credits: req.user.credits })
})

// ===== Planlar & Ödeme =====
app.get('/api/plans', (req, res) => {
  res.json({ plans: db.plans.filter(p => p.active), currency: db.settings.currency, stripeReady: !!db.settings.stripe_secret })
})

app.post('/api/pay/checkout', auth, async (req, res) => {
  const plan = db.plans.find(p => p.id === Number(req.body.planId) && p.active)
  if (!plan) return res.status(400).json({ error: 'Plan bulunamadı' })
  if (!db.settings.stripe_secret) {
    return res.status(400).json({ error: 'Ödeme sistemi henüz yapılandırılmadı. Yönetici, Admin Paneli → Ayarlar bölümünden Stripe anahtarını eklemeli.' })
  }
  try {
    const period = req.body.period === 'yearly' ? 'yearly' : 'monthly'
    const mult = period === 'yearly' ? 12 * 0.8 : 1
    const amount = Math.round(plan.price * mult * 100)
    const credits = plan.credits * (period === 'yearly' ? 12 : 1)
    const params = new URLSearchParams({
      'mode': 'payment',
      'success_url': APP_URL + '/#/pay-success?session_id={CHECKOUT_SESSION_ID}',
      'cancel_url': APP_URL + '/#/credits',
      'line_items[0][quantity]': '1',
      'line_items[0][price_data][currency]': db.settings.currency || 'usd',
      'line_items[0][price_data][unit_amount]': String(amount),
      'line_items[0][price_data][product_data][name]': `${plan.name} - ${credits} kredi (${period === 'yearly' ? 'Yıllık %20 indirimli' : 'Aylık'})`,
      'metadata[userId]': String(req.user.id),
      'metadata[planId]': String(plan.id),
      'metadata[credits]': String(credits)
    })
    const r = await fetch('https://api.stripe.com/v1/checkout/sessions', {
      method: 'POST',
      headers: { Authorization: `Bearer ${db.settings.stripe_secret}`, 'Content-Type': 'application/x-www-form-urlencoded' },
      body: params
    })
    const data = await r.json()
    if (data.error) return res.status(400).json({ error: 'Stripe: ' + data.error.message })
    addLog('info', `Ödeme başlatıldı: ${plan.name}`, req.user.id)
    res.json({ url: data.url })
  } catch (e) {
    res.status(500).json({ error: 'Ödeme başlatılamadı: ' + e.message })
  }
})

app.post('/api/pay/confirm', auth, async (req, res) => {
  const { sessionId } = req.body
  if (!sessionId) return res.status(400).json({ error: 'Oturum kimliği eksik' })
  if (db.payments.find(p => p.stripeSession === sessionId)) {
    return res.json({ ok: true, credits: req.user.credits, already: true })
  }
  try {
    const r = await fetch(`https://api.stripe.com/v1/checkout/sessions/${sessionId}`, {
      headers: { Authorization: `Bearer ${db.settings.stripe_secret}` }
    })
    const s = await r.json()
    if (s.error) return res.status(400).json({ error: s.error.message })
    if (s.payment_status !== 'paid') return res.status(400).json({ error: 'Ödeme tamamlanmamış' })
    if (Number(s.metadata?.userId) !== req.user.id) return res.status(403).json({ error: 'Oturum eşleşmiyor' })
    const plan = db.plans.find(p => p.id === Number(s.metadata.planId))
    const credits = Number(s.metadata?.credits) || plan?.credits || 0
    req.user.credits += credits
    db.payments.push({
      id: nextId(), userId: req.user.id, planName: plan?.name || '?',
      amount: (s.amount_total || 0) / 100, currency: s.currency,
      credits, provider: 'stripe', stripeSession: sessionId, at: Date.now()
    })
    save()
    addLog('info', `Ödeme onaylandı: ${plan?.name} (+${credits} kredi)`, req.user.id)
    res.json({ ok: true, credits: req.user.credits, added: credits })
  } catch (e) {
    res.status(500).json({ error: 'Doğrulama hatası: ' + e.message })
  }
})

// ===== ADMİN =====
app.get('/api/admin/stats', auth, adminOnly, (req, res) => {
  const now = Date.now()
  const day = 86400000
  const days = []
  for (let i = 13; i >= 0; i--) {
    const start = new Date(now - i * day); start.setHours(0, 0, 0, 0)
    const end = start.getTime() + day
    days.push({
      label: start.toLocaleDateString('tr-TR', { day: '2-digit', month: '2-digit' }),
      minutes: db.usage.filter(u => u.at >= start.getTime() && u.at < end).length,
      newUsers: db.users.filter(u => u.createdAt >= start.getTime() && u.createdAt < end).length,
      revenue: db.payments.filter(p => p.at >= start.getTime() && p.at < end).reduce((s, p) => s + p.amount, 0)
    })
  }
  res.json({
    totalUsers: db.users.length,
    activeToday: db.users.filter(u => u.lastLogin && now - u.lastLogin < day).length,
    totalMinutes: db.usage.length,
    totalRevenue: db.payments.reduce((s, p) => s + p.amount, 0),
    paymentsCount: db.payments.length,
    days
  })
})

app.get('/api/admin/users', auth, adminOnly, (req, res) => {
  const usageByUser = {}
  db.usage.forEach(u => { usageByUser[u.userId] = (usageByUser[u.userId] || 0) + 1 })
  res.json({ users: db.users.map(u => ({ ...pub(u), minutes: usageByUser[u.id] || 0 })) })
})

app.post('/api/admin/users/:id/credits', auth, adminOnly, (req, res) => {
  const u = db.users.find(x => x.id === Number(req.params.id))
  if (!u) return res.status(404).json({ error: 'Kullanıcı yok' })
  u.credits += Number(req.body.amount) || 0
  save()
  addLog('info', `Admin kredi yükledi: ${u.email} +${req.body.amount}`, req.user.id)
  res.json({ user: pub(u) })
})

app.post('/api/admin/users/:id/toggle', auth, adminOnly, (req, res) => {
  const u = db.users.find(x => x.id === Number(req.params.id))
  if (!u) return res.status(404).json({ error: 'Kullanıcı yok' })
  if (u.role === 'admin') return res.status(400).json({ error: 'Admin devre dışı bırakılamaz' })
  u.active = !u.active; save()
  addLog('warn', `Kullanıcı ${u.active ? 'aktifleştirildi' : 'devre dışı'}: ${u.email}`, req.user.id)
  res.json({ user: pub(u) })
})

app.get('/api/admin/logs', auth, adminOnly, (req, res) => {
  const emailById = Object.fromEntries(db.users.map(u => [u.id, u.email]))
  res.json({ logs: db.logs.slice(0, 300).map(l => ({ ...l, email: emailById[l.userId] || '-' })) })
})

app.get('/api/admin/payments', auth, adminOnly, (req, res) => {
  const emailById = Object.fromEntries(db.users.map(u => [u.id, u.email]))
  res.json({ payments: db.payments.slice().reverse().map(p => ({ ...p, email: emailById[p.userId] || '-' })) })
})

app.get('/api/admin/plans', auth, adminOnly, (req, res) => res.json({ plans: db.plans }))

app.post('/api/admin/plans', auth, adminOnly, (req, res) => {
  const incoming = req.body.plans
  if (!Array.isArray(incoming)) return res.status(400).json({ error: 'Geçersiz veri' })
  db.plans = incoming.map(p => ({
    id: p.id || nextId(),
    name: String(p.name || 'Plan'),
    credits: Number(p.credits) || 0,
    price: Number(p.price) || 0,
    active: !!p.active
  }))
  save()
  addLog('info', 'Fiyat planları güncellendi', req.user.id)
  res.json({ plans: db.plans })
})

app.get('/api/admin/settings', auth, adminOnly, (req, res) => {
  const s = { ...db.settings }
  if (s.stripe_secret) s.stripe_secret = s.stripe_secret.slice(0, 8) + '••••'
  if (s.iyzico_secret) s.iyzico_secret = '••••'
  res.json({ settings: s })
})

app.post('/api/admin/settings', auth, adminOnly, (req, res) => {
  const allowed = ['app_name', 'currency', 'free_credits', 'stripe_secret', 'stripe_public', 'iyzico_api_key', 'iyzico_secret', 'google_client_id']
  for (const k of allowed) {
    if (req.body[k] !== undefined && !String(req.body[k]).includes('••••')) {
      db.settings[k] = req.body[k]
    }
  }
  save()
  addLog('info', 'Ayarlar güncellendi', req.user.id)
  res.json({ ok: true })
})

app.get('/health', (req, res) => res.json({ status: 'ok' }))

// Üretimde derlenmiş frontend'i sun
const distDir = path.join(__dirname, '..', 'frontend', 'dist')
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir))
  app.get(/^(?!\/api).*/, (req, res) => res.sendFile(path.join(distDir, 'index.html')))
  console.log('📦 Frontend statik olarak sunuluyor:', distDir)
}

const PORT = process.env.PORT || 3000
app.listen(PORT, () => {
  console.log(`✅ API sunucusu hazır: http://localhost:${PORT}`)
})
