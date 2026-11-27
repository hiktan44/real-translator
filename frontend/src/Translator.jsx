import React, { useState, useRef, useCallback, useEffect } from 'react'
import { api, NATIVE_WS_BASE } from './api.js'

const ALL_LANGS = [
  { code: 'af', name: 'Afrikaanca', prompt: 'Afrikaans' }, { code: 'de', name: 'Almanca', prompt: 'German', top: 1 },
  { code: 'am', name: 'Amharca', prompt: 'Amharic' }, { code: 'ar', name: 'Arapça', prompt: 'Arabic', top: 1 },
  { code: 'az', name: 'Azerbaycanca', prompt: 'Azerbaijani' }, { code: 'bn', name: 'Bengalce', prompt: 'Bengali', top: 1 },
  { code: 'my', name: 'Birmanca', prompt: 'Burmese' }, { code: 'bg', name: 'Bulgarca', prompt: 'Bulgarian', top: 1 },
  { code: 'cs', name: 'Çekçe', prompt: 'Czech', top: 1 }, { code: 'zh', name: 'Çince', prompt: 'Chinese', top: 1 },
  { code: 'da', name: 'Danca', prompt: 'Danish' }, { code: 'id', name: 'Endonezce', prompt: 'Indonesian', top: 1 },
  { code: 'et', name: 'Estonca', prompt: 'Estonian' }, { code: 'fa', name: 'Farsça', prompt: 'Persian', top: 1 },
  { code: 'nl', name: 'Felemenkçe', prompt: 'Dutch', top: 1 }, { code: 'fil', name: 'Filipince', prompt: 'Filipino' },
  { code: 'fi', name: 'Fince', prompt: 'Finnish' }, { code: 'fr', name: 'Fransızca', prompt: 'French', top: 1 },
  { code: 'ka', name: 'Gürcüce', prompt: 'Georgian' }, { code: 'hr', name: 'Hırvatça', prompt: 'Croatian' },
  { code: 'hi', name: 'Hintçe', prompt: 'Hindi', top: 1 }, { code: 'he', name: 'İbranice', prompt: 'Hebrew', top: 1 },
  { code: 'en', name: 'İngilizce', prompt: 'English', top: 1 }, { code: 'es', name: 'İspanyolca', prompt: 'Spanish', top: 1 },
  { code: 'sv', name: 'İsveççe', prompt: 'Swedish', top: 1 }, { code: 'it', name: 'İtalyanca', prompt: 'Italian', top: 1 },
  { code: 'ja', name: 'Japonca', prompt: 'Japanese', top: 1 }, { code: 'kn', name: 'Kannada', prompt: 'Kannada' },
  { code: 'ca', name: 'Katalanca', prompt: 'Catalan' }, { code: 'kk', name: 'Kazakça', prompt: 'Kazakh' },
  { code: 'km', name: 'Khmerce', prompt: 'Khmer' }, { code: 'ko', name: 'Korece', prompt: 'Korean', top: 1 },
  { code: 'pl', name: 'Lehçe', prompt: 'Polish', top: 1 }, { code: 'lv', name: 'Letonca', prompt: 'Latvian' },
  { code: 'lt', name: 'Litvanca', prompt: 'Lithuanian' }, { code: 'hu', name: 'Macarca', prompt: 'Hungarian', top: 1 },
  { code: 'mk', name: 'Makedonca', prompt: 'Macedonian' }, { code: 'ml', name: 'Malayalam', prompt: 'Malayalam' },
  { code: 'ms', name: 'Malayca', prompt: 'Malay', top: 1 }, { code: 'mr', name: 'Marathi', prompt: 'Marathi' },
  { code: 'ne', name: 'Nepalce', prompt: 'Nepali' }, { code: 'no', name: 'Norveççe', prompt: 'Norwegian', top: 1 },
  { code: 'uz', name: 'Özbekçe', prompt: 'Uzbek' }, { code: 'pa', name: 'Pencapça', prompt: 'Punjabi' },
  { code: 'pt', name: 'Portekizce', prompt: 'Portuguese', top: 1 }, { code: 'ro', name: 'Rumence', prompt: 'Romanian', top: 1 },
  { code: 'ru', name: 'Rusça', prompt: 'Russian', top: 1 }, { code: 'sr', name: 'Sırpça', prompt: 'Serbian' },
  { code: 'sk', name: 'Slovakça', prompt: 'Slovak' }, { code: 'sl', name: 'Slovence', prompt: 'Slovenian' },
  { code: 'sw', name: 'Svahili', prompt: 'Swahili' }, { code: 'ta', name: 'Tamilce', prompt: 'Tamil' },
  { code: 'th', name: 'Tayca', prompt: 'Thai', top: 1 }, { code: 'te', name: 'Telugu', prompt: 'Telugu' },
  { code: 'tr', name: 'Türkçe', prompt: 'Turkish', top: 1 }, { code: 'uk', name: 'Ukraynaca', prompt: 'Ukrainian', top: 1 },
  { code: 'ur', name: 'Urduca', prompt: 'Urdu', top: 1 }, { code: 'vi', name: 'Vietnamca', prompt: 'Vietnamese', top: 1 },
  { code: 'el', name: 'Yunanca', prompt: 'Greek' }
]
const trSort = (a, b) => a.name.localeCompare(b.name, 'tr')
const LANGS = ALL_LANGS
const SOURCE_LANGS = [{ code: 'auto', name: '🌐 Otomatik Algıla', prompt: null }, ...ALL_LANGS]

// Telefon/tablet algılama: sekme sesi paylaşımı (getDisplayMedia) mobil tarayıcılarda
// ses vermediği için bu cihazlarda yalnızca mikrofon modu sunulur.
const IS_MOBILE = typeof navigator !== 'undefined' && (
  /Android|iPhone|iPad|iPod|Mobile|webOS|BlackBerry|Windows Phone/i.test(navigator.userAgent) ||
  (navigator.maxTouchPoints > 1 && /Macintosh/i.test(navigator.userAgent)) ||
  !(navigator.mediaDevices && navigator.mediaDevices.getDisplayMedia)
)

const DEFAULT_LIVE_MODEL = import.meta.env.VITE_GEMINI_LIVE_MODEL || 'gemini-3.5-live-translate-preview'
const MODELS = Array.from(new Set([
  DEFAULT_LIVE_MODEL,
  'gemini-3.5-live-translate-preview',
  'gemini-3.8-live'
]))

// Canlı çeviri WebSocket'i aynı köken üzerinden (üretimde frontend backend ile aynı sunucuda).
// Geliştirmede backend farklı porttaysa VITE_WS_BASE ile geçersiz kılınabilir.
// Native (iOS/Android) uygulamada WebSocket doğrudan üretim sunucusuna bağlanır.
const WS_BASE = NATIVE_WS_BASE || import.meta.env.VITE_WS_BASE ||
  (typeof window !== 'undefined'
    ? (window.location.protocol === 'https:' ? 'wss://' : 'ws://') + window.location.host
    : '')

function floatToPcm16Base64(f32) {
  const i16 = new Int16Array(f32.length)
  for (let i = 0; i < f32.length; i++) {
    const s = Math.max(-1, Math.min(1, f32[i]))
    i16[i] = s < 0 ? s * 0x8000 : s * 0x7fff
  }
  const bytes = new Uint8Array(i16.buffer)
  let bin = ''
  for (let i = 0; i < bytes.length; i += 8192) {
    bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 8192))
  }
  return btoa(bin)
}

function base64ToFloat32(b64) {
  const bin = atob(b64)
  const bytes = new Uint8Array(bin.length)
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i)
  const i16 = new Int16Array(bytes.buffer)
  const f32 = new Float32Array(i16.length)
  for (let i = 0; i < i16.length; i++) f32[i] = i16[i] / 32768
  return f32
}

const S = {
  page: { minHeight: '100vh', background: 'linear-gradient(135deg,#0f172a,#1e1b4b)', color: '#f8fafc', fontFamily: "'Segoe UI',system-ui,sans-serif", padding: '20px' },
  container: { maxWidth: '1200px', margin: '0 auto' },
  header: { textAlign: 'center', marginBottom: '20px', position: 'relative' },
  title: { fontSize: '30px', fontWeight: 800, margin: 0, background: 'linear-gradient(90deg,#60a5fa,#a78bfa)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' },
  subtitle: { color: '#94a3b8', fontSize: '14px', marginTop: '4px' },
  gear: { position: 'absolute', right: 0, top: 0, background: 'rgba(30,41,59,0.9)', border: '1px solid #334155', borderRadius: '10px', color: '#cbd5e1', fontSize: '20px', padding: '8px 12px', cursor: 'pointer' },
  card: { background: 'rgba(30,41,59,0.85)', borderRadius: '16px', padding: '18px', marginBottom: '14px', border: '1px solid rgba(148,163,184,0.15)' },
  modeRow: { display: 'flex', gap: '10px', justifyContent: 'center', marginBottom: '16px' },
  modeBtn: (a) => ({ padding: '10px 22px', borderRadius: '10px', border: a ? '2px solid #60a5fa' : '1px solid #334155', background: a ? 'rgba(37,99,235,0.25)' : '#0f172a', color: a ? '#93c5fd' : '#94a3b8', fontSize: '15px', fontWeight: 600, cursor: 'pointer' }),
  langRow: { display: 'grid', gridTemplateColumns: '1fr auto 1fr', gap: '10px', alignItems: 'end', marginBottom: '14px' },
  arrow: { fontSize: '22px', color: '#60a5fa', paddingBottom: '10px' },
  fieldLabel: { display: 'block', fontSize: '11px', color: '#94a3b8', marginBottom: '5px', textTransform: 'uppercase', letterSpacing: '1px', fontWeight: 600 },
  select: { width: '100%', padding: '10px', borderRadius: '10px', background: '#0f172a', color: '#f8fafc', border: '1px solid #334155', fontSize: '14px', cursor: 'pointer' },
  volGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(260px,1fr))', gap: '12px', marginBottom: '14px' },
  volBox: { background: '#0f172a', borderRadius: '10px', padding: '10px 14px', border: '1px solid #334155' },
  volRow: { display: 'flex', alignItems: 'center', gap: '10px' },
  muteBtn: { background: 'transparent', border: 'none', fontSize: '20px', cursor: 'pointer', padding: '2px' },
  slider: { flex: 1, accentColor: '#60a5fa', cursor: 'pointer' },
  volVal: { fontSize: '12px', color: '#94a3b8', width: '36px', textAlign: 'right' },
  btnRow: { display: 'flex', gap: '10px', justifyContent: 'center', flexWrap: 'wrap', alignItems: 'center' },
  bigBtn: (d) => ({ padding: '14px 34px', borderRadius: '50px', border: 'none', fontSize: '16px', fontWeight: 700, cursor: 'pointer', color: 'white', background: d ? 'linear-gradient(90deg,#dc2626,#991b1b)' : 'linear-gradient(90deg,#2563eb,#7c3aed)', boxShadow: '0 4px 18px rgba(0,0,0,0.3)' }),
  smallBtn: { padding: '12px 20px', borderRadius: '50px', border: '1px solid #475569', background: 'transparent', color: '#cbd5e1', fontSize: '14px', fontWeight: 600, cursor: 'pointer' },
  cols: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' },
  colLabel: { fontSize: '12px', color: '#94a3b8', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '1px', fontWeight: 600, display: 'flex', justifyContent: 'space-between' },
  textBox: { minHeight: '260px', maxHeight: '400px', overflowY: 'auto', lineHeight: 1.7, fontSize: '16px', whiteSpace: 'pre-wrap' },
  placeholder: { color: '#475569', fontStyle: 'italic' },
  status: { textAlign: 'center', fontSize: '13px', color: '#94a3b8', marginTop: '8px' },
  pulse: { display: 'inline-block', width: '9px', height: '9px', borderRadius: '50%', background: '#ef4444', marginRight: '7px', animation: 'pulse 1.2s infinite' },
  error: { background: 'rgba(127,29,29,0.6)', border: '1px solid #b91c1c', color: '#fecaca', padding: '11px 15px', borderRadius: '10px', marginBottom: '14px', fontSize: '14px' },
  floatWin: { position: 'fixed', zIndex: 1000, background: '#0f172a', border: '1px solid #475569', borderRadius: '12px', boxShadow: '0 10px 40px rgba(0,0,0,0.6)', overflow: 'hidden', resize: 'both', minWidth: '240px', minHeight: '160px' },
  floatHeader: { padding: '6px 10px', background: '#1e293b', fontSize: '12px', color: '#94a3b8', cursor: 'move', display: 'flex', justifyContent: 'space-between', alignItems: 'center', userSelect: 'none' },
  modalBg: { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', zIndex: 2000, display: 'flex', alignItems: 'center', justifyContent: 'center' },
  modal: { background: '#1e293b', borderRadius: '16px', padding: '24px', width: 'min(480px, 90vw)', border: '1px solid #475569' },
  modalTitle: { fontSize: '18px', fontWeight: 700, marginBottom: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }
}

export default function Translator({ token, user, onCredits }) {
  const [mode, setMode] = useState(IS_MOBILE ? 'mic' : 'screen')
  const [isActive, setIsActive] = useState(false)
  const [connecting, setConnecting] = useState(false)
  const [inputText, setInputText] = useState('')
  const [translation, setTranslation] = useState('')
  const [sourceLang, setSourceLang] = useState('auto')
  const [targetLang, setTargetLang] = useState('tr')
  const [showAllLangs, setShowAllLangs] = useState(false)
  const [model, setModel] = useState(MODELS[0])
  const [showSettings, setShowSettings] = useState(false)
  const [error, setError] = useState('')
  const [hasVideo, setHasVideo] = useState(false)
  const [winPos, setWinPos] = useState({ x: window.innerWidth - 380, y: window.innerHeight - 280 })
  const [srcVol, setSrcVol] = useState(70)
  const [srcMuted, setSrcMuted] = useState(false)
  const [outVol, setOutVol] = useState(100)
  const [outMuted, setOutMuted] = useState(false)

  const wsRef = useRef(null)
  const streamRef = useRef(null)
  const closingRef = useRef(false) // manuel durdurma ile beklenmeyen kapanışı ayırt eder
  const captureCtxRef = useRef(null)
  const playCtxRef = useRef(null)
  const playGainRef = useRef(null)
  const nextTimeRef = useRef(0)
  const sourcesRef = useRef([])
  const srcAudioElRef = useRef(null)
  const videoRef = useRef(null)
  const inputBoxRef = useRef(null)
  const outputBoxRef = useRef(null)
  const dragRef = useRef(null)
  const tickRef = useRef(null)

  // Kredi sayacı: her dakika 1 kredi düşer
  const startTicking = () => {
    const tick = async () => {
      try {
        const r = await api('/api/usage/tick', { method: 'POST', token, body: { mode, model } })
        onCredits?.(r.credits)
      } catch (e) {
        setError(e.message + ' — Kredi yüklemek için üstteki "Kredi Yükle" butonunu kullanın.')
        stopAll()
      }
    }
    tick()
    tickRef.current = setInterval(tick, 60000)
  }

  // GÜVENLİK: AI anahtarı ARTIK tarayıcıya inmez. Live oturumu sunucuda kurulur (/ws/live).
  // Burada yalnızca sunucuda anahtarın yapılandırılmış olup olmadığını öğreniriz.
  const [aiReady, setAiReady] = useState(true)
  useEffect(() => {
    api('/api/config').then(r => setAiReady(r.aiReady !== false)).catch(() => {})
  }, [])

  useEffect(() => { if (inputBoxRef.current) inputBoxRef.current.scrollTop = inputBoxRef.current.scrollHeight }, [inputText])
  useEffect(() => { if (outputBoxRef.current) outputBoxRef.current.scrollTop = outputBoxRef.current.scrollHeight }, [translation])

  // Kaynak ses ayarı canlı uygulanır
  useEffect(() => {
    if (srcAudioElRef.current) {
      srcAudioElRef.current.volume = srcVol / 100
      srcAudioElRef.current.muted = srcMuted
    }
  }, [srcVol, srcMuted])

  // Çeviri sesi ayarı canlı uygulanır
  useEffect(() => {
    if (playGainRef.current) {
      playGainRef.current.gain.value = outMuted ? 0 : outVol / 100
    }
  }, [outVol, outMuted])

  const playChunk = useCallback((b64) => {
    if (!playCtxRef.current) {
      playCtxRef.current = new AudioContext({ sampleRate: 24000 })
      playGainRef.current = playCtxRef.current.createGain()
      playGainRef.current.connect(playCtxRef.current.destination)
      playGainRef.current.gain.value = outMuted ? 0 : outVol / 100
    }
    const ctx = playCtxRef.current
    const f32 = base64ToFloat32(b64)
    const buf = ctx.createBuffer(1, f32.length, 24000)
    buf.getChannelData(0).set(f32)
    const src = ctx.createBufferSource()
    src.buffer = buf
    src.connect(playGainRef.current)
    const t = Math.max(ctx.currentTime + 0.05, nextTimeRef.current)
    src.start(t)
    nextTimeRef.current = t + buf.duration
    sourcesRef.current.push(src)
    src.onended = () => { sourcesRef.current = sourcesRef.current.filter(s => s !== src) }
  }, [outMuted, outVol])

  const stopPlayback = () => {
    sourcesRef.current.forEach(s => { try { s.stop() } catch {} })
    sourcesRef.current = []
    nextTimeRef.current = 0
  }

  const handleMessage = useCallback((msg) => {
    const sc = msg.serverContent
    if (!sc) return
    if (sc.interrupted) { stopPlayback(); return }
    if (sc.inputTranscription?.text) setInputText(p => p + sc.inputTranscription.text)
    if (sc.outputTranscription?.text) setTranslation(p => p + sc.outputTranscription.text)
    const parts = sc.modelTurn?.parts || []
    for (const part of parts) {
      if (part.inlineData?.data && (part.inlineData.mimeType || '').startsWith('audio')) {
        playChunk(part.inlineData.data)
      }
    }
    if (sc.turnComplete) {
      setInputText(p => (p && !p.endsWith(' ') ? p + ' ' : p))
      setTranslation(p => (p && !p.endsWith(' ') ? p + ' ' : p))
    }
  }, [playChunk])

  const buildInstruction = () => {
    const tgt = LANGS.find(l => l.code === targetLang)?.prompt || 'Turkish'
    const src = SOURCE_LANGS.find(l => l.code === sourceLang)?.prompt
    const srcPart = src
      ? `The incoming audio is in ${src}.`
      : 'Automatically detect the language of the incoming audio.'
    return `You are a professional simultaneous interpreter. ${srcPart} Translate everything you hear into ${tgt}. Speak ONLY the ${tgt} translation. Never answer questions, never comment, never add anything — only translate.`
  }

  const start = async () => {
    setError('')
    if (user?.role !== 'admin' && (user?.credits ?? 0) <= 0) {
      setError('Krediniz yok. Üstteki "Kredi Yükle" butonundan paket satın alın.')
      return
    }
    if (!aiReady) { setError('Yapay zeka bağlantısı sunucuda yapılandırılmamış. Lütfen yönetici ile iletişime geçin.'); return }

    let stream
    try {
      if (mode === 'screen') {
        stream = await navigator.mediaDevices.getDisplayMedia({
          video: true,
          audio: { echoCancellation: false, noiseSuppression: false, suppressLocalAudioPlayback: true }
        })
        if (stream.getAudioTracks().length === 0) {
          stream.getTracks().forEach(t => t.stop())
          setError('Ses alınamadı! "Sekme sesini de paylaş" seçeneğini AÇIK yapıp bir Chrome sekmesi seçin.')
          return
        }
        setHasVideo(true)
        setTimeout(() => {
          if (videoRef.current) { videoRef.current.srcObject = stream; videoRef.current.play().catch(() => {}) }
        }, 100)
        stream.getVideoTracks()[0].onended = () => stopAll()

        // Kaynak sesi bizim kontrolümüzde çal (orijinal sekme sesi bastırıldı)
        const audioEl = new Audio()
        audioEl.srcObject = new MediaStream(stream.getAudioTracks())
        audioEl.volume = srcVol / 100
        audioEl.muted = srcMuted
        audioEl.play().catch(() => {})
        srcAudioElRef.current = audioEl
      } else {
        stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      }
    } catch {
      setError(mode === 'screen' ? 'Ekran paylaşımı iptal edildi.' : 'Mikrofona erişilemedi.')
      return
    }
    streamRef.current = stream

    setConnecting(true)
    closingRef.current = false

    // Sunucu-proxy: Gemini/Vertex Live SUNUCUDA çalışır. Tarayıcı yalnızca mikrofon PCM'i yollar
    // ve çeviriyi (yazı + ses) alır. Ham AI anahtarı tarayıcıya İNMEZ (backend/live.js).
    let liveWs
    try {
      liveWs = new WebSocket(`${WS_BASE}/ws/live?token=${encodeURIComponent(token)}`)
    } catch (e) {
      setConnecting(false)
      stream.getTracks().forEach(t => t.stop())
      srcAudioElRef.current?.pause()
      setHasVideo(false)
      setError('Çeviri sunucusuna bağlanılamadı: ' + (e?.message || e))
      return
    }
    wsRef.current = liveWs

    liveWs.onmessage = (e) => {
      let msg
      try { msg = JSON.parse(e.data) } catch { return }
      if (msg.type === 'live') handleMessage(msg)
      else if (msg.type === 'ready') { setConnecting(false); setIsActive(true) }
      else if (msg.type === 'error') { setError('Çeviri başlatılamadı: ' + (msg.error || 'bilinmeyen')); stopAll() }
    }
    liveWs.onclose = (e) => {
      if (!closingRef.current) {
        setError(e?.reason ? 'Oturum kapandı: ' + e.reason : 'Oturum kapandı. Krediniz bitmiş olabilir.')
        stopAll()
      }
    }

    // Bağlantı açılmasını bekle, sonra config (dil istemi) gönder
    try {
      await new Promise((resolve, reject) => {
        if (liveWs.readyState === 1) return resolve()
        liveWs.addEventListener('open', () => resolve(), { once: true })
        liveWs.addEventListener('error', () => reject(new Error('bağlantı hatası')), { once: true })
      })
    } catch {
      setConnecting(false)
      stream.getTracks().forEach(t => t.stop())
      srcAudioElRef.current?.pause()
      setHasVideo(false)
      setError('Çeviri sunucusuna bağlanılamadı.')
      return
    }
    try { liveWs.send(JSON.stringify({ type: 'config', instruction: buildInstruction(), model })) } catch {}

    const ctx = new AudioContext({ sampleRate: 16000 })
    captureCtxRef.current = ctx
    const source = ctx.createMediaStreamSource(stream)
    const proc = ctx.createScriptProcessor(4096, 1, 1)
    proc.onaudioprocess = (e) => {
      const ws = wsRef.current
      if (!ws || ws.readyState !== 1) return
      const b64 = floatToPcm16Base64(e.inputBuffer.getChannelData(0))
      try { ws.send(JSON.stringify({ type: 'mic', data: b64 })) } catch {}
    }
    const mute = ctx.createGain()
    mute.gain.value = 0
    source.connect(proc)
    proc.connect(mute)
    mute.connect(ctx.destination)

    // Sunucu 'ready' ile de aktif eder; yine de burada aktif say (kapatılmadıysa)
    if (!closingRef.current) {
      setConnecting(false)
      setIsActive(true)
    }
  }

  const stopAll = () => {
    closingRef.current = true
    clearInterval(tickRef.current)
    try { wsRef.current?.close() } catch {}
    wsRef.current = null
    streamRef.current?.getTracks().forEach(t => t.stop())
    captureCtxRef.current?.close().catch(() => {})
    captureCtxRef.current = null
    srcAudioElRef.current?.pause()
    srcAudioElRef.current = null
    stopPlayback()
    setIsActive(false)
    setConnecting(false)
    setHasVideo(false)
  }

  const clearAll = () => { setInputText(''); setTranslation(''); setError('') }

  const swapLangs = () => {
    if (isActive) return
    const newSource = targetLang
    const newTarget = sourceLang === 'auto' ? (targetLang === 'tr' ? 'en' : 'tr') : sourceLang
    setSourceLang(newSource)
    setTargetLang(newTarget)
  }
  const copyTranslation = () => navigator.clipboard.writeText(translation)

  const onDragStart = (e) => {
    dragRef.current = { sx: e.clientX, sy: e.clientY, ox: winPos.x, oy: winPos.y }
    const move = (ev) => {
      if (!dragRef.current) return
      setWinPos({ x: dragRef.current.ox + (ev.clientX - dragRef.current.sx), y: dragRef.current.oy + (ev.clientY - dragRef.current.sy) })
    }
    const up = () => {
      dragRef.current = null
      window.removeEventListener('mousemove', move)
      window.removeEventListener('mouseup', up)
    }
    window.addEventListener('mousemove', move)
    window.addEventListener('mouseup', up)
  }

  return (
    <div style={S.page}>
      <style>{`@keyframes pulse{0%,100%{opacity:1}50%{opacity:0.3}}
        @media (max-width: 760px) {
          .rt-cols { grid-template-columns: 1fr !important; }
          .rt-langrow { grid-template-columns: 1fr !important; }
          .rt-langrow button { justify-self: center; transform: rotate(90deg); }
          .rt-float { left: 8px !important; right: 8px !important; width: auto !important; top: auto !important; bottom: 8px !important; }
        }`}</style>
      <div style={S.container}>
        <div style={S.header}>
          <h1 style={S.title}>🎙️ Çevirist</h1>
          <div style={S.subtitle}>Yapay zeka ile anlık sesli + yazılı çeviri</div>
          {user?.role === 'admin' && <button style={S.gear} onClick={() => setShowSettings(true)} title="Model Ayarları">⚙️</button>}
        </div>

        {error && <div style={S.error}>⚠️ {error}</div>}

        <div style={S.card}>
          {IS_MOBILE ? (
            <div style={{ marginBottom: '16px' }}>
              <div style={S.modeRow}>
                <button style={S.modeBtn(true)}>🎤 Mikrofon</button>
              </div>
              <div style={{ fontSize: '12px', color: '#94a3b8', textAlign: 'center', lineHeight: 1.6, background: 'rgba(37,99,235,0.12)', border: '1px solid rgba(96,165,250,0.25)', borderRadius: '10px', padding: '10px 14px' }}>
                💡 Telefon ve tabletlerde yalnızca mikrofon modu çalışır. Çevirmek istediğiniz sesi (video, konuşma, toplantı) telefonun mikrofonuna dinletin.
                Sekme / ekran sesi çevirisi için bilgisayardan giriş yapın.
              </div>
            </div>
          ) : (
            <div style={S.modeRow}>
              <button style={S.modeBtn(mode === 'screen')} onClick={() => !isActive && setMode('screen')}>🖥 Ekran / Sekme Sesi</button>
              <button style={S.modeBtn(mode === 'mic')} onClick={() => !isActive && setMode('mic')}>🎤 Mikrofon</button>
            </div>
          )}

          <div style={S.langRow} className="rt-langrow">
            <div>
              <label style={S.fieldLabel}>🗣 Kaynak Dil</label>
              <select style={S.select} value={sourceLang} disabled={isActive}
                onChange={e => { if (e.target.value === '__more__') { setShowAllLangs(true) } else setSourceLang(e.target.value) }}>
                <option value="auto">🌐 Otomatik Algıla</option>
                {[...ALL_LANGS].sort(trSort).filter(l => showAllLangs || l.top).map(l => <option key={l.code} value={l.code}>{l.name}</option>)}
                {!showAllLangs && <option value="__more__">➕ Daha fazla dil ({ALL_LANGS.length} dilin tümü)...</option>}
              </select>
            </div>
            <button
              onClick={swapLangs}
              disabled={isActive}
              title="Dilleri yer değiştir"
              style={{ ...S.arrow, background: '#0f172a', border: '1px solid #334155', borderRadius: '10px', padding: '8px 12px', cursor: isActive ? 'not-allowed' : 'pointer', marginBottom: '2px', opacity: isActive ? 0.4 : 1 }}
            >⇄</button>
            <div>
              <label style={S.fieldLabel}>🌍 Hedef Dil</label>
              <select style={S.select} value={targetLang} disabled={isActive}
                onChange={e => { if (e.target.value === '__more__') { setShowAllLangs(true) } else setTargetLang(e.target.value) }}>
                {[...ALL_LANGS].sort(trSort).filter(l => showAllLangs || l.top).map(l => <option key={l.code} value={l.code}>{l.name}</option>)}
                {!showAllLangs && <option value="__more__">➕ Daha fazla dil ({ALL_LANGS.length} dilin tümü)...</option>}
              </select>
            </div>
          </div>

          <div style={S.volGrid}>
            {mode === 'screen' && (
              <div style={S.volBox}>
                <label style={S.fieldLabel}>🔉 Kaynak Ses (video/sekme)</label>
                <div style={S.volRow}>
                  <button style={S.muteBtn} onClick={() => setSrcMuted(m => !m)} title="Kaynak sesi aç/kapat">
                    {srcMuted ? '🔇' : '🔊'}
                  </button>
                  <input type="range" min="0" max="100" value={srcVol} style={S.slider}
                    onChange={e => { setSrcVol(Number(e.target.value)); setSrcMuted(false) }} />
                  <span style={S.volVal}>{srcMuted ? '—' : srcVol + '%'}</span>
                </div>
              </div>
            )}
            <div style={S.volBox}>
              <label style={S.fieldLabel}>🗣 Çeviri Sesi</label>
              <div style={S.volRow}>
                <button style={S.muteBtn} onClick={() => setOutMuted(m => !m)} title="Çeviri sesini aç/kapat">
                  {outMuted ? '🔇' : '🔊'}
                </button>
                <input type="range" min="0" max="100" value={outVol} style={S.slider}
                  onChange={e => { setOutVol(Number(e.target.value)); setOutMuted(false) }} />
                <span style={S.volVal}>{outMuted ? '—' : outVol + '%'}</span>
              </div>
            </div>
          </div>

          <div style={S.btnRow}>
            <button style={S.bigBtn(isActive)} onClick={isActive ? stopAll : start} disabled={connecting}>
              {connecting ? '⏳ Bağlanıyor...' : isActive ? '⏹ Durdur' : (mode === 'screen' ? '🖥 Paylaşımı Başlat' : '🎤 Dinlemeye Başla')}
            </button>
            <button style={S.smallBtn} onClick={clearAll}>🗑 Temizle</button>
          </div>

          <div style={S.status}>
            {isActive
              ? <span><span style={S.pulse}></span>{mode === 'screen' ? 'Sekme sesi çevriliyor...' : 'Mikrofon dinleniyor...'}</span>
              : (mode === 'screen' ? 'Başlatınca bir SEKME seçin, "Sekme sesini de paylaş" AÇIK olsun' : 'Hazır')}
          </div>
        </div>

        <div style={S.cols} className="rt-cols">
          <div style={S.card}>
            <div style={S.colLabel}>
              <span>📝 Algılanan (Input)</span>
              <span>{inputText ? inputText.split(' ').filter(Boolean).length + ' kelime' : ''}</span>
            </div>
            <div style={S.textBox} ref={inputBoxRef}>
              {inputText || <span style={S.placeholder}>Ses algılandıkça burada görünecek...</span>}
            </div>
          </div>
          <div style={S.card}>
            <div style={S.colLabel}>
              <span>🌍 Çeviri (Output)</span>
              {translation && <button style={{ ...S.smallBtn, padding: '2px 10px', fontSize: '11px' }} onClick={copyTranslation}>📋 Kopyala</button>}
            </div>
            <div style={{ ...S.textBox, color: '#93c5fd' }} ref={outputBoxRef}>
              {translation || <span style={S.placeholder}>Çeviri burada görünecek...</span>}
            </div>
          </div>
        </div>
      </div>

      {hasVideo && (
        <div className="rt-float" style={{ ...S.floatWin, left: winPos.x, top: winPos.y, width: '340px', height: '230px', display: 'flex', flexDirection: 'column' }}>
          <div style={S.floatHeader} onMouseDown={onDragStart}>
            <span>📺 Paylaşılan Ekran (sürükle / boyutlandır)</span>
            <span style={{ cursor: 'pointer' }} onClick={stopAll}>✕</span>
          </div>
          <video ref={videoRef} muted playsInline style={{ flex: 1, width: '100%', minHeight: 0, objectFit: 'contain', background: 'black' }} />
        </div>
      )}

      {showSettings && (
        <div style={S.modalBg} onClick={() => setShowSettings(false)}>
          <div style={S.modal} onClick={e => e.stopPropagation()}>
            <div style={S.modalTitle}>
              <span>⚙️ Yönetici Ayarları</span>
              <span style={{ cursor: 'pointer', color: '#94a3b8' }} onClick={() => setShowSettings(false)}>✕</span>
            </div>
            <label style={S.fieldLabel}>🤖 Model</label>
            <select style={{ ...S.select, marginBottom: '14px' }} value={model} onChange={e => setModel(e.target.value)} disabled={isActive}>
              {MODELS.map(m => <option key={m} value={m}>{m}</option>)}
            </select>
            <div style={{ fontSize: '13px', color: '#94a3b8', lineHeight: 1.6 }}>
              Model değişikliği bir sonraki başlatmada geçerli olur.
              API anahtarı <code style={{ color: '#93c5fd' }}>frontend/.env</code> dosyasındadır.
            </div>
            <div style={{ marginTop: '18px', textAlign: 'right' }}>
              <button style={S.smallBtn} onClick={() => setShowSettings(false)}>Kapat</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
