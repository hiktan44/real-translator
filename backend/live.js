// Sunucu tarafı canlı çeviri oturumu (GÜVENLİK: ham AI anahtarı asla tarayıcıya inmez).
// Tarayıcı yalnızca mikrofon PCM'ini /ws/live üzerinden yollar; Gemini/Vertex Live bağlantısını
// SUNUCU tutar. Çeviri (yazı + 24kHz ses) aynı WebSocket'ten tarayıcıya geri gönderilir.
// Anahtar RUNTIME ortam değişkeninden okunur (GEMINI_API_KEY) — VITE build arg'ı ile bundle'a
// gömülmez. Böylece anahtar herkese açık JS paketinde görünmez.
import { GoogleGenAI, Modality } from '@google/genai'

export const DEFAULT_LIVE_MODEL = process.env.GEMINI_LIVE_MODEL || 'gemini-3.5-live-translate-preview'
export const FALLBACK_LIVE_MODEL = process.env.GEMINI_LIVE_FALLBACK_MODEL || 'gemini-3.8-live'
export const LIVE_MODELS = Array.from(new Set([
  DEFAULT_LIVE_MODEL,
  'gemini-3.5-live-translate-preview',
  'gemini-3.8-live'
]))

export function hasKey() {
  return !!process.env.GEMINI_API_KEY
}

export class LiveSession {
  // opts: { instruction, model, onOutput(kind,data), onCreditTick(), onClose() }
  constructor({ instruction, model, onOutput, onCreditTick }) {
    this.instruction = instruction
    this.model = model || DEFAULT_LIVE_MODEL
    this.onOutput = onOutput
    this.onCreditTick = onCreditTick
    this.live = null
    this.creditTimer = null
    this.closed = false
  }

  async start() {
    const key = process.env.GEMINI_API_KEY
    if (!key) throw new Error('Sunucuda AI anahtarı yapılandırılmamış (GEMINI_API_KEY ortam değişkeni).')
    const useVertex = process.env.USE_VERTEX === 'true'
    const ai = useVertex
      ? new GoogleGenAI({ vertexai: true, apiKey: key })
      : new GoogleGenAI({ apiKey: key, httpOptions: { apiVersion: 'v1alpha' } })

    const connectWithModel = (targetModel) => ai.live.connect({
      model: targetModel,
      config: {
        responseModalities: [Modality.AUDIO],
        systemInstruction: this.instruction,
        inputAudioTranscription: {},
        outputAudioTranscription: {}
      },
      callbacks: {
        onmessage: (msg) => this.onLiveMessage(msg),
        onerror: (e) => console.error('[live] hata:', e?.message || e),
        onclose: (e) => { if (!this.closed) console.error('[live] kapandı:', e?.reason || '') }
      }
    })

    try {
      this.live = await connectWithModel(this.model)
    } catch (err) {
      if (this.model !== FALLBACK_LIVE_MODEL) {
        console.warn(`[live] ${this.model} bağlantı hatası, ${FALLBACK_LIVE_MODEL} yedeğine geçiliyor:`, err?.message || err)
        this.model = FALLBACK_LIVE_MODEL
        this.live = await connectWithModel(this.model)
      } else {
        throw err
      }
    }

    // Kredi: dakikada 1 (sahibinden düşülür — çağıran taraf onCreditTick ile yönetir)
    this.creditTimer = setInterval(() => { this.onCreditTick?.() }, 60000)
    console.log(`[live] Sunucu tarafı çeviri oturumu başladı (${this.model})`)
  }

  onLiveMessage(msg) {
    const sc = msg.serverContent
    if (!sc) return
    if (sc.interrupted) { this.onOutput('interrupted', ''); return }
    if (sc.inputTranscription?.text) this.onOutput('src', sc.inputTranscription.text)
    if (sc.outputTranscription?.text) this.onOutput('out', sc.outputTranscription.text)
    for (const part of (sc.modelTurn?.parts || [])) {
      if (part.inlineData?.data && (part.inlineData.mimeType || '').startsWith('audio')) {
        this.onOutput('audio', part.inlineData.data)
      }
    }
    if (sc.turnComplete) this.onOutput('turn', '')
  }

  feedAudio(b64) {
    if (this.closed || !this.live) return
    try { this.live.sendRealtimeInput({ audio: { data: b64, mimeType: 'audio/pcm;rate=16000' } }) } catch {}
  }

  stop() {
    if (this.closed) return
    this.closed = true
    clearInterval(this.creditTimer)
    try { this.live?.close() } catch {}
    console.log('[live] Oturum kapatıldı')
  }
}
