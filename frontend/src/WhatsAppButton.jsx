import React from 'react'

export default function WhatsAppButton() {
  const mesaj = encodeURIComponent('Merhaba, Çevirist hakkında bilgi almak istiyorum.')
  const link = `https://wa.me/905389612944?text=${mesaj}`

  return (
    <a href={link} target="_blank" rel="noreferrer" title="WhatsApp'tan yazın"
       style={{
         position: 'fixed', left: '18px', bottom: '92px', zIndex: 6000,
         width: '54px', height: '54px', borderRadius: '50%',
         background: '#25D366', display: 'flex', alignItems: 'center', justifyContent: 'center',
         boxShadow: '0 6px 20px rgba(37,211,102,0.45)', textDecoration: 'none',
         transition: 'transform .2s ease'
       }}
       onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.1)'}
       onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}>
      <svg width="32" height="32" viewBox="0 0 32 32" fill="#fff">
        <path d="M16 3C9.4 3 4 8.4 4 15c0 2.1.6 4.1 1.6 5.9L4 29l8.3-1.6c1.7.9 3.7 1.4 5.7 1.4 6.6 0 12-5.4 12-12S22.6 3 16 3zm0 21.8c-1.8 0-3.5-.5-5-1.4l-.4-.2-3.7.7.7-3.6-.2-.4c-1-1.6-1.5-3.4-1.5-5.3C5.2 9.9 10 5.2 16 5.2S26.8 9.9 26.8 15 22 24.8 16 24.8zm5.9-7.7c-.3-.2-1.9-.9-2.2-1s-.5-.2-.7.2c-.2.3-.8 1-1 1.2s-.4.2-.7 0c-.3-.2-1.4-.5-2.6-1.6-1-.9-1.6-1.9-1.8-2.3-.2-.3 0-.5.1-.7l.5-.6c.2-.2.2-.3.3-.5s0-.4 0-.6c-.1-.2-.7-1.7-1-2.3-.3-.6-.5-.5-.7-.5h-.6c-.2 0-.6.1-.9.4-.3.3-1.2 1.1-1.2 2.7s1.2 3.1 1.3 3.4c.2.2 2.3 3.6 5.6 5 .8.3 1.4.5 1.9.7.8.3 1.5.2 2.1.1.6-.1 1.9-.8 2.2-1.5.3-.8.3-1.4.2-1.5-.1-.2-.3-.3-.6-.4z"/>
      </svg>
    </a>
  )
}
