# Memory — default

> Generated: 2026-07-14 18:21:03  
> Total memories: **27**  
> Breakdown: instruction: 4, decision: 4, goal: 2, preference: 3, event: 2, learning: 1, artifact: 10, error: 1

---

## Instructions

*Standing rules, constraints, and guidelines to always follow.*

### Kullanıcı tüm haber kartlarında görünür kaynak/det...

Kullanıcı tüm haber kartlarında görünür kaynak/detay bağlantısı olmasını ve istendiğinde haber detay sayfasına gidilebilmesini istiyor.

*Confidence: 1.0 | Status: active | Created: 2026-07-12T21:25:24*

### Kullanıcı alt modların tüm widget içeriklerini değ...

Kullanıcı alt modların tüm widget içeriklerini değiştirmesini istiyor: Teknoloji için AI haberleri, teknoloji, siber, girişim ve değerli X paylaşımları; Finans için dünya finansı, Türkiye piyasaları ve ayrıntılı tablolar; Ana Merkez ve Pozitif Gündem için de ayrı, çoğaltılmış kaynak ve widget düzenleri.

*Confidence: 1.0 | Status: active | Created: 2026-07-12T20:27:37*

### Kullanıcı Türkiye Monitör arayüzünün World Monitor...

Kullanıcı Türkiye Monitör arayüzünün World Monitor kadar detaylı ve interaktif olmasını; Finans, Teknoloji ve Pozitif Gündem modlarının çalışmasını; şehir aramasının (ör. Malatya) yerel haber getirmesini; açık/koyu tema ve daha büyük, belirgin fontlar istedi.

*Confidence: 1.0 | Status: active | Created: 2026-07-12T14:12:30*

### Kullanıcı Türkiye Monitör için Dünya Basını, Dünya...

Kullanıcı Türkiye Monitör için Dünya Basını, Dünya Gündemi ve Dünya Finans Haberleri; haritanın ekranın yaklaşık yarı genişliğine düşürülmesi; kutusuz olay yazısı; GPT-5.5 kaynaklı analiz; 30 saniyelik hareketli akış; taşınabilir ve iki eksende yeniden boyutlandırılabilir widgetlar istedi.

*Confidence: 1.0 | Status: active | Created: 2026-07-12T19:52:06*

---

## Facts

*Verified information, project status, and established truths.*

*No memories of this type.*

---

## Decisions

*Architectural choices, approach selections, and their rationale.*

### Fixed Agentic OS Hermes timeout: API route src/app...

Fixed Agentic OS Hermes timeout: API route src/app/api/hermes/chat/route.ts timeout increased from 6 minutes to 15 minutes. Rebuilt Agentic OS production bundle, restarted dashboard launchd service, restarted Hermes gateway. Verified POST /api/hermes/chat returns UPDATED_OK with exitCode 0 and no stderr.

*Confidence: 1.0 | Status: active | Created: 2026-07-11T16:00:22*

### Hatnâme logosunda nesih vavı kullanılmayacak; uzun...

Hatnâme logosunda nesih vavı kullanılmayacak; uzun dikey başlangıçlı ve güçlü kavisli klasik sülüs vavı, altın kalem çizgisinin başladığı sol alt kısmın altına küçük bir detay olarak yerleştirilecek.

*Confidence: 1.0 | Status: active | Created: 2026-07-12T17:38:43 | Tags: `hatname`, `logo`, `sulus-vav`, `logo-yerlesim`*

### Installed a curated set of Hermes Agent skills glo...

Installed a curated set of Hermes Agent skills globally into Codex (~/.codex/skills), Claude Code (~/.claude/skills), and Antigravity (~/.gemini/antigravity/skills): systematic-debugging, test-driven-development (preserved existing Antigravity copy), requesting-code-review, simplify-code, plan, codebase-inspection, github-code-review, github-pr-workflow, claude-code, codex, google-workspace, and obsidian. Source: Hermes Agent repo/docs.

*Confidence: 1.0 | Status: active | Created: 2026-07-11T15:44:42*

### Created and deployed long-running-task-continuatio...

Created and deployed long-running-task-continuation skill. It enforces durable checkpoint summaries and idempotent bounded milestones. Agentic OS Hermes chat route now preloads the skill and automatically retries up to 4 fresh 15-minute segments (about 60 minutes total), passing a unique checkpoint path and continuation prompt after timeout. Production build and dashboard restart verified; short endpoint test returned CONTINUATION_OK with segmentsUsed=1.

*Confidence: 1.0 | Status: active | Created: 2026-07-11T16:07:01*

---

## Goals

*Objectives, targets, and milestones to track progress.*

### Hikmet, özgün hüsn-i hat eserleri satan hat-i-seri...

Hikmet, özgün hüsn-i hat eserleri satan hat-i-serif sitesi için Türkçeye uygun, kısa ve akılda kalıcı, alan adı müsait yeni bir marka adı arıyor; 10 aday istendi.

*Confidence: 1.0 | Status: active | Created: 2026-07-12T17:09:40 | Tags: `hat-sanati`, `marka-adi`, `domain`, `hat-i-serif`*

### Kullanıcı Türkiye odaklı, tamamen Türkçe, gerçek z...

Kullanıcı Türkiye odaklı, tamamen Türkçe, gerçek zamanlı OSINT dashboard istiyor: etkileşimli Türkiye haritası, yeni olayların 10 dakika kategori rengiyle yanıp sönmesi, 4.5+ deprem, Süper Lig ve milli takım, son dakika, Türk radyo/TV, altı haber TV yayını, web ve Mac/Windows/Linux masaüstü, yerel Ollama.

*Confidence: 1.0 | Status: active | Created: 2026-07-11T17:12:27*

---

## Commitments

*Promises, obligations, and TODOs that need follow-through.*

*No memories of this type.*

---

## Preferences

*User and entity preferences for personalization.*

### Hat sanatı markası isimlendirmesinde kullanıcı tek...

Hat sanatı markası isimlendirmesinde kullanıcı tek kelimelik marka adayları da tercih ediyor.

*Confidence: 1.0 | Status: active | Created: 2026-07-12T17:11:40 | Tags: `hat-sanati`, `marka-adi`, `tek-kelime`*

### Kullanıcı dark modda Türkiye haritasının daha net ...

Kullanıcı dark modda Türkiye haritasının daha net ve belirgin görünmesini istiyor.

*Confidence: 1.0 | Status: active | Created: 2026-07-12T20:03:12*

### Kullanıcı Türkiye Monitör sağ üst köşesinde okunab...

Kullanıcı Türkiye Monitör sağ üst köşesinde okunabilir boyutta, renkli dijital kutu içinde saat istiyor.

*Confidence: 1.0 | Status: active | Created: 2026-07-12T15:16:42*

---

## Relationships

*Entity connections, team context, and collaboration patterns.*

*No memories of this type.*

---

## Context

*Session summaries, status updates, and conversation state.*

*No memories of this type.*

---

## Events

*Important conversations, milestones, and temporal occurrences.*

### Türkiye istihbarat monitörü Netlify üretimine başa...

Türkiye istihbarat monitörü Netlify üretimine başarıyla dağıtıldı ve doğrulandı. Üretim URL: https://turkiye-istihbarat-monitoru.netlify.app. Deploy kimliği: 6a54098801724cdf9cb13693. Ana sayfa, health, intel, global, markets ve Malatya arama uçları HTTP 200 verdi.

*Confidence: 1.0 | Status: active | Created: 2026-07-12T21:40:06*

### On-prem backend migration verified: local Moorcheh...

On-prem backend migration verified: local Moorcheh server at http://localhost:8080 with Ollama nomic-embed-text and qwen2.5; cloud backend remains separate.

*Confidence: 1.0 | Status: active | Created: 2026-07-11T15:22:46*

---

## Learnings

*Knowledge acquired from experience, corrections, and insights.*

### Kullanıcı düzeltmesi: Türkiye Monitör haritası yak...

Kullanıcı düzeltmesi: Türkiye Monitör haritası yaklaşık 4:1 yatay-kompakt olmalı ve World Monitor yalnız görsel olarak değil, modüler canlı panel özellikleriyle uyarlanmalı.

*Confidence: 1.0 | Status: active | Created: 2026-07-12T15:14:37*

---

## Observations

*Patterns noticed, behavioral notes, and recurring themes.*

*No memories of this type.*

---

## Artifacts

*Tool outputs, files, reports, and external references.*

### Türkiye İstihbarat Merkezi MVP oluşturuldu: React/...

Türkiye İstihbarat Merkezi MVP oluşturuldu: React/Vite + MapLibre arayüz, Express/SSE veri servisi, Türkiye filtreli RSS, USGS 4.5+ deprem, Ollama qwen2.5 brifing uç noktası ve Tauri masaüstü yapılandırması. npm build ve cargo check başarılı.

*Confidence: 1.0 | Status: active | Created: 2026-07-11T17:12:27*

### Türkiye Monitör v0.2 geliştirildi: 81 il koordinat...

Türkiye Monitör v0.2 geliştirildi: 81 il koordinatlı Google News yerel arama API'si, çalışan Ana/Finans/Teknoloji/Pozitif modları, 1s/6s/24s/7g zaman filtreleri, kalıcı light/dark tema, büyütülmüş tipografi ve modüler World Monitor benzeri arayüz. Malatya araması 30 sonuçla, modlar ve tema Chrome'da doğrulandı; npm build başarılı; RSS kimlik çakışması SHA-1 ile düzeltildi.

*Confidence: 1.0 | Status: active | Created: 2026-07-12T14:12:31*

### Dark mod harita görünürlüğü artırıldı: raster parl...

Dark mod harita görünürlüğü artırıldı: raster parlaklık alt/üst sınırları, kontrast ve doygunluk ayarları eklendi; MapLibre canvas'a ek parlaklık/kontrast filtresi uygulandı. npm build başarılı.

*Confidence: 1.0 | Status: active | Created: 2026-07-12T20:03:12*

### Türkiye Monitör kompakt panel sürümü tamamlandı: h...

Türkiye Monitör kompakt panel sürümü tamamlandı: harita 1479x370 ölçümle tam 4.0 oranında; 6 canlı/daraltılabilir panel (Ollama AI, kritik, finans, teknoloji-siber, afet-altyapı, pozitif); çalışan katman araması; haber tıklayınca harita seçimi. Chrome testinde 6 panel, 8 katman ve 4:1 oran doğrulandı; npm build başarılı.

*Confidence: 1.0 | Status: active | Created: 2026-07-12T15:14:37*

### Modlara özel dashboard yükseltmesi tamamlandı: her...

Modlara özel dashboard yükseltmesi tamamlandı: her modda 8 tamamen farklı widget; 403 tematik haber; Teknoloji AI/siber/girişim/X; Finans TCMB+Binance canlı tablo/dünya finans/merkez bankaları/şirketler/enerji/X; Pozitif bilim/eğitim/kültür/çevre/spor. Dark map filter brightness 1.48 contrast 1.32. Browser testinde modlar, 22'şer canlı kaynak, 4 piyasa satırı ve 0 hata doğrulandı; build başarılı.

*Confidence: 1.0 | Status: active | Created: 2026-07-12T20:27:38*

### Türkiye Monitör başlığına saniyeli, renkli ve parl...

Türkiye Monitör başlığına saniyeli, renkli ve parlama efektli dijital saat kutusu eklendi; canlı/yerel bağlantı durumu ve Türkçe kısa tarih içeriyor, mobilde kompaktlaşıyor. npm build başarılı.

*Confidence: 1.0 | Status: active | Created: 2026-07-12T15:16:43*

### Türkiye istihbarat monitörü için Netlify sitesi ol...

Türkiye istihbarat monitörü için Netlify sitesi oluşturuldu ve yerel proje bağlandı: site adı turkiye-istihbarat-monitoru, üretim adresi https://turkiye-istihbarat-monitoru.netlify.app, site kimliği 4d54d17b-04b1-4772-9d5d-19dfebd4e3b4

*Confidence: 1.0 | Status: active | Created: 2026-07-12T21:37:28*

### Türkiye Monitör canlı akış ve tüm widget haber kar...

Türkiye Monitör canlı akış ve tüm widget haber kartlarına DETAY bağlantısı eklendi. Başlığa tıklama harita seçimini koruyor; DETAY gerçek kaynak URL'sini yeni sekmede noreferrer ile açıyor; kaynaksız demo öğeleri KAYNAK YOK gösteriyor. npm build başarılı.

*Confidence: 1.0 | Status: active | Created: 2026-07-12T21:25:24*

### Hatnâme için onaylanan H–elif–N, altın kalem, sülü...

Hatnâme için onaylanan H–elif–N, altın kalem, sülüs vav ve hokka logosundan light/dark şeffaf PNG marka paketi ile favicon/PWA ikonları üretildi ve hat-i-serif-site içine bağlandı. Paket: /Users/hikmettanriverdi/Downloads/stitch_digital_calligraphy_art_marketplace (3)/hat-i-serif-site/hatname-brand-kit.zip

*Confidence: 1.0 | Status: active | Created: 2026-07-12T18:51:33 | Tags: `hatname`, `logo`, `favicon`, `brand-kit`*

### Türkiye Monitör dünya ve widget yükseltmesi tamaml...

Türkiye Monitör dünya ve widget yükseltmesi tamamlandı: 3 dünya akışı x35 haber, 30 sn yenileme, ekranın %48'i genişlikte Türkiye haritası, şeffaf kutusuz harita başlığı, 9 widget, CSS resize both, sürükleme ve garantili sol/sağ taşıma kontrolleri, yerleşim kalıcılığı. GPT-5.5 yerel OpenAI uyumlu gateway üzerinden provider=openai/model=gpt-5.5 olarak doğrulandı; kaynaklı analiz şablonu eklendi. Browser testinde 0 hata, npm build başarılı.

*Confidence: 1.0 | Status: active | Created: 2026-07-12T19:52:07*

---

## Errors

*Failure records, bugs, and lessons learned from mistakes.*

### Kullanıcının sağladığı XAI anahtarı xAI API tarafı...

Kullanıcının sağladığı XAI anahtarı xAI API tarafından invalid-argument/incorrect API key olarak reddedildi. Anahtar değeri hafızaya alınmadı; uygulama X indeks yedeğine geçti.

*Confidence: 1.0 | Status: active | Created: 2026-07-12T20:27:38*

---

*End of memory export.*
