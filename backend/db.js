import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const DATA_DIR = process.env.DATA_DIR || __dirname
if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true })
const FILE = path.join(DATA_DIR, 'data.json')

const defaults = {
  seq: 100,
  users: [],
  usage: [],
  payments: [],
  logs: [],
  plans: [
    { id: 1, name: 'Başlangıç', credits: 100, price: 49, active: true },
    { id: 2, name: 'Pro', credits: 500, price: 199, active: true },
    { id: 3, name: 'Kurumsal', credits: 3000, price: 899, active: true }
  ],
  settings: {
    app_name: 'Çevirist',
    currency: 'try',
    free_credits: 15,
    stripe_secret: '',
    stripe_public: '',
    iyzico_api_key: '',
    iyzico_secret: '',
    allow_registration: '0'
  }
}

function load() {
  try {
    const raw = JSON.parse(fs.readFileSync(FILE, 'utf8'))
    return { ...structuredClone(defaults), ...raw, settings: { ...defaults.settings, ...(raw.settings || {}) } }
  } catch {
    return structuredClone(defaults)
  }
}

export const db = load()

export function save() {
  fs.writeFileSync(FILE, JSON.stringify(db, null, 2))
}

export function nextId() {
  const id = db.seq++
  save()
  return id
}

export function addLog(level, msg, userId = null) {
  db.logs.unshift({ id: db.seq++, level, msg, userId, at: Date.now() })
  if (db.logs.length > 3000) db.logs = db.logs.slice(0, 3000)
  save()
}
