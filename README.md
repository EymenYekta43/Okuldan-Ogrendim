# Sarsıntı-Net & AI Tahliye

**Deprem Anı Güvenlik, Uzak Mesafe Erken Uyarı ve Akıllı Tahliye Asistanı** — Web Platformu ve Mobil Uyumlu (PWA) Uygulama *(Sürüm 2.0)*

*Okuldan Öğrendim Yapay Zekâ Turnuvası — Proje Başvuru Raporu kapsamındadır.*

---

## İçindekiler

- [Proje Özeti](#proje-özeti)
- [Öne Çıkan Özellikler ve Modüller](#öne-çıkan-özellikler-ve-modüller)
- [Sistem Mimarisi](#sistem-mimarisi)
- [Gerekli Donanım ve Yazılım Araçları](#gerekli-donanım-ve-yazılım-araçları)
- [Proje Dizin Yapısı](#proje-dizin-yapısı)
- [Güvenlik, Mahremiyet ve Sorumlu Kullanım](#güvenlik-mahremiyet-ve-sorumlu-kullanım)
- [Sınırlar ve Riskler](#sınırlar-ve-riskler)
- [Gelecek Geliştirmeler](#gelecek-geliştirmeler)

---

## Proje Özeti

Depremlerde yaralanma ve can kayıplarının önemli bir kısmı sabitlenmemiş ağır eşyaların devrilmesinden ve panik anında güvenli çıkış rotasının bilinmemesinden kaynaklanır. **Sarsıntı-Net & AI Tahliye**; uzak/yakın sarsıntıları algılayan ve Wi-Fi üzerinden bildirim üreten bir erken uyarı donanımını, kamera ile oda risk analizi ve dinamik kaçış rotası oluşturan yapay zekâ yazılımıyla tek bir platformda birleştirir.

Sistem, belirlenen yarıçapta (örneğin 50 km) **5.0 ve üzeri** büyüklükteki depremlerin öncü dalgalarını (P dalgası) veya yerel sarsıntıları eşik filtresi (`SHAKE_THRESHOLD`) üzerinden değerlendirerek ana sarsıntı gelmeden **Buzzer**, **LED** ve mobil/web arayüz üzerinden uyarı vermeyi hedefler.

---

## Öne Çıkan Özellikler ve Modüller

Üyelik (kayıt, giriş, e-posta ile şifre sıfırlama, çıkış) sonrası ana ekrandan modüllere ve acil durum araçlarına erişilir:

| Rota / Bölüm | Modül veya İşlev | Açıklama |
| :--- | :--- | :--- |
| `#/` | **Ana Ekran (Dashboard)** | Kullanıcı adı, kayıtlı konum, en yakın deprem özeti, donanım bağlantı durumu, 4 modül butonu, acil durum butonları ve sistem testi |
| `#/analiz` | **1. Sarsıntı Analizi** | TensorFlow.js + COCO-SSD (güven skoru > 0,55) ile riskli eşya tespiti, oda adlandırma, güvenli saklanma alanı ve kaçış rotası çizimi; ivmeölçer ve Flask köprüsü üzerinden NodeMCU alarm takibi |
| `#/depremler` | **2. Son Depremler** | Kandilli canlı deprem verisi, Haversine mesafe hesabı, yarıçap (10/25/50/100 km) / büyüklük (3.0/4.0/5.0+) / zaman (24 saat / 7 gün) filtreleri, harita/liste görünümü ve önbellek desteği |
| `#/cocuk` | **3. Çocuk Simülasyonu** | *Çök – Kapan – Tutun* adımları, güvenli/güvensiz eşya ayrımı, geri sayım, puan/rozet sistemi, sesli anlatım ve yüksek kontrast desteği |
| `#/harita` | **4. Acil Toplanma Haritası** | Leaflet, OpenStreetMap ve Overpass API (`emergency=assembly_point`) ile yürüme mesafesi/rotası, topluluk doğrulaması ve çevrimdışı önbellek |
| `#/acil` | **Acil Durum Butonları** | **112 Acil Çağrı**, **Enkaz Altındayım** (en fazla 3 acil durum kişisine SMS/WhatsApp/e-posta + kayıt), **Deprem Yaşadım** bildirimi ve **Yetkili Birimlere Mesaj** (AFAD, itfaiye, polis, jandarma, ALO 153 belediye, arıza hatları); çevrimdışı kuyruk (`emergency_logs`) |
| `#/test` | **Sistem Testi (Tümünü Test Et)** | Oturum, veritabanı okuma/yazma, Kandilli API, harita/Overpass, konum/ivmeölçer/kamera izinleri, COCO-SSD yüklenmesi, NodeMCU + Flask köprüsü, acil mesaj kuru denemesi, çevrimdışı önbellek ve donanım testi (`test_results`) |

---

## Sistem Mimarisi

1. **Donanım Erken Uyarı Katmanı:** `NodeMCU (ESP8266)` ve `MPU6050` 3 eksenli ivmeölçer/jiroskop verilerini okur; `SHAKE_THRESHOLD` filtresini geçen sarsıntılarda aktif Buzzer ve Kırmızı/Yeşil LED'i tetikler ve HTTP POST ile bildirim gönderir.
2. **Köprü ve Web/PWA Katmanı:** Donanım alarmları `Flask` köprü sunucusu üzerinden arayüze aktarılır. Modüller önce ayrı HTML/JS dosyaları olarak geliştirilir, ortak kabuk ve yönlendirme ile birleştirilir ve PWA (`manifest` + `service worker`) olarak yayınlanır.
3. **Kimlik Doğrulama ve Bulut Veritabanı:** `Supabase` (PostgreSQL, Auth, Row Level Security) ile kullanıcı verileri yönetilir; tarayıcıda yalnızca herkese açık (`anon`) anahtar bulunur. Tablolar: `profiles`, `room_maps`, `quake_reports`, `emergency_logs`, `test_results`, `assembly_points`.

---

## Gerekli Donanım ve Yazılım Araçları

### Donanım
- **NodeMCU (ESP8266)** Wi-Fi mikrodenetleyicisi
- **MPU6050** ivmeölçer ve jiroskop sensörü
- **Aktif Buzzer** ve **LED'ler (Kırmızı / Yeşil)**
- **Breadboard** ve **Jumper kablolar**

### Yazılım ve Servisler
- **Gömülü ve Köprü:** Arduino IDE (C++), Python / Flask
- **Ön Yüz ve Yapay Zekâ / Harita:** HTML, CSS, JavaScript, TensorFlow.js (`COCO-SSD`), Leaflet, OpenStreetMap, Overpass API
- **Bulut, Yayın ve Sürüm Kontrolü:** Supabase (ücretsiz plan), Vercel / Netlify / GitHub Pages, VS Code, Git, GitHub

---

## Proje Dizin Yapısı

```text
├── auth.html & js/auth.js          # Kayıt, giriş, şifre sıfırlama, oturum (#/giris)
├── index.html & js/dashboard.js     # Ana ekran ve özet paneli (#/)
├── analiz.html & js/analiz.js       # Yapay zekâ oda analizi ve sarsıntı ölçümü (#/analiz)
├── depremler.html & js/depremler.js # Son depremler listesi ve haritası (#/depremler)
├── cocuk.html & js/cocuk.js         # Çocuk deprem simülasyonu (#/cocuk)
├── harita.html & js/harita.js       # Acil toplanma alanları haritası (#/harita)
├── acil.html & js/acil.js           # 112 ve acil durum / yetkili birim bildirimleri (#/acil)
├── test.html & js/test.js           # Sistem testi (#/test)
├── css/style.css                    # Ortak tasarım
├── js/ortak.js                      # Oturum, konum, deprem verisi ve ortak işlevler
├── hardware/sarsinti_net.ino        # NodeMCU donanım kodu
├── server/app.py                    # Flask köprü sunucu
└── dist/                            # Birleşik yayın sürümü
