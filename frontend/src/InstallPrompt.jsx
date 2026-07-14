import React, { useState, useEffect } from 'react'
import { IS_NATIVE } from './api.js'

export default function InstallPrompt() {
  // Native uygulamada PWA kurulum çubuğu gereksiz
  if (IS_NATIVE) return null
  const [deferred, setDeferred] = useState(null)
  const [isIos, setIsIos] = useState(false)
  const [hidden, setHidden] = useState(false)

  useEffect(() => {
    // Zaten kurulu mu?
    if (window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone) return
    if (localStorage.getItem('rt_install_dismissed')) return

    const ua = window.navigator.userAgent
    const ios = /iPhone|iPad|iPod/.test(ua) && !window.MSStream
    if (ios) { setIsIos(true); return }

    const handler = (e) => {
      e.preventDefault()
      setDeferred(e)
    }
    window.addEventListener('beforeinstallprompt', handler)
    return () => window.removeEventListener('beforeinstallprompt', handler)
  }, [])

  const install = async () => {
    if (!deferred) return
    deferred.prompt()
    const { outcome } = await deferred.userChoice
    if (outcome === 'accepted') setDeferred(null)
  }

  const dismiss = () => {
    localStorage.setItem('rt_install_dismissed', '1')
    setHidden(true)
    setDeferred(null)
    setIsIos(false)
  }

  if (hidden || (!deferred && !isIos)) return null

  const W = {
    wrap: { position: 'fixed', left: '12px', right: '12px', bottom: '14px', zIndex: 5000, display: 'flex', justifyContent: 'center', pointerEvents: 'none' },
    box: { pointerEvents: 'auto', display: 'flex', alignItems: 'center', gap: '14px', background: '#2b211a', color: '#faf6ef', borderRadius: '16px', padding: '14px 18px', boxShadow: '0 12px 40px rgba(0,0,0,0.35)', maxWidth: '480px', width: '100%', border: '1px solid #4a3a2c' },
    icon: { width: '44px', height: '44px', borderRadius: '12px', background: '#c2542c', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '22px', flexShrink: 0 },
    title: { fontSize: '14px', fontWeight: 700, marginBottom: '2px' },
    desc: { fontSize: '12px', color: '#c9b8a4', lineHeight: 1.5 },
    btn: { background: '#c2542c', color: '#fff', border: 'none', borderRadius: '10px', padding: '10px 18px', fontSize: '14px', fontWeight: 700, cursor: 'pointer', flexShrink: 0 },
    close: { background: 'transparent', border: 'none', color: '#9a8a75', fontSize: '18px', cursor: 'pointer', padding: '4px', flexShrink: 0 }
  }

  return (
    <div style={W.wrap}>
      <div style={W.box}>
        <div style={W.icon}>🎙️</div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={W.title}>Uygulamayı telefonunuza kurun</div>
          <div style={W.desc}>
            {isIos
              ? <>Safari'de <b>Paylaş</b> <span style={{ fontSize: '14px' }}>⎋</span> düğmesine basın → <b>"Ana Ekrana Ekle"</b> seçin</>
              : 'Tam ekran, hızlı erişim — tek dokunuşla ana ekranınıza eklenir'}
          </div>
        </div>
        {!isIos && <button style={W.btn} onClick={install}>📲 Yükle</button>}
        <button style={W.close} onClick={dismiss} title="Kapat">✕</button>
      </div>
    </div>
  )
}
