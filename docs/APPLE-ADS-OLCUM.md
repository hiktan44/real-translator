# Apple Ads Satın Alma Ölçümü

Amaç: Apple Ads'teki her anahtar kelime için **harcama / ödeyen kullanıcı** raporu.

## Nasıl çalışır
1. iOS uygulaması açılıp kullanıcı giriş yaptığında `AppleAds` yerel eklentisi (AppDelegate.swift) Apple'dan atıf token'ı alır. ATT izin penceresi gerekmez.
2. `frontend/src/appleAds.js` token'ı `POST /api/attribution/apple-ads` ile backend'e gönderir (kullanıcı başına bir kez).
3. `backend/appleAds.js` token'ı Apple AdServices API'sine sorar; kampanya, reklam grubu ve **anahtar kelime ID'si** `data.json` içinde `appleAds.attributions[userId]` altına yazılır.
4. Ödemeler zaten `payments` içinde kullanıcı ID'siyle tutuluyor; rapor ikisini birleştirir.
5. Harcama Apple Ads panelinden CSV olarak yüklenir.

## Kurulum
- **Backend:** ek paket gerekmez, deploy yeterli.
- **iOS:** `cd frontend && npm run build && npx cap sync ios`, sonra Xcode'da Archive. Yeni dosya eklenmediği için Xcode projesinde değişiklik gerekmez. `AdServices` otomatik bağlanır.
- Android ve web etkilenmez.

## Harcama CSV'si yükleme (haftada bir)
Apple Ads > kampanya > All Keywords > Keywords > **Edit Columns** ile `Keyword ID`, `Campaign ID`, `Ad Group ID` sütunlarını açın, tarih aralığını seçip **Daily** olarak Download Data yapın.

```bash
curl -X POST https://cevirist.com/api/admin/apple-ads/spend \
  -H "Authorization: Bearer <ADMIN_JWT>" -H "Content-Type: text/csv" \
  --data-binary @apple-ads-keywords.csv
```

## Rapor
```bash
curl -H "Authorization: Bearer <ADMIN_JWT>" https://cevirist.com/api/admin/apple-ads/report
```
Her satır: `keyword`, `spend` (USD), `attributedUsers`, `payingUsers`, `revenue` (ödeme para birimi, ör. TRY), `costPerPayingUser` (USD).

## Notlar
- Ölçüm bu sürüm yayınlandıktan sonra gelen kurulumlar için başlar; eski kurulumlar geriye dönük eşlenemez.
- Apple token'ı 24 saat geçerlidir; gönderim başarısız olursa bir sonraki açılışta tekrar denenir.
