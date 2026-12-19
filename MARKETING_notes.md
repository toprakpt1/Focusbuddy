# FocusBuddy — Marketing Notları (Backend'siz Büyüme)

> Amaç: Ürün hazır (app-lock + achievements + çarpanlar). Şimdi kullanıcı getirme
> (dağıtım) çözülecek. Hepsi sunucu/backend gerektirmez.

---

## 2. ASO (App Store Optimization) — organik keşif

FocusBuddy'yi kimse "focus timer" aratınca bulamaz. Öncelik: keşfedilirlik.

### Title (Play Console > Store listing — app.json'a DEĞİL, orası launcher adı)
- **EN ana listing:** `FocusBuddy: Pomodoro Pet Timer` (30/30, exact match `pomodoro pet` + `timer`)
- TR custom listing: aynı title
- app.json `name` = `FocusBuddy` kalır (telefonda ikon altı kesik görünmesin)

### Short description (80 karakter sınır)
- **EN:** `Focus pet timer: pomodoro sessions that grow a study pet` (56/80 — `focus pet` + `pomodoro` + `study pet` hepsi içinde)
- **TR:** `Pomodoro pet sayaç: odaklan, sevimli dostunu büyüt` (50/80)

### Keywords (Play'de keyword alanı YOK — short + long ile gömülür)
- **Title hakkı:** pomodoro pet (D47, zayıf rakipler)
- **Short + long'da tut:** focus pet, study pet, pomodoro timer, study timer, focus timer
- Türkçe: pomodoro, odaklanma, ders çalışma, odak arkadaşı, çalışma timerı

### Long description — EN (Play Console'a aynen yapıştır, 836/4000)
```
FocusBuddy is a pomodoro pet timer: focus for 25 minutes and grow a cute study pet.

Leave the app and your pet gets sad — that's what keeps you off your phone. Every pomodoro pet session earns XP, coins and streaks, so staying focused finally feels rewarding.

WHY FOCUSBUDDY?
• Pomodoro pet sessions with custom focus & break lengths, plus stopwatch mode
• 11 collectible pets to unlock — your focus pet grows and evolves as you study
• Daily streaks, XP levels, achievement badges & a focus heatmap
• Perfect as a study timer, focus timer and pomodoro timer in one
• Offline-first, free, no forced ads, dark/light themes, 20 languages

Searching for a focus pet, study pet, pomodoro timer, focus timer or study timer? If you like cute productivity apps and gamified focus, FocusBuddy is your new study buddy. Download now and meet your first pet.
```

### Long description — TR (727/4000)
```
FocusBuddy bir pomodoro pet sayacıdır: 25 dakika odaklan, sevimli çalışma dostun büyüsün.

Uygulamadan çıkarsan dostun üzülür — bu yüzden gerçekten telefondan uzak kalırsın. Her pomodoro seansı XP, coin ve streak kazandırır.

NEDEN FOCUSBUDDY?
• Özelleştirilebilir odak & mola süreleriyle pomodoro seansları + kronometre modu
• 11 koleksiyonluk hayvan — çalıştıkça dostun büyür ve gelişir
• Günlük streak, XP seviyeleri, başarı rozetleri ve odak ısı haritası
• Ders çalışma sayacı, odaklanma sayacı ve pomodoro sayacı bir arada
• İnternetsiz çalışır, ücretsiz, zorunlu reklam yok, 20 dil, koyu/açık tema

Focus pet, study pet, pomodoro timer ya da ders çalışma uygulaması arıyorsan FocusBuddy'yi dene. İlk dostun seni bekliyor.
```

### Screenshots stratejisi (cute = güçlü yön)
- 1: Sevimli hayvan + çalışan timer (ana ekran)
- 2: Streak ısı haritası (7-30 gün vurgulu)
- 3: Achievement rozetleri
- 4: Companion koleksiyonu (hayvanlar sıralı)
- Caption her birine: "Build a daily focus habit 🐱"

### 20 dil description
- TR, EN zorunlu. Ardından: Hintçe (hi), Endonezce (id), Vietnamca (vi),
  Arapça (ar), İspanyolca (es), Portekizce (pt), Rusça (ru) — Forest'ın
  zayıf olduğu pazarlar önce.
- app.json / translate dosyalarındaki mevcut 20 dile description ekle.

---

## 3. Forest'ın ZAYIF olduğu pazarlara odaklan

Batı'da (US/UK) Forest kategoriyi kilitledi. Ama şu pazarlarda zayıf:
- 🇹🇷 Türkiye — yerel, Türkçe içerikle kolay öne çıkarsın
- 🇮🇳 Hindistan — İngilizce-ikincil, ucuz/ücretsiz ürün tercihi
- 🇮🇩 Endonezya — aynı profil
- 🇻🇳 Vietnam — öğrenci kitlesi büyük

### Kanallar
- **TikTok / Reels**: "study with me", "pomodoro session", "ders çalışma
  rutini" içerikleri. FocusBuddy ekranı görünür olsun (hayvan + timer).
- **Türkçe içerik** (kendi çevren + TR TikTok): "telefonu bırakamıyorsan
  bu app seni dostuna söyletir" angle'ı.
- **Short-form demo**: 15 sn — seans başlat → hayvan mutlu → streak artar.

---

## 4. Öğrenci Toplulukları (organik, ücretsiz)

Zorlama satış DEĞİL, değer kat.

- **Reddit**: r/GetStudying, r/pomodoro, r/studytips — "I built a cute
  offline pomodoro with a companion pet, feedback?" diye paylaş.
- **Discord**: study/accountability sunucuları — pin mesajı değil, doğal
  tavsiye.
- **Üniversite grupları** (FB/WhatsApp/Discord): final haftası öncesi
  "focus buddy" paylaşımı.
- **Product Hunt / indie hackers**: lansman günü.

### Açılış mesajı (örenek)
"FocusBuddy — ücretsiz, internetsiz Pomodoro + sevimli hayvan dost.
Telefondan çıkarsan üzülüyor, o yüzden gerçekten odaklanıyorsun.
20 dil, reklam zorunlu değil. Geri dönüşünüz benim için değerli 🙏"

---

## Öncelik sırası
1. Streak paylaşım kartı (kod, sen yapıyorsun) — k-factor açar
2. ASO title/keywords/description (TR+EN önce) — keşfedilirlik
3. TR + IN/ID TikTok içerik — organik trafik
4. Reddit/Discord topluluk paylaşımı — ilk 1000 kullanıcı

## Metrik (başarı neye bakar)
- İndirme / gün (organik): hedef 50→500→5000
- Paylaşılan streak kartı / gün (k-factor göstergesi)
- D30 retention > %25 (app-lock + achievements sayesinde)
- Rewarded reklam izleme / DAU (gelir)
