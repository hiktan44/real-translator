import React, { useEffect } from 'react'

const FIRMA = {
  unvan: 'STRATEJİ DANIŞMANLIK HİZMETLERİ SAN. VE TİC. A.Ş.',
  adres: 'Zafer Mah. Kumrulu Sok. No: 2/18 Bahçelievler / İstanbul',
  vd: 'Yenibosna V.D.',
  vergiNo: '7810520457',
  tel: '0212 550 00 81',
  whatsapp: '0538 961 29 44',
  eposta: 'info@cevirist.com',
  marka: 'Çevirist',
  site: 'cevirist.com'
}

const P = {
  page: { minHeight: '100vh', background: '#faf6ef', color: '#2b211a', fontFamily: "'Segoe UI',system-ui,sans-serif", padding: '0 0 60px' },
  nav: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px min(6vw,60px)', borderBottom: '1px solid #e8dfd0', position: 'sticky', top: 0, background: 'rgba(250,246,239,0.95)', backdropFilter: 'blur(10px)', zIndex: 10 },
  logo: { fontFamily: 'Georgia,serif', fontSize: '20px', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' },
  back: { background: '#c2542c', color: '#fff8f0', border: 'none', borderRadius: '8px', padding: '10px 20px', fontSize: '14px', fontWeight: 600, cursor: 'pointer' },
  wrap: { maxWidth: '820px', margin: '0 auto', padding: '40px min(6vw,40px)' },
  h1: { fontFamily: 'Georgia,serif', fontSize: '32px', fontWeight: 700, marginBottom: '8px' },
  meta: { color: '#9a8a75', fontSize: '13px', marginBottom: '32px' },
  h2: { fontFamily: 'Georgia,serif', fontSize: '20px', fontWeight: 700, margin: '28px 0 10px', color: '#3d2f24' },
  p: { fontSize: '15px', lineHeight: 1.8, color: '#4a3c30', marginBottom: '12px' },
  li: { fontSize: '15px', lineHeight: 1.8, color: '#4a3c30', marginBottom: '6px' },
  box: { background: '#fff', border: '1px solid #e8dfd0', borderRadius: '12px', padding: '18px 22px', marginBottom: '20px', fontSize: '14px', lineHeight: 1.9 }
}

function Shell({ title, updated, children }) {
  useEffect(() => { window.scrollTo(0, 0) }, [])
  return (
    <div style={P.page}>
      <nav style={P.nav}>
        <div style={P.logo} onClick={() => { window.location.hash = '#/' }}>
          <img src="/logo.svg" width="30" height="30" alt="Çevirist" /> Çevirist
        </div>
        <button style={P.back} onClick={() => { window.location.hash = '#/' }}>← Ana sayfa</button>
      </nav>
      <div style={P.wrap}>
        <h1 style={P.h1}>{title}</h1>
        <div style={P.meta}>Son güncelleme: Temmuz 2026 · {FIRMA.marka} ({FIRMA.unvan})</div>
        {children}
      </div>
    </div>
  )
}

export function Gizlilik() {
  return (
    <Shell title="Gizlilik Politikası">
      <p style={P.p}>{FIRMA.marka} olarak kişisel verilerinizin güvenliğine önem veriyoruz. Bu politika, {FIRMA.site} üzerinden sunulan hizmetlerde hangi verilerin toplandığını ve nasıl kullanıldığını açıklar.</p>

      <h2 style={P.h2}>1. Toplanan Veriler</h2>
      <p style={P.p}>Hizmetlerimizi kullanırken şu veriler işlenebilir: ad-soyad, e-posta adresi, hesap giriş bilgileri, satın alma ve kredi kullanım kayıtları. Google ile giriş yapmanız halinde Google tarafından paylaşılan ad ve e-posta bilgisi alınır.</p>

      <h2 style={P.h2}>2. Ses ve Çeviri İçeriği</h2>
      <p style={P.p}>Çeviri hizmeti gerçek zamanlı çalışır. Mikrofon veya sekme sesiniz yalnızca çeviri işlemi süresince işlenir ve çeviri sağlayıcı yapay zeka altyapısına anlık olarak iletilir. {FIRMA.marka}, ses kayıtlarınızı kalıcı olarak saklamaz.</p>

      <h2 style={P.h2}>3. Verilerin Kullanım Amacı</h2>
      <div style={P.box}>
        • Hizmetin sunulması ve hesabınızın yönetilmesi<br/>
        • Ödeme ve kredi işlemlerinin gerçekleştirilmesi<br/>
        • Yasal yükümlülüklerin yerine getirilmesi<br/>
        • Destek taleplerinize yanıt verilmesi
      </div>

      <h2 style={P.h2}>4. Üçüncü Taraflar</h2>
      <p style={P.p}>Ödeme işlemleri güvenli ödeme altyapısı (Stripe) üzerinden yürütülür; kart bilgileriniz {FIRMA.marka} tarafından görülmez veya saklanmaz. Çeviri işlemleri için yapay zeka servis sağlayıcısı altyapısı kullanılır.</p>

      <h2 style={P.h2}>5. Çerezler</h2>
      <p style={P.p}>Site, oturum yönetimi ve temel işlevler için gerekli çerezleri kullanır. Tarayıcı ayarlarınızdan çerezleri yönetebilirsiniz.</p>

      <h2 style={P.h2}>6. İletişim</h2>
      <p style={P.p}>Gizlilikle ilgili sorularınız için: {FIRMA.eposta} · Tel: {FIRMA.tel}</p>
    </Shell>
  )
}

export function KVKK() {
  return (
    <Shell title="KVKK Aydınlatma Metni">
      <p style={P.p}>6698 sayılı Kişisel Verilerin Korunması Kanunu ("KVKK") uyarınca, veri sorumlusu sıfatıyla {FIRMA.unvan} tarafından kişisel verileriniz aşağıda açıklanan kapsamda işlenmektedir.</p>

      <h2 style={P.h2}>1. Veri Sorumlusu</h2>
      <div style={P.box}>
        <b>{FIRMA.unvan}</b><br/>
        Adres: {FIRMA.adres}<br/>
        Vergi Dairesi / No: {FIRMA.vd} / {FIRMA.vergiNo}<br/>
        Telefon: {FIRMA.tel} · E-posta: {FIRMA.eposta}
      </div>

      <h2 style={P.h2}>2. İşlenen Kişisel Veriler</h2>
      <p style={P.p}>Kimlik (ad-soyad), iletişim (e-posta), müşteri işlem (kredi ve satın alma kayıtları) ve işlem güvenliği (giriş kayıtları) verileriniz işlenmektedir.</p>

      <h2 style={P.h2}>3. İşleme Amaçları</h2>
      <p style={P.p}>Verileriniz; hizmetin sunulması, sözleşmenin ifası, ödeme süreçlerinin yürütülmesi, yasal yükümlülüklerin yerine getirilmesi ve müşteri desteği amaçlarıyla işlenir.</p>

      <h2 style={P.h2}>4. Hukuki Sebep</h2>
      <p style={P.p}>Kişisel verileriniz KVKK md. 5 uyarınca sözleşmenin kurulması/ifası, hukuki yükümlülük ve meşru menfaat hukuki sebeplerine dayanılarak işlenir.</p>

      <h2 style={P.h2}>5. Haklarınız</h2>
      <p style={P.p}>KVKK md. 11 kapsamında; verilerinizin işlenip işlenmediğini öğrenme, düzeltilmesini veya silinmesini isteme, işlemeye itiraz etme haklarına sahipsiniz. Taleplerinizi {FIRMA.eposta} adresine iletebilirsiniz.</p>
    </Shell>
  )
}

export function Kullanim() {
  return (
    <Shell title="Kullanım Şartları">
      <p style={P.p}>{FIRMA.site} ("Site") ve {FIRMA.marka} hizmetlerini kullanarak aşağıdaki şartları kabul etmiş sayılırsınız.</p>

      <h2 style={P.h2}>1. Hizmet Tanımı</h2>
      <p style={P.p}>{FIRMA.marka}, yapay zeka tabanlı gerçek zamanlı sesli ve yazılı çeviri hizmeti sunar. Hizmet kredi bazlıdır; 1 kredi 1 dakika çeviri hakkına karşılık gelir.</p>

      <h2 style={P.h2}>2. Hesap ve Güvenlik</h2>
      <p style={P.p}>Hesap bilgilerinizin gizliliğinden siz sorumlusunuz. Hesabınız üzerinden yapılan işlemlerden kullanıcı sorumludur.</p>

      <h2 style={P.h2}>3. Kabul Edilebilir Kullanım</h2>
      <div style={P.box}>
        • Hizmet yalnızca yasal amaçlarla kullanılabilir.<br/>
        • Sistemin işleyişini bozacak girişimlerde bulunulamaz.<br/>
        • Hizmet, üçüncü kişilerin haklarını ihlal edecek şekilde kullanılamaz.
      </div>

      <h2 style={P.h2}>4. Krediler ve Ücretlendirme</h2>
      <p style={P.p}>Krediler satın alındığı andan itibaren hesabınıza tanımlanır. Yeni üyelere tanıtım amaçlı hediye kredi tanımlanabilir; hediye krediler devredilemez ve nakde çevrilemez.</p>

      <h2 style={P.h2}>5. Sorumluluğun Sınırlandırılması</h2>
      <p style={P.p}>Çeviriler yapay zeka ile otomatik üretilir ve %100 doğruluk garanti edilmez. Kritik durumlarda profesyonel çevirmen desteği alınması tavsiye edilir. {FIRMA.marka}, çeviri sonuçlarından doğabilecek dolaylı zararlardan sorumlu tutulamaz.</p>

      <h2 style={P.h2}>6. Değişiklikler</h2>
      <p style={P.p}>{FIRMA.marka}, bu şartları güncelleme hakkını saklı tutar. Güncel şartlar bu sayfada yayınlanır.</p>

      <h2 style={P.h2}>7. İletişim</h2>
      <p style={P.p}>{FIRMA.eposta} · Tel: {FIRMA.tel} · WhatsApp: {FIRMA.whatsapp}</p>
    </Shell>
  )
}

export function Mesafeli() {
  return (
    <Shell title="Mesafeli Satış Sözleşmesi">
      <h2 style={P.h2}>1. Taraflar ve Satıcı Bilgileri</h2>
      <div style={P.box}>
        <b>SATICI:</b> {FIRMA.unvan}<br/>
        Adres: {FIRMA.adres}<br/>
        Vergi Dairesi / No: {FIRMA.vd} / {FIRMA.vergiNo}<br/>
        Telefon: {FIRMA.tel} · E-posta: {FIRMA.eposta}
      </div>
      <p style={P.p}><b>ALICI:</b> Hizmeti satın alan üye (işlem sırasında belirttiği bilgilerle).</p>

      <h2 style={P.h2}>2. Sözleşmenin Konusu</h2>
      <p style={P.p}>İşbu sözleşme, ALICI'nın {FIRMA.site} üzerinden elektronik ortamda satın aldığı çeviri kredisi hizmetinin satışı ve teslimine ilişkin hak ve yükümlülükleri düzenler.</p>

      <h2 style={P.h2}>3. Hizmet ve Bedel</h2>
      <p style={P.p}>Satın alınan kredi paketinin adı, kredi miktarı ve ücreti ödeme ekranında belirtilir. Tüm bedeller seçilen para birimi üzerinden ve ilgili vergiler dahil gösterilir. Ödeme, güvenli ödeme altyapısı (Stripe) ile tahsil edilir.</p>

      <h2 style={P.h2}>4. Teslimat</h2>
      <p style={P.p}>Hizmet dijitaldir. Ödeme onaylandığı anda krediler ALICI'nın hesabına otomatik tanımlanır; ayrıca fiziksel teslimat yapılmaz.</p>

      <h2 style={P.h2}>5. Cayma Hakkı</h2>
      <p style={P.p}>Mesafeli Sözleşmeler Yönetmeliği md. 15 uyarınca, elektronik ortamda anında ifa edilen ve tüketiciye anında teslim edilen dijital içerik/hizmetlerde cayma hakkı bulunmamaktadır. Krediler hesaba tanımlandıktan ve kullanılmaya başlandıktan sonra iade edilmez. Hiç kullanılmamış krediler için talepler {FIRMA.eposta} üzerinden değerlendirilir.</p>

      <h2 style={P.h2}>6. Uyuşmazlık Çözümü</h2>
      <p style={P.p}>İşbu sözleşmeden doğabilecek uyuşmazlıklarda, Ticaret Bakanlığı'nca belirlenen parasal sınırlar dahilinde Tüketici Hakem Heyetleri ve Tüketici Mahkemeleri yetkilidir.</p>

      <h2 style={P.h2}>7. Yürürlük</h2>
      <p style={P.p}>ALICI, ödeme işlemini tamamlayarak işbu sözleşmenin tüm şartlarını kabul etmiş sayılır.</p>
    </Shell>
  )
}

export function Hakkimizda() {
  return (
    <Shell title="Hakkımızda">
      <p style={P.p}>{FIRMA.marka}, dil bariyerlerini ortadan kaldırmak için geliştirilmiş, yapay zeka tabanlı gerçek zamanlı bir çeviri platformudur. Amacımız; toplantılarda, videolarda, canlı yayınlarda ve yüz yüze görüşmelerde herkesin dünyayı kendi anadilinde anlamasını sağlamaktır.</p>

      <h2 style={P.h2}>Vizyonumuz</h2>
      <p style={P.p}>İnsanların dil farkı gözetmeksizin özgürce iletişim kurabildiği bir dünya. Teknolojiyi, dili herkes için erişilebilir kılmak üzere kullanıyoruz.</p>

      <h2 style={P.h2}>Teknolojimiz</h2>
      <p style={P.p}>70'ten fazla dili destekleyen platformumuz, sesli girdiyi saniyeler içinde hem yazılı hem doğal sesli çeviriye dönüştürür. Bilgisayarda sekme/ekran sesini, telefonda ise mikrofonu kullanarak her ortamda çeviri sağlar.</p>

      <h2 style={P.h2}>Kurumsal</h2>
      <div style={P.box}>
        {FIRMA.marka}, <b>ThirdHand AI</b> çatısı altında geliştirilmekte olup faturalandırma ve yasal işlemler <b>{FIRMA.unvan}</b> tarafından yürütülmektedir.<br/><br/>
        Adres: {FIRMA.adres}<br/>
        Telefon: {FIRMA.tel} · WhatsApp: {FIRMA.whatsapp}<br/>
        E-posta: {FIRMA.eposta}
      </div>
    </Shell>
  )
}

export function Iletisim() {
  return (
    <Shell title="İletişim">
      <p style={P.p}>Sorularınız, önerileriniz veya destek talepleriniz için bize aşağıdaki kanallardan ulaşabilirsiniz. Ayrıca ana sayfadaki sesli/yazılı asistanımıza da soru sorabilirsiniz.</p>

      <div style={P.box}>
        <b>{FIRMA.unvan}</b><br/><br/>
        📍 {FIRMA.adres}<br/>
        📞 Telefon: {FIRMA.tel}<br/>
        💬 WhatsApp: {FIRMA.whatsapp}<br/>
        ✉️ E-posta: {FIRMA.eposta}
      </div>

      <a href={`https://wa.me/905389612944?text=${encodeURIComponent('Merhaba, Çevirist hakkında bilgi almak istiyorum.')}`} target="_blank" rel="noreferrer"
         style={{ display: 'inline-block', background: '#25D366', color: '#fff', textDecoration: 'none', padding: '14px 28px', borderRadius: '12px', fontWeight: 700, fontSize: '15px' }}>
        💬 WhatsApp'tan Yazın
      </a>
    </Shell>
  )
}
