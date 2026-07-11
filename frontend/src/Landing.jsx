import React, { useState, useEffect, useRef } from 'react'
import { api } from './api.js'

const CSS = `
.kp-page { min-height: 100vh; background: #faf6ef; color: #2b211a; font-family: 'Segoe UI', system-ui, sans-serif; overflow-x: hidden; }
.kp-serif { font-family: Georgia, 'Times New Roman', serif; }
.kp-nav { display: flex; justify-content: space-between; align-items: center; padding: 16px min(6vw, 60px); position: sticky; top: 0; z-index: 100; background: rgba(250, 246, 239, 0.92); backdrop-filter: blur(10px); border-bottom: 1px solid #e8dfd0; }
.kp-logo { font-family: Georgia, serif; font-size: 20px; font-weight: 700; cursor: pointer; }
.kp-acc { color: #c2542c; }
.kp-btn { padding: 12px 26px; border-radius: 8px; border: none; background: #c2542c; color: #fff8f0; font-size: 14px; font-weight: 700; cursor: pointer; transition: all .25s ease; }
.kp-btn:hover { background: #a8431f; transform: translateY(-2px); box-shadow: 0 6px 20px rgba(194, 84, 44, 0.3); }
.kp-dark { background: #2b211a; }
.kp-dark:hover { background: #443528; box-shadow: 0 6px 20px rgba(43, 33, 26, 0.3); }
.kp-ghost { padding: 12px 24px; border-radius: 8px; border: 1px solid #c9bda9; background: transparent; color: #5a4c3c; font-size: 14px; font-weight: 600; cursor: pointer; transition: all .25s ease; }
.kp-ghost:hover { border-color: #c2542c; color: #c2542c; }
.kp-hero { text-align: center; padding: 90px 20px 40px; }
.kp-badge { display: inline-flex; align-items: center; gap: 8px; padding: 7px 18px; border-radius: 50px; border: 1px solid #e3c9ba; background: #f7e9e1; color: #a8431f; font-size: 13px; font-weight: 600; margin-bottom: 26px; }
.kp-dot { width: 8px; height: 8px; border-radius: 50%; background: #c2542c; animation: kpPulse 1.6s infinite; }
@keyframes kpPulse { 0%, 100% { opacity: 1; } 50% { opacity: .4; } }
.kp-h1 { font-family: Georgia, serif; font-size: clamp(36px, 6.2vw, 64px); font-weight: 700; line-height: 1.14; margin: 0 0 22px; letter-spacing: -1px; }
.kp-h1 em { color: #c2542c; font-style: italic; }
.kp-lead { font-size: clamp(16px, 2.2vw, 19px); color: #7a6a58; max-width: 620px; margin: 0 auto 34px; line-height: 1.75; }
.kp-reveal { opacity: 0; transform: translateY(30px); transition: opacity .7s ease, transform .7s ease; }
.kp-reveal.kp-in { opacity: 1; transform: none; }
`

const CSS2 = `
.kp-demo { max-width: 880px; margin: 44px auto 0; display: grid; grid-template-columns: 1.15fr 1fr; gap: 0; border: 1px solid #e0d5c2; border-radius: 20px; overflow: hidden; background: #fff; box-shadow: 0 18px 50px rgba(90, 70, 50, 0.1); text-align: left; }
@media (max-width: 760px) { .kp-demo { grid-template-columns: 1fr; } }
.kp-video { background: #16110d; position: relative; min-height: 300px; display: flex; flex-direction: column; }
.kp-vtop { display: flex; align-items: center; gap: 8px; padding: 12px 16px; }
.kp-vtop span { font-size: 12px; color: #b8a894; }
.kp-yt { background: #e63b2e; color: #fff; font-size: 10px; font-weight: 800; padding: 3px 8px; border-radius: 4px; letter-spacing: 0.5px; }
.kp-screen { flex: 1; display: flex; align-items: center; justify-content: center; position: relative; }
.kp-speaker { width: 92px; height: 92px; border-radius: 50%; background: #3d2f24; border: 3px solid #c2542c; display: flex; align-items: center; justify-content: center; font-size: 44px; position: relative; }
.kp-talk { position: absolute; inset: -12px; border-radius: 50%; border: 2px solid rgba(194, 84, 44, 0.5); animation: kpTalk 1.4s ease-out infinite; }
@keyframes kpTalk { 0% { transform: scale(0.9); opacity: 1; } 100% { transform: scale(1.35); opacity: 0; } }
.kp-cap { margin: 0 14px 12px; background: rgba(0,0,0,0.72); border-radius: 8px; padding: 10px 14px; font-size: 13px; color: #f5ede0; min-height: 58px; line-height: 1.55; }
.kp-cap b { color: #ffb59a; font-weight: 600; }
.kp-vbar { display: flex; align-items: center; gap: 10px; padding: 10px 16px; background: #0f0b08; }
.kp-play { width: 30px; height: 30px; border-radius: 50%; background: #c2542c; color: #fff; display: flex; align-items: center; justify-content: center; font-size: 12px; }
.kp-prog { flex: 1; height: 4px; background: #3d2f24; border-radius: 2px; overflow: hidden; }
.kp-prog div { height: 100%; width: 38%; background: #c2542c; animation: kpProg 24s linear infinite; }
@keyframes kpProg { 0% { width: 5%; } 100% { width: 95%; } }
.kp-out { padding: 22px 24px; display: flex; flex-direction: column; background: #fffdf9; }
.kp-otag { font-size: 11px; font-weight: 700; letter-spacing: 1.5px; color: #c2542c; margin-bottom: 12px; display: flex; align-items: center; gap: 8px; }
.kp-otext { font-family: Georgia, serif; font-size: 16px; line-height: 1.8; color: #3d2f24; flex: 1; min-height: 170px; }
.kp-cursor { display: inline-block; width: 8px; height: 17px; background: #c2542c; vertical-align: -3px; margin-left: 2px; animation: kpBlink 0.9s steps(1) infinite; }
@keyframes kpBlink { 50% { opacity: 0; } }
.kp-voice { display: flex; align-items: center; gap: 6px; margin-top: 14px; padding-top: 12px; border-top: 1px solid #eee4d4; font-size: 12px; color: #7a6a58; }
.kp-vwave { display: flex; gap: 3px; align-items: center; height: 18px; }
.kp-vwave i { width: 3px; border-radius: 2px; background: #c2542c; animation: kpWave 1s ease-in-out infinite; }
@keyframes kpWave { 0%, 100% { height: 22%; } 50% { height: 100%; } }
`

const CSS3 = `
.kp-stats { display: flex; gap: min(5vw, 70px); justify-content: center; flex-wrap: wrap; padding: 50px 20px 26px; }
.kp-snum { font-family: Georgia, serif; font-size: 32px; font-weight: 700; color: #c2542c; }
.kp-slbl { font-size: 13px; color: #9a8a75; margin-top: 4px; }
.kp-section { padding: 72px min(6vw, 60px); max-width: 1150px; margin: 0 auto; }
.kp-h2 { font-family: Georgia, serif; font-size: clamp(27px, 4vw, 40px); font-weight: 700; text-align: center; margin: 0 0 12px; }
.kp-sub { text-align: center; color: #7a6a58; font-size: 16px; margin-bottom: 48px; }
.kp-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 20px; }
.kp-card { background: #fff; border: 1px solid #e8dfd0; border-radius: 16px; padding: 30px 26px; transition: all .3s ease; }
.kp-card:hover { transform: translateY(-6px); border-color: #d9a08a; box-shadow: 0 16px 40px rgba(160, 110, 70, 0.14); }
.kp-ficon { width: 52px; height: 52px; border-radius: 14px; background: #f7e9e1; display: flex; align-items: center; justify-content: center; font-size: 25px; margin-bottom: 16px; }
.kp-ftitle { font-size: 18px; font-weight: 700; margin-bottom: 8px; color: #2b211a; }
.kp-fdesc { font-size: 14px; color: #7a6a58; line-height: 1.7; }
.kp-snumbox { width: 42px; height: 42px; border-radius: 12px; background: #2b211a; color: #faf6ef; display: flex; align-items: center; justify-content: center; font-family: Georgia, serif; font-weight: 700; font-size: 19px; margin-bottom: 16px; }
.kp-price { position: relative; text-align: center; background: #fff; border: 1px solid #e8dfd0; border-radius: 20px; padding: 34px 28px; transition: all .3s ease; }
.kp-price:hover { transform: translateY(-6px); box-shadow: 0 18px 46px rgba(160, 110, 70, 0.16); }
.kp-price.kp-hot { border: 2px solid #c2542c; background: #fff9f5; }
.kp-hotbadge { position: absolute; top: -14px; left: 50%; transform: translateX(-50%); background: #c2542c; color: #fff8f0; padding: 5px 20px; border-radius: 50px; font-size: 12px; font-weight: 800; white-space: nowrap; }
.kp-pname { font-size: 15px; font-weight: 700; color: #c2542c; margin-bottom: 12px; text-transform: uppercase; letter-spacing: 1px; }
.kp-pprice { font-family: Georgia, serif; font-size: 48px; font-weight: 700; color: #2b211a; }
.kp-pcur { font-size: 18px; color: #7a6a58; }
.kp-pcred { color: #7a6a58; font-size: 14px; margin: 10px 0 22px; }
.kp-feats { text-align: left; font-size: 14px; color: #5a4c3c; line-height: 2.2; list-style: none; padding: 0; margin: 0 0 26px; }
.kp-cta { text-align: center; background: #2b211a; border-radius: 26px; padding: 62px 30px; margin: 0 min(6vw, 60px) 80px; color: #faf6ef; }
.kp-cta .kp-h2 { color: #faf6ef; }
.kp-cta .kp-sub { color: #b8a894; }
.kp-footer { border-top: 1px solid #e8dfd0; padding: 30px; text-align: center; color: #9a8a75; font-size: 13px; }
.kp-foot-wrap { background: #2b211a; color: #d9cbb8; padding: 50px min(6vw,60px) 0; }
.kp-foot-grid { max-width: 1100px; margin: 0 auto; display: grid; grid-template-columns: 2fr 1fr 1fr 1.3fr; gap: 34px; }
@media (max-width: 760px) { .kp-foot-grid { grid-template-columns: 1fr 1fr; gap: 26px; } }
.kp-foot-brand { font-family: Georgia, serif; font-size: 22px; font-weight: 700; color: #fff8f0; display: flex; align-items: center; gap: 8px; margin-bottom: 10px; }
.kp-foot-slogan { font-size: 13px; color: #b8a894; line-height: 1.7; max-width: 260px; }
.kp-foot-h { font-size: 13px; font-weight: 700; color: #e8987a; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 14px; }
.kp-foot-link { display: block; color: #d9cbb8; text-decoration: none; font-size: 14px; margin-bottom: 10px; cursor: pointer; transition: color .2s; background: none; border: none; padding: 0; text-align: left; font-family: inherit; }
.kp-foot-link:hover { color: #fff8f0; }
.kp-foot-bottom { max-width: 1100px; margin: 40px auto 0; border-top: 1px solid #4a3a2c; padding: 20px 0 28px; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 14px; font-size: 13px; color: #b8a894; }
.kp-foot-made a { color: #e8987a; text-decoration: none; font-weight: 700; }
.kp-foot-made a:hover { text-decoration: underline; }
.kp-big { padding: 17px 40px; font-size: 17px; }
`

const FEATURES = [
  ['🖥️', 'Ekran ve sekme çevirisi', 'YouTube, canlı yayın, online toplantı... Herhangi bir sekmenin sesini paylaşın, anında çevrilsin.'],
  ['🎤', 'Mikrofon çevirisi', 'Konuşun, sözleriniz saniyeler içinde hedef dilde yazılı ve sesli olarak aksın.'],
  ['🗣️', 'Doğal yapay zeka sesi', 'Robotik ses yok. Çeviri, insan gibi doğal bir tonlamayla seslendirilir.'],
  ['🌍', '70+ dil, otomatik algılama', 'Türkçe, İngilizce, Almanca, Arapça, Çince, Japonca ve daha fazlası.'],
  ['⚡', 'Gerçek zamanlı akış', 'Kelimeler konuşulurken çeviri eş zamanlı ekranınıza ve kulağınıza gelir.'],
  ['🎚️', 'Tam ses kontrolü', 'Kaynak sesi kısın, çeviri sesini yükseltin — dengeyi siz kurun.']
]

const STEPS = [
  ['Ücretsiz kayıt olun', 'E-postanızla 30 saniyede hesap açın, hediye kredileriniz hazır.'],
  ['Kaynağı seçin', 'Ekran/sekme sesi veya mikrofon — dilleri belirleyin, tek tuşla başlatın.'],
  ['Anlık çeviriyi yaşayın', 'Yazılı transkript ve doğal sesli çeviri aynı anda akmaya başlasın.']
]

const DEMO = [
  {
    en: "Welcome back to the channel everyone. Today we're going to talk about how artificial intelligence is completely changing the way we do business, and I'll show you three real examples you can start using today.",
    tr: 'Kanala tekrar hoş geldiniz arkadaşlar. Bugün yapay zekanın iş yapış şeklimizi nasıl tamamen değiştirdiğinden bahsedeceğiz ve bugün kullanmaya başlayabileceğiniz üç gerçek örnek göstereceğim.'
  },
  {
    en: "The most surprising part is that you don't need any technical background. If you can use a web browser, you can build these systems yourself in just a few hours.",
    tr: 'En şaşırtıcı kısım ise hiçbir teknik altyapıya ihtiyacınız olmaması. Bir web tarayıcısı kullanabiliyorsanız, bu sistemleri birkaç saat içinde kendiniz kurabilirsiniz.'
  }
]

function VideoDemo() {
  const [i, setI] = useState(0)
  const [en, setEn] = useState('')
  const [tr, setTr] = useState('')

  useEffect(() => {
    let alive = true
    const run = async () => {
      const d = DEMO[i]
      setEn(''); setTr('')
      // İngilizce altyazı önden gider, Türkçe çeviri ~1sn geriden takip eder (gerçekçi)
      const enP = (async () => {
        for (let k = 0; k <= d.en.length; k++) {
          if (!alive) return
          setEn(d.en.slice(0, k))
          await new Promise(r => setTimeout(r, 26))
        }
      })()
      await new Promise(r => setTimeout(r, 900))
      for (let k = 0; k <= d.tr.length; k++) {
        if (!alive) return
        setTr(d.tr.slice(0, k))
        await new Promise(r => setTimeout(r, 26))
      }
      await enP
      await new Promise(r => setTimeout(r, 2600))
      if (alive) setI(p => (p + 1) % DEMO.length)
    }
    run()
    return () => { alive = false }
  }, [i])

  return (
    <div className="kp-demo">
      <div className="kp-video">
        <div className="kp-vtop">
          <span className="kp-yt">▶ VİDEO</span>
          <span>AI Websites Are The Current Online Gold Rush</span>
        </div>
        <div className="kp-screen">
          <div className="kp-speaker">
            <div className="kp-talk"></div>
            🧑‍💼
          </div>
        </div>
        <div className="kp-cap"><b>🇬🇧 Konuşmacı:</b> {en}</div>
        <div className="kp-vbar">
          <div className="kp-play">▶</div>
          <div className="kp-prog"><div></div></div>
          <span style={{ fontSize: '11px', color: '#8a7a66' }}>CANLI</span>
        </div>
      </div>
      <div className="kp-out">
        <div className="kp-otag"><span className="kp-dot"></span>ANLIK TÜRKÇE ÇEVİRİ</div>
        <div className="kp-otext">{tr}<span className="kp-cursor"></span></div>
        <div className="kp-voice">
          <div className="kp-vwave">
            {[0, 1, 2, 3, 4, 5].map(k => <i key={k} style={{ animationDelay: k * 0.12 + 's' }}></i>)}
          </div>
          🔊 Türkçe sesli çeviri aynı anda okunuyor
        </div>
      </div>
    </div>
  )
}

function Reveal({ children }) {
  const ref = useRef(null)
  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { e.target.classList.add('kp-in'); obs.disconnect() }
    }, { threshold: 0.12 })
    if (ref.current) obs.observe(ref.current)
    return () => obs.disconnect()
  }, [])
  return <div ref={ref} className="kp-reveal">{children}</div>
}

export default function Landing() {
  const [plans, setPlans] = useState([])
  const [currency, setCurrency] = useState('usd')
  const [yearly, setYearly] = useState(false)

  useEffect(() => {
    api('/api/plans').then(r => { setPlans(r.plans); setCurrency(r.currency) }).catch(() => {})
  }, [])

  const cur = currency === 'try' ? '₺' : currency === 'usd' ? '$' : '€'
  const go = (h) => { window.location.hash = h }

  return (
    <div className="kp-page">
      <style>{CSS + CSS2 + CSS3}</style>

      <nav className="kp-nav">
        <div className="kp-logo" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><img src="/logo.svg" width="32" height="32" alt="Çevirist" /> Çevir<span className="kp-acc">ist</span></div>
        <div style={{ display: 'flex', gap: '12px' }}>
          <button className="kp-ghost" onClick={() => go('#/login')}>Giriş yap</button>
          <button className="kp-btn" onClick={() => go('#/login')}>Ücretsiz başla</button>
        </div>
      </nav>

      <header className="kp-hero">
        <div className="kp-badge"><span className="kp-dot"></span>Anlık yapay zeka çevirmeniniz</div>
        <h1 className="kp-h1">Her dili, konuşulduğu anda<br /><em>anlayın.</em></h1>
        <p className="kp-lead">
          Videolar, toplantılar, canlı yayınlar veya kendi konuşmanız — hepsi anadilinizde,
          yazılı ve doğal sesli olarak, konuşulduğu anda.
        </p>
        <div style={{ display: 'flex', gap: '14px', justifyContent: 'center', flexWrap: 'wrap' }}>
          <button className="kp-btn kp-dark kp-big" onClick={() => go('#/login')}>Hemen deneyin →</button>
          <button className="kp-ghost kp-big" onClick={() => document.getElementById('ozellik')?.scrollIntoView({ behavior: 'smooth' })}>Nasıl çalışır?</button>
        </div>
        <div style={{ marginTop: '16px', fontSize: '14px', color: '#c2542c', fontWeight: 700 }}>🎁 Kaydolan herkese 15 dakika hediye çeviri!</div>
        <VideoDemo />
      </header>

      <div className="kp-stats">
        {[['70+', 'Desteklenen dil'], ['<1sn', 'Çeviri gecikmesi'], ['%100', 'Doğal AI sesi'], ['7/24', 'Kullanıma hazır']].map(([n, l], i) => (
          <div key={i} style={{ textAlign: 'center' }}>
            <div className="kp-snum">{n}</div>
            <div className="kp-slbl">{l}</div>
          </div>
        ))}
      </div>

      <section className="kp-section" id="ozellik">
        <Reveal>
          <h2 className="kp-h2">Neler <span className="kp-acc">yapabilirsiniz?</span></h2>
          <p className="kp-sub">Tek bir araçla tüm çeviri ihtiyaçlarınız</p>
        </Reveal>
        <div className="kp-grid">
          {FEATURES.map(([icon, title, desc], i) => (
            <Reveal key={i}>
              <div className="kp-card">
                <div className="kp-ficon">{icon}</div>
                <div className="kp-ftitle">{title}</div>
                <div className="kp-fdesc">{desc}</div>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="kp-section">
        <Reveal>
          <h2 className="kp-h2">3 adımda <span className="kp-acc">başlayın</span></h2>
          <p className="kp-sub">Kurulum yok, indirme yok — tarayıcınız yeterli</p>
        </Reveal>
        <div className="kp-grid">
          {STEPS.map(([t, d], i) => (
            <Reveal key={i}>
              <div className="kp-card">
                <div className="kp-snumbox">{i + 1}</div>
                <div className="kp-ftitle">{t}</div>
                <div className="kp-fdesc">{d}</div>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="kp-section" id="fiyat">
        <Reveal>
          <h2 className="kp-h2">Basit ve şeffaf <span className="kp-acc">fiyatlandırma</span></h2>
          <p className="kp-sub" style={{ marginBottom: '20px' }}>1 kredi = 1 dakika çeviri • Kayıt olan herkese hediye kredi</p>
        </Reveal>
        <div style={{ display: 'flex', justifyContent: 'center', gap: '0', marginBottom: '42px' }}>
          <button className={yearly ? 'kp-ghost' : 'kp-btn kp-dark'} style={{ borderRadius: '8px 0 0 8px' }} onClick={() => setYearly(false)}>Aylık</button>
          <button className={yearly ? 'kp-btn kp-dark' : 'kp-ghost'} style={{ borderRadius: '0 8px 8px 0' }} onClick={() => setYearly(true)}>Yıllık <span style={{ color: '#e8987a', fontWeight: 800 }}>−%20</span></button>
        </div>
        <div className="kp-grid" style={{ maxWidth: '1100px', margin: '0 auto' }}>
          {plans.map((p) => {
            const hot = p.credits === 500
            const mPrice = yearly ? p.price * 0.8 : p.price
            return (
              <Reveal key={p.id}>
                <div className={'kp-price' + (hot ? ' kp-hot' : '')}>
                  {hot && <div className="kp-hotbadge">⭐ EN POPÜLER</div>}
                  <div className="kp-pname">{p.name}</div>
                  <div><span className="kp-pprice">{cur}{Number.isInteger(mPrice) ? mPrice : mPrice.toFixed(2)}</span><span className="kp-pcur"> /ay</span></div>
                  <div className="kp-pcred">
                    {p.credits} kredi/ay • ~{Math.round(p.credits / 6) / 10} saat
                    {yearly && <div style={{ color: '#c2542c', fontWeight: 700, marginTop: '4px' }}>Yıllık {cur}{(p.price * 12 * 0.8).toFixed(2)} • {(p.credits * 12).toLocaleString('tr-TR')} kredi</div>}
                  </div>
                  <ul className="kp-feats">
                    <li>✓ Tüm diller dahil</li>
                    <li>✓ Ekran + mikrofon modu</li>
                    <li>✓ Doğal AI sesli çeviri</li>
                    <li>✓ Süre kısıtı yok</li>
                  </ul>
                  <button className="kp-btn" style={{ width: '100%', padding: '13px' }} onClick={() => go('#/login')}>Hemen başla</button>
                </div>
              </Reveal>
            )
          })}
        </div>
      </section>

      <Reveal>
        <section className="kp-section" style={{ paddingTop: '20px' }}>
          <h2 className="kp-h2">Nerede <span className="kp-acc">nasıl çalışır?</span></h2>
          <p className="kp-sub">Her cihaz için en uygun mod</p>
          <div className="kp-grid" style={{ maxWidth: '820px', margin: '0 auto', gridTemplateColumns: 'repeat(auto-fit,minmax(300px,1fr))' }}>
            <div className="kp-card">
              <div className="kp-ficon">💻</div>
              <div className="kp-ftitle">Bilgisayarda — tam kullanım</div>
              <div className="kp-fdesc">Ekran veya sekme sesini paylaşın: YouTube videoları, online toplantılar, canlı yayınlar anında çevrilsin. Mikrofon modu da ayrıca kullanılabilir. Tüm özellikler açık.</div>
            </div>
            <div className="kp-card">
              <div className="kp-ficon">📱</div>
              <div className="kp-ftitle">Telefonda — direkt çeviri</div>
              <div className="kp-fdesc">Telefonlarda mikrofon modu çalışır: karşınızdaki kişiyi, çalan videoyu ya da toplantıyı telefonunuza dinletin, anında Türkçe'ye çevrilsin. Yüz yüze görüşme ve seyahat için birebir.</div>
            </div>
          </div>
        </section>
      </Reveal>

      <Reveal>
        <section className="kp-section" style={{ paddingTop: '10px' }}>
          <div style={{ maxWidth: '820px', margin: '0 auto', background: '#fff', border: '1px solid #e8dfd0', borderRadius: '20px', padding: '38px 32px', textAlign: 'center' }}>
            <h2 className="kp-h2" style={{ fontSize: 'clamp(24px,3.5vw,34px)' }}>Merak ettiğiniz bir şey mi var?</h2>
            <p className="kp-sub" style={{ marginBottom: '28px' }}>
              Sorularınızı ana sayfadaki <b>sesli ve yazılı asistanımıza</b> sorabilir, ya da bir sorun yaşarsanız doğrudan <b>WhatsApp'tan</b> bize yazabilirsiniz. Buradayız!
            </p>
            <div style={{ display: 'flex', gap: '14px', justifyContent: 'center', flexWrap: 'wrap' }}>
              <a href={`https://wa.me/905389612944?text=${encodeURIComponent('Merhaba, Çevirist hakkında bilgi almak istiyorum.')}`} target="_blank" rel="noreferrer"
                 style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', background: '#25D366', color: '#fff', textDecoration: 'none', padding: '14px 26px', borderRadius: '12px', fontWeight: 700, fontSize: '15px' }}>
                💬 WhatsApp'tan Yazın
              </a>
              <button className="kp-ghost kp-big" onClick={() => go('#/iletisim')}>Tüm iletişim kanalları</button>
            </div>
          </div>
        </section>
      </Reveal>

      <Reveal>
        <div className="kp-cta">
          <h2 className="kp-h2" style={{ marginBottom: '14px' }}>Dil bariyerini <em style={{ color: '#e8987a' }}>bugün aşın</em></h2>
          <p className="kp-sub" style={{ marginBottom: '32px' }}>Kredi kartı gerekmez. Kayıt olun, hediye kredilerinizle hemen deneyin.</p>
          <button className="kp-btn kp-big" onClick={() => go('#/login')}>Ücretsiz hesap oluştur</button>
        </div>
      </Reveal>

      <div className="kp-foot-wrap">
        <div className="kp-foot-grid">
          <div>
            <div className="kp-foot-brand"><img src="/logo.svg" width="30" height="30" alt="Çevirist" /> Çevirist</div>
            <div className="kp-foot-slogan">Anlık yapay zeka çevirmeniniz. 70+ dilde sesli ve yazılı çeviri, tarayıcınızda.</div>
          </div>
          <div>
            <div className="kp-foot-h">Ürün</div>
            <button className="kp-foot-link" onClick={() => document.getElementById('ozellik')?.scrollIntoView({ behavior: 'smooth' })}>Özellikler</button>
            <button className="kp-foot-link" onClick={() => document.getElementById('fiyat')?.scrollIntoView({ behavior: 'smooth' })}>Fiyatlandırma</button>
            <button className="kp-foot-link" onClick={() => go('#/login')}>Ücretsiz Dene</button>
          </div>
          <div>
            <div className="kp-foot-h">Kurumsal</div>
            <button className="kp-foot-link" onClick={() => go('#/hakkimizda')}>Hakkımızda</button>
            <button className="kp-foot-link" onClick={() => go('#/iletisim')}>İletişim</button>
          </div>
          <div>
            <div className="kp-foot-h">Yasal</div>
            <button className="kp-foot-link" onClick={() => go('#/gizlilik')}>Gizlilik Politikası</button>
            <button className="kp-foot-link" onClick={() => go('#/kvkk')}>KVKK Aydınlatma Metni</button>
            <button className="kp-foot-link" onClick={() => go('#/kullanim')}>Kullanım Şartları</button>
            <button className="kp-foot-link" onClick={() => go('#/mesafeli')}>Mesafeli Satış Sözleşmesi</button>
          </div>
        </div>
        <div className="kp-foot-bottom">
          <div>© 2026 Çevirist · Strateji Danışmanlık Hiz. San. ve Tic. A.Ş.</div>
          <div className="kp-foot-made">Türkiye'de ❤️ ile üretilmiştir · <a href="https://thirdhand.com.tr" target="_blank" rel="noreferrer">THIRDHAND AI</a></div>
        </div>
      </div>
    </div>
  )
}
