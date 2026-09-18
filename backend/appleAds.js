// ===== Apple Ads atıf ölçümü =====
// iOS uygulaması AdServices token'ını gönderir; token Apple'a sorulur ve kullanıcının hangi
// kampanya / reklam grubu / anahtar kelimeden geldiği kullanıcı kaydına yazılır.
// Ödemeler (db.payments) ile birleştirilerek kelime başına "harcama / ödeyen kullanıcı" raporu çıkar.
// Harcama verisi Apple Ads panelinden indirilen CSV ile yüklenir (API kurulmadı).
import express from 'express'

const APPLE_ADSERVICES_URL = 'https://api-adservices.apple.com/api/v1/'
const MAX_ATTEMPTS = 3
const sleep = (ms) => new Promise(r => setTimeout(r, ms))

export async function resolveAttribution(token, { fetchImpl = fetch, delayMs = 5000 } = {}) {
  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    const r = await fetchImpl(APPLE_ADSERVICES_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: token })
    if (r.status === 200) return r.json()
    if (r.status === 404 && attempt < MAX_ATTEMPTS) { await sleep(delayMs); continue } // Apple: kayıt henüz hazır değil
    if (r.status === 400) throw Object.assign(new Error('Geçersiz attribution token'), { status: 400 })
    throw Object.assign(new Error('AdServices HTTP ' + r.status), { status: 502 })
  }
  throw Object.assign(new Error('AdServices yanıt vermedi'), { status: 504 })
}

// ---- CSV (Apple Ads > Keywords > Download Data) ----
export function parseCsv(text) {
  const rows = []; let row = []; let f = ''; let q = false
  for (let i = 0; i < text.length; i++) {
    const c = text[i]
    if (q) { if (c === '"' && text[i + 1] === '"') { f += '"'; i++ } else if (c === '"') q = false; else f += c }
    else if (c === '"') q = true
    else if (c === ',') { row.push(f); f = '' }
    else if (c === '\n') { row.push(f); rows.push(row); row = []; f = '' }
    else if (c !== '\r') f += c
  }
  if (f.length || row.length) { row.push(f); rows.push(row) }
  return rows.filter(r => r.some(v => v.trim() !== ''))
}

const norm = (s) => String(s).toLowerCase().replace(/[^a-z0-9]/g, '')
const num = (v) => { const n = parseFloat(String(v ?? '').replace(/[$₺€\s,]/g, '')); return Number.isFinite(n) ? n : 0 }
const ALIASES = {
  date: ['date', 'day', 'reportdate'], campaignId: ['campaignid'], campaign: ['campaign', 'campaignname'],
  adGroupId: ['adgroupid'], adGroup: ['adgroup', 'adgroupname'], keywordId: ['keywordid'], keyword: ['keyword'],
  matchType: ['matchtype'], spend: ['spend', 'localspend'], taps: ['taps'], installs: ['installstotal', 'installs', 'totalinstalls']
}

export function mapSpendRows(rows) {
  const h = rows.findIndex(r => r.some(x => norm(x) === 'keywordid'))
  if (h === -1) throw new Error('CSV içinde "Keyword ID" sütunu yok. Panelde Edit Columns ile ID sütunlarını açıp tekrar indirin.')
  const header = rows[h].map(norm)
  const col = {}
  for (const [k, names] of Object.entries(ALIASES)) col[k] = header.findIndex(x => names.includes(x))
  if (col.date === -1) throw new Error('CSV içinde "Date" sütunu yok. Raporu günlük (Daily) indirin.')
  const get = (r, k) => (col[k] >= 0 ? r[col[k]] : '')
  return rows.slice(h + 1)
    .filter(r => /^\d+$/.test(String(get(r, 'keywordId')).trim()))
    .map(r => ({
      date: get(r, 'date'), campaignId: get(r, 'campaignId') || null, campaign: get(r, 'campaign') || null,
      adGroupId: get(r, 'adGroupId') || null, adGroup: get(r, 'adGroup') || null,
      keywordId: String(get(r, 'keywordId')).trim(), keyword: get(r, 'keyword') || null, matchType: get(r, 'matchType') || null,
      spend: num(get(r, 'spend')), taps: Math.round(num(get(r, 'taps'))), installs: Math.round(num(get(r, 'installs')))
    }))
}

// ---- Rapor: kelime başına harcama / ödeyen kullanıcı ----
export function buildReport(db) {
  const store = db.appleAds || { attributions: {}, spend: [] }
  const byKw = new Map()
  const row = (id) => {
    if (!byKw.has(id)) byKw.set(id, { keywordId: id, keyword: null, matchType: null, campaign: null, adGroup: null, spend: 0, appleInstalls: 0, attributedUsers: 0, payingUsers: 0, revenue: 0 })
    return byKw.get(id)
  }
  for (const s of store.spend) {
    const r = row(String(s.keywordId))
    r.keyword ??= s.keyword; r.matchType ??= s.matchType; r.campaign ??= s.campaign; r.adGroup ??= s.adGroup
    r.spend += s.spend; r.appleInstalls += s.installs
  }
  const revenueByUser = new Map()
  for (const p of db.payments || []) revenueByUser.set(p.userId, (revenueByUser.get(p.userId) || 0) + (Number(p.amount) || 0))
  for (const [userId, a] of Object.entries(store.attributions)) {
    if (!a.attribution || !a.keywordId) continue
    const r = row(String(a.keywordId))
    r.attributedUsers++
    const rev = revenueByUser.get(Number(userId)) ?? revenueByUser.get(userId)
    if (rev !== undefined) { r.payingUsers++; r.revenue += rev }
  }
  return [...byKw.values()]
    .map(r => ({
      ...r,
      spend: +r.spend.toFixed(2), revenue: +r.revenue.toFixed(2),
      costPerPayingUser: r.payingUsers ? +(r.spend / r.payingUsers).toFixed(2) : null
    }))
    .sort((a, b) => b.spend - a.spend)
}

export function registerAppleAds(app, { auth, adminOnly, db, save, addLog, fetchImpl }) {
  db.appleAds ||= { attributions: {}, spend: [] }

  // iOS uygulamasından: kurulum başına bir kez
  app.post('/api/attribution/apple-ads', auth, async (req, res) => {
    const token = req.body?.attributionToken
    if (!token || typeof token !== 'string' || token.length > 4096) return res.status(400).json({ error: 'attributionToken eksik veya geçersiz' })
    if (db.appleAds.attributions[req.user.id]) return res.json({ ok: true, already: true })
    try {
      const a = await resolveAttribution(token, fetchImpl ? { fetchImpl, delayMs: 0 } : undefined)
      db.appleAds.attributions[req.user.id] = {
        attribution: Boolean(a.attribution), campaignId: a.campaignId ?? null, adGroupId: a.adGroupId ?? null,
        keywordId: a.keywordId ?? null, adId: a.adId ?? null, country: a.countryOrRegion ?? null,
        conversionType: a.conversionType ?? null, clickDate: a.clickDate ?? null, at: Date.now()
      }
      save()
      if (a.attribution) addLog('info', `Apple Ads atıfı: kampanya ${a.campaignId}, kelime ${a.keywordId}`, req.user.id)
      res.json({ ok: true, attribution: Boolean(a.attribution) })
    } catch (e) {
      res.status(e.status || 500).json({ error: e.message })
    }
  })

  // Admin: Apple Ads panelinden indirilen kelime CSV'sini yükle (Content-Type: text/csv veya text/plain)
  app.post('/api/admin/apple-ads/spend', auth, adminOnly, express.text({ type: ['text/*', 'application/csv'], limit: '10mb' }), (req, res) => {
    try {
      const rows = mapSpendRows(parseCsv(String(req.body || '').replace(/^﻿/, '')))
      const key = (s) => s.date + '|' + s.keywordId
      const incoming = new Map(rows.map(r => [key(r), r]))
      db.appleAds.spend = db.appleAds.spend.filter(s => !incoming.has(key(s))).concat([...incoming.values()])
      save()
      addLog('info', `Apple Ads harcama CSV yüklendi (${rows.length} satır)`, req.user.id)
      res.json({ ok: true, rows: rows.length })
    } catch (e) {
      res.status(400).json({ error: e.message })
    }
  })

  // Admin: kelime bazlı rapor
  app.get('/api/admin/apple-ads/report', auth, adminOnly, (req, res) => {
    const attributions = Object.values(db.appleAds.attributions)
    res.json({
      summary: {
        attributedUsers: attributions.filter(a => a.attribution).length,
        organicOrOther: attributions.filter(a => !a.attribution).length,
        spendRows: db.appleAds.spend.length
      },
      rows: buildReport(db)
    })
  })
}
