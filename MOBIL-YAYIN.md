# Çevirist Mobil Uygulama — Derleme ve Mağaza Yayın Rehberi

Çevirist artık Capacitor ile **iOS ve Android native uygulama** olarak paketleniyor.
Mobil uygulama, web ile **aynı backend'e (https://cevirist.com) ve aynı veritabanına**
bağlanır: web'de açılan hesapla mobilden, mobilde açılan hesapla web'den giriş yapılır.

## Mimari özet

- `frontend/` — React web uygulaması + Capacitor yapılandırması (`capacitor.config.json`)
- `frontend/android/` — Android Studio projesi (appId: `com.cevirist.app`)
- `frontend/ios/` — Xcode projesi (bundle id: `com.cevirist.app`)
- Native uygulamada API ve WebSocket doğrudan `https://cevirist.com`'a gider
  (`frontend/src/api.js` → `PROD_ORIGIN`). Web'de davranış değişmedi.
- Backend CORS'u mobil origin'lere izin verir (`capacitor://localhost`, `https://localhost`).
- Google ile giriş **yalnız web'de** görünür (Google, webview içi OAuth'u engeller).
  Mobilde e-posta/şifre girişi kullanılır — hesap aynıdır. (İleride
  `@capgo/capacitor-social-login` ile native Google girişi eklenebilir.)

## Güncelleme akışı (her sürümde)

```bash
cd frontend
npm run build          # web varlıklarını derle
npx cap sync           # dist/ → android + ios projelerine kopyala
```

### Android paketi

```bash
cd frontend/android
./gradlew bundleRelease        # Play Store için imzalı AAB
# Çıktı: app/build/outputs/bundle/release/app-release.aab
./gradlew assembleDebug        # telefonda hızlı test için APK
```

İmza: `frontend/android/cevirist-upload.keystore` + `frontend/android/key.properties`
(ikisi de **git dışında**; şifre key.properties içinde). **Bu iki dosyayı yedekleyin —
kaybolursa Play'de güncelleme yayınlayamazsınız.**

### iOS paketi

```bash
cd frontend
npx cap open ios        # Xcode'da açar
```

Xcode'da: **App hedefi → Signing & Capabilities → Team** olarak Apple Developer
hesabınızı seçin, sonra **Product → Archive → Distribute App → App Store Connect**.

## Mağazalara ilk yayın — yapılacaklar (hesap sahibi olarak siz)

### Google Play (Android)

1. https://play.google.com/console — geliştirici hesabı açın (25 $, tek seferlik).
2. "Uygulama oluştur" → ad: **Çevirist**, dil: Türkçe, tür: Uygulama, ücretsiz.
3. `app-release.aab` dosyasını **Üretim → Yeni sürüm**'e yükleyin
   (Play App Signing'i kabul edin — önerilen).
4. Mağaza kaydı: kısa/uzun açıklama, en az 2 ekran görüntüsü (simülatör/telefon
   ekran görüntüsü olur), 512×512 ikon (`frontend/assets/logo.png`'den),
   1024×500 öne çıkan görsel.
5. Veri güvenliği formu: e-posta + kullanım verisi toplandığını, hesap için
   gerektiğini işaretleyin. Gizlilik politikası URL'si: `https://cevirist.com/#/gizlilik`.
6. İçerik derecelendirme anketini doldurup incelemeye gönderin (genelde 1-3 gün).

### App Store (iOS)

1. https://developer.apple.com — Apple Developer Program üyeliği (99 $/yıl).
2. Xcode'da Team seçip Archive → App Store Connect'e yükleyin (yukarıdaki adım).
3. https://appstoreconnect.apple.com → "Uygulamalarım" → yeni uygulama:
   bundle id `com.cevirist.app`, ad **Çevirist**.
4. Ekran görüntüleri (6.9" ve 6.5" iPhone), açıklama, anahtar kelimeler,
   destek URL'si (`https://cevirist.com`), gizlilik politikası URL'si.
5. App Privacy: e-posta/ad (hesap), kullanım verisi — hesapla ilişkili.
6. İnceleme notuna test hesabı e-posta/şifresi ekleyin (Apple giriş isteyecek).
7. İncelemeye gönderin (genelde 1-2 gün).

## Önemli notlar

- **Kayıt kapalı**: `allow_registration` ayarı `0` ise mağaza incelemecileri kayıt
  olamaz ve uygulama reddedilebilir. Yayın öncesi Admin → Ayarlar'dan kaydı açın
  veya inceleme notuna hazır test hesabı verin.
- **Kredi satın alma**: Uygulama içinde Stripe web ödemesi var. Apple, dijital
  içerik satışında harici ödemeye kısıtlama uygular (App Store İnceleme 3.1.1).
  İlk sürümde iOS'ta "Kredi Yükle"yi gizlemek/harici tarayıcıya yönlendirmek
  gerekebilirse `IS_NATIVE` bayrağıyla kolayca yapılır.
- Sürüm artırma: Android `frontend/android/app/build.gradle` → `versionCode`/`versionName`;
  iOS Xcode → General → Version/Build.
- İkon/splash yeniden üretme: `cd frontend && npx @capacitor/assets generate ...`
  (kaynak: `frontend/assets/logo.png`). Not: bu araç `public/manifest.json`'ı
  bozabiliyor — çalıştırdıktan sonra `git checkout frontend/public/manifest.json`.
