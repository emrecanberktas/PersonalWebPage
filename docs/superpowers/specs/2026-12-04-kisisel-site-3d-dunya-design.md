# Kişisel web sitesi: içinde yürünen 3D orta çağ dünyası (tasarım)

Tarih: 2026-12-04 · Durum: kullanıcı onayı bekliyor

## 1. Niyet ve neden

Sahibinin (frontend geliştirici, React + TypeScript) kişisel sitesi. Ziyaretçi siteyi okumaz, **içinde oyun oynar gibi dolaşır**: fantastik orta çağ temalı bir 3D dünyada bir karakteri yürütür, mekânlara girer ve içeriği orada bulur. Hedef "yaratıcı ve işlevsel" olmak: akılda kalan bir deneyim, ama içerik oyunun arkasına saklanmaz.

İlham: Bruno Simon'ın sitesindeki "dünyada dolaşırken içeriğe rastlama" hissi. Görünüm, dünya ve kurgu tamamen bize ait olacak; onun sahnesi, aracı ya da görsel dili kopyalanmaz.

## 2. İçerik

Dört içerik türü, her biri dünyada bir mekân:

| İçerik | Mekân | Düz sayfa |
|---|---|---|
| Yazdığım bloglar | Kütüphane Kulesi | `/yazilar`, `/yazilar/[slug]` |
| Okuduğum blog/makaleler (notlarımla) | Han | `/okuma`, `/okuma/[slug]` |
| Yeteneklerim | Demirhane | `/yetenekler` |
| Portfolyo (projeler) | Kale | `/projeler`, `/projeler/[slug]` |

## 3. Hedefler, hedef olmayanlar, anti-hedefler

**Hedefler**
- Ziyaretçi bir karakteri yürüterek dört mekânı keşfeder; her mekân kendi içeriğine açılır.
- Aceleci ziyaretçi her an **haritayı** açıp istediği mekâna ışınlanabilir; ayrıca her içerik düz bir sayfa olarak doğrudan linklenebilir.
- Yazılar dünyadan çıkıp düz, okunaklı, JS'siz sayfalarda okunur; arama motorları ve sosyal önizleme kartları bunları görür.
- Masaüstü ve mobilde çalışır.

**Hedef olmayanlar (ilk sürüm)**
- Çok oyunculu, puan, envanter, görev zinciri gibi gerçek oyun sistemleri.
- Kendi 3D modelleme işi (hazır CC0 paketler kullanılır).
- CMS / yönetim paneli (içerik dosya olarak yazılır).

**Anti-hedefler (çalışsa bile başarısızlık sayılır)**
- İçeriğe ulaşmak için oyunu "oynamak zorunda" kalmak.
- Uzun yükleme ekranı (iyi bağlantıda dünyanın ilk karesi ~3 sn'yi geçmemeli).
- Baş döndüren kamera: sarsıntı, ani dönüş, zorunlu sinematik.
- Bruno Simon'ın sitesinin bir kopyası gibi görünmek.
- Elle çizilmiş, kaba görünen sanat; dünya yalnız gerçek, tutarlı asset'lerle kurulur.

## 4. Kısıtlar

- Asset'ler: **KayKit** (Kay Lousberg), CC0, ücretsiz sürümler:
  - *KayKit Medieval Hexagon Pack*: altıgen karolar, binalar, doğa objeleri. https://kaylousberg.itch.io/kaykit-medieval-hexagon
  - *KayKit Character Pack: Adventurers*: iskeletli, animasyonlu karakterler. https://kaylousberg.itch.io/kaykit-adventurers
  - *KayKit Character Animations* 1.1 (CC0): ek animasyonlar (ör. MovementAdvanced, Interact). Adventurers ücretsiz sürümünde `Rig_Medium_General` (Idle_A/B, Interact …) ve `Rig_Medium_MovementBasic` (Walking_A–C, Running_A/B, Jump …) zaten var; temel hareket için yeterli.
  - Ücretsiz Hexagon paketinde kale, han (tavern), kule (tower_A/B), demirci (blacksmith), evler, ağaç, kaya, fıçı, sandık, bayrak, çit ve duvar modelleri mevcut (4 renk: blue/green/red/yellow + neutral). Tüm modeller tek doku atlası `hexagons_medieval.png` kullanır.
  - Paketler `_assets/kaykit/` altında (git'e girmez); kullanılan modeller optimize edilip `public/`'a konur.
  - Not: Quaternius Medieval Village MegaKit denendi, karakter modeli olmadığı için bırakıldı.
- Statik çıktı (sunucu gerektirmeyen hosting).
- Arayüz dili Türkçe.
- Sahibinin bilgi birikimi: React, TypeScript, Astro, Motion; wiki'de Astro adaları ve ClientRouter tuzakları notları var.

## 5. Yaklaşımlar (değerlendirilen)

| | Yaklaşım | Artı | Eksi |
|---|---|---|---|
| **A (seçilen)** | **Astro + React Three Fiber adası** | Yazı sayfaları JS'siz, hızlı, SEO/önizleme kartı kendiliğinden; dünya drei + Rapier ile az elle kodla kurulur; sahibinin bildiği araçlar | Dünya ↔ yazı geçişi sayfa değişimi; karakter konumu ayrıca saklanmalı |
| B | Vite + React + R3F, tek sayfa | En akıcı geçiş, sahne hiç kapanmaz | SEO için prerender ayarı; sadece okumaya gelen de tüm 3D paketini indirir |
| C | Astro + saf three.js | En hafif paket | Kontrol, fizik, UI elle; React bilgisi kullanılmaz |

Kullanıcı **A**'yı seçti. Gerekçe: içeriğin çoğu okunacak yazı; hızlı ve paylaşılabilir olmaları önemli.

## 6. Kararlaştırılanlar (kullanıcının kararları)

- Tema: fantastik orta çağ.
- Kontrol: **yürüyen karakter** (araba/at seçenekleri elendi).
- Asset kaynağı: **KayKit** (dünya + karakter aynı sanatçıdan, tarz uyumu).
- "Tezhip" (mürekkepten renge dönen dünya) efekti prototiplendi ve **reddedildi**: dünya normal renkli.
- Arayüz animasyon kütüphanesi (Motion) merkezde değil; hareket 3D sahneden gelir. UI hareketleri için animate becerisinin kuralları uygulanır (bkz. §8.6).
- Teknik yapı: Astro + React Three Fiber.
- **Dünyanın içinden açılan yazılar dünyanın üstünde bir okuma panelinde** gösterilir; dünya kapanmaz. Aynı içerik düz sayfa olarak da var (doğrudan link, SEO).
- **İlk sürümde fizik motoru yok.** Çarpışma ve yürünebilirlik altıgen karo verisinden. Devrilebilir fıçı/sandık (Rapier) ikinci sürümde, dünya açıldıktan sonra tembel yüklenerek.
- Ödül kuralları §7.3'te. Arayüz paleti ve tipografi (§8.2–8.3) onaylandı. Tema sistem ayarını takip eder (JS'siz). Tüm site Türkçe.
- Hosting: statik; varsayılan Cloudflare Pages (Netlify de olur). Site adı, alan adı ve iletişim bilgileri şimdilik yer tutucu.

## 7. Mimari

### 7.1 Sayfalar ve yönlendirme
- `/` : Dünya. Astro sayfası, içinde tek R3F adası (`client:only="react"`). Adanın dışında, JS yüklenmeden önce de görünen küçük bir başlık: site adı + "Sadece okumak istiyorum" linki (→ `/dizin`).
- `/yazilar`, `/okuma`, `/projeler` listeleri ve detay sayfaları; `/yetenekler` tek sayfa. Hepsi statik Astro sayfaları, ortak bir "okuma" layout'u (üstte "Dünyaya dön" linki).
- `/dizin`: dört bölüme linklerin olduğu düz ana dizin. *(Kurucu kararı.)*
- `client:only` ada sunucuda HTML üretmez; bu yüzden `/` sayfası düz dizini statik HTML olarak içerir ve dünya çalışmaya başlayınca gizler. JS yoksa (`<noscript>`), WebGL yoksa ya da yükleme hata verirse bu dizin görünür kalır. Yönlendirme (redirect) yapılmaz. *(Kurucu kararı.)*
- `<ClientRouter />` **kullanılmaz**: okuma sayfalarına JS ekler, dünya zaten sayfalar arasında korunamaz. *(Kurucu kararı.)*

### 7.2 İçerik
- Astro content collections:
  - `yazilar`: MDX; başlık, tarih, özet, etiketler, kapak (opsiyonel).
  - `okuma`: Markdown; frontmatter'da başlık, yazar, kaynak URL (`z.url()`), okuma tarihi, etiketler; benim notlarım dosyanın gövdesinde.
  - `projeler`: MDX; başlık, rol, teknolojiler, linkler (canlı/kod), görseller.
  - `yetenekler`: veri dosyası (YAML/JSON); kategori, ad, seviye/yıl, ilgili projeler (`reference('projeler')`). Slug'ı olmadığı için Demirhane paneli yetenekleri doğrudan gösterir.
- Slug kuralı: Türkçe karakterler ASCII'ye katlanır (ğ→g, ş→s, ı→i …). Astro sürümündeki zod 4 kullanımı (`z.url()` vb.) wiki notuna göre. *(Kurucu kararları.)*
- Şemalar zod ile (`astro:content`). İlk sürümde her koleksiyonda 2–3 örnek içerik; gerçek içerik sonradan eklenir.
- Dünya, mekân panellerinde göstermek için koleksiyonlardan derleme anında üretilen küçük bir JSON indeks okur (başlık, özet, slug); tam metin dünyaya yüklenmez.

### 7.3 Dünya (R3F adası)
- **Harita:** KayKit altıgen karolardan küçük bir ada/köy; ortada başlangıç meydanı, dört mekâna yollar. Yerleşim, veri olarak (karo listesi) tutulur ki kolay düzenlensin.
- **Mekânlar:** KayKit pakindeki uygun binalar (kule, han, demirci, kale; kurucu paketteki modellerden en uygununu seçer). Her mekânın önünde bir tabela/isim.
- **Karakter:** KayKit Adventurers'tan bir karakter; boşta, yürüme, koşma animasyonları; animasyonlar arası yumuşak geçiş (crossfade).
- **Çarpışma (v1):** fizik motoru yok. Her karonun yürünebilir/engelli bilgisi harita verisinde; karakter engelli karolara giremez, bina içindeki konumlar engellidir. Yol bulma aynı veriyi kullanır.
- **Fizik (v2):** Rapier (`@react-three/rapier`) ilk kareden sonra tembel yüklenir; fıçı, sandık gibi objeler itilebilir/devrilebilir. `@react-three/rapier`'da hazır karakter kontrolcüsü bileşeni yok; `world.createCharacterController` ile elle kurulur.
- **Kontroller:**
  - Masaüstü: WASD / ok tuşları; Shift ile koşma; yere tıklayınca oraya yürüme.
  - Mobil: dokunduğun yere yürüme (sanal joystick yok).
  - Tıklayarak/dokunarak yürüme altıgen karo ızgarası üzerinde **A* yol bulma** ile yapılır; yürünebilir/engelli bilgisi karo verisinden gelir. Uzaktan binaya dokunmak: önce kapıya yürür, varınca mekânı açar. Mekân adı dokunmatikte tıklanabilir bir düğmedir. *(Kurucu kararları.)*
  - Mekâna yaklaşınca isim belirir; **E / Enter** ya da binaya tıklama/dokunma mekânı açar.
- **Kamera:** sabit açılı üçüncü şahıs takip (üstten ~45°), kare hızından bağımsız yumuşak takip. Kullanıcı kamerayı döndürmez (basitlik, baş dönmesi riski yok).
- **Mekân paneli:** Mekân açılınca dünyanın üstünde bir panel: o koleksiyonun listesi (ör. yazı başlıkları + özet). Bir öğeye tıklamak **aynı panelde okuma görünümünü** açar (içerik, derleme anında üretilen statik HTML parçasından fetch edilir); panelde "Kalıcı link" düz sayfayı yeni sekmede açar. Panel kapanınca oyun kaldığı yerden sürer.
- **Harita (kestirme):** Sağ üstte her zaman görünen "Harita" düğmesi; dört mekân listelenir, birine tıklayınca karakter o mekânın kapısına ışınlanır (kamera kısa bir hareketle gider; azaltılmış harekette doğrudan kesme).
- **Dönüşte konum:** Düz sayfadan "Dünyaya dön" ile gelindiğinde karakter son girdiği mekânın kapısında başlar (sessionStorage). Dünyanın içinden okumada sayfa değişmediği için bu yalnız doğrudan linkle gelenler için gerekir.
- **Keşif sayacı ve ödül:** Bir mekânın panelini açmak onu "keşfedildi" yapar (haritayla ışınlanmak tek başına saymaz). İlerleme localStorage'da kalıcıdır. Dört mekân keşfedilince, dördüncü hangisi olursa olsun ödül olduğu yerde başlar: kalenin burcunda sancak yükselir (kamera kısa süre kaleyi gösterir; azaltılmış harekette kesme) ve iletişim paneli açılır. İletişim bilgisi ayrıca her düz sayfanın altında durur. İçerik: e-posta, GitHub, LinkedIn (şimdilik yer tutucu).

### 7.4 Performans bütçesi
- Dünya JS'i yalnız `/` sayfasında yüklenir; okuma sayfalarında 3D kodu yok.
- Dünya modelleri gltf-transform ile **tek bir .glb'de birleştirilir** (merge + dedup) ki ortak doku atlası GPU'ya bir kez yüklensin; ayrı .glb'ler dokularını paylaşmaz. Sıkıştırma meshopt (Draco değil; decoder three ile gelir, harici CDN yok). Altıgen karolar instancing ile çizilir (çizim çağrısı sayısı dosya boyutundan önemli). *(Kurucu kararları.)*
- Ölçüm profili: Lighthouse mobil (Moto G sınıfı, hızlı 4G) = "iyi bağlantı / orta telefon". *(Kurucu kararı.)*
- Hedef: masaüstünde 60 fps, orta seviye telefonda 30+ fps. Mobilde piksel oranı en fazla 1.5, gölge haritası küçük; drei `PerformanceMonitor` ile otomatik kalite düşürme.
- Yükleme sırasında dünya yerine anlamlı bir ekran (ilerleme + "Sadece okumak istiyorum" linki).

## 8. Görsel ve etkileşim dili

### 8.1 Dünya
KayKit'in kendi tarzı: parlak, yumuşak, düşük poligonlu masal köyü. Işık: sıcak gündüz güneşi + yumuşak gölgeler. Sitenin tek gösterişli anı, keşif sayacı tamamlanınca kalede yaşanan ödül anıdır; geri kalan her şey sade tutulur.

### 8.2 Arayüz paleti (onaylandı)
Tezhip efekti reddedildi; el yazması paleti yalnız arayüzde (paneller, düğmeler, okuma sayfaları) kullanılır:
parşömen `#E8D6A8` (panel zemini), mürekkep `#2B1D14` (metin), lapis `#22408F` (ana renk/düğmeler), varak `#C9A43B` (keşif/vurgu), zencefre `#B8322A` (yalnız etkileşim işaretleri), bakır yeşili `#3F8F7A`.

### 8.3 Tipografi (onaylandı)
Yer adları ve başlıklar **Grenze Gotisch** (okunur gotik), gövde metni **Alegreya** (uzun okumaya uygun serif), kod **JetBrains Mono**. Okuma sayfalarında satır ~70 karakter, sol hizalı.

### 8.4 Okuma sayfaları
Tek sütun, kenar boşluğunda dipnot/etiket alanı (geniş ekranda), açık ve koyu tema. Her yazının ilk harfi büyük baş harf (drop cap) olabilir: kurucunun tasarım kararı.

### 8.5 Erişilebilirlik
- Dünyadaki her şey klavyeyle yapılabilir; harita paneli gerçek düğmelerden oluşan erişilebilir bir menüdür (dünyayı oynamadan tüm içeriğe ulaşma yolu).
- `prefers-reduced-motion`: kamera geçişleri kesmeye döner, ödül anı sade bir solmaya iner.
- Odak görünürlüğü, kontrast (AA), düz sayfalarda tam semantik HTML.

### 8.6 Hareket kuralları (animate becerisinden)
- Kamera takibi: yumuşak takip (yay benzeri), yön değişince kesilmeden döner.
- Harita/mekân paneli açılışı: ~200–250 ms, `cubic-bezier(0.23, 1, 0.32, 1)`, `opacity` + `scale(0.96→1)`; kapanış geldiği yoldan.
- E tuşuyla açılan paneller klavyeyle sık tetiklenir: animasyon yok ya da yalnızca çok kısa opaklık.
- Mekân adının belirmesi: yakınlık tetikli, ~200 ms opaklık.
- Hover efektleri yalnız `(hover: hover) and (pointer: fine)` cihazlarda.

## 9. Test ve doğrulama
- Birim: saf mantık (konum saklama, içerik indeksi üretimi, harita ışınlama hedefleri) Vitest ile.
- İçerik: zod şemaları derlemede doğrular.
- Uçtan uca: Playwright ile duman testi: düz sayfalar render oluyor; `/` konsol hatası olmadan açılıyor; harita ile bir mekâna gidilip panel açılıyor; reduced-motion modunda da çalışıyor.
- Düz sayfalar için Lighthouse (performans/erişilebilirlik/SEO ≥ 90).
- Mobil: gerçek bir telefonda dokunarak yürüme ve panel açma kontrolü.

## 10. Proje kurulumu ve temizlik
- Git deposu başlatıldı; `.gitignore`: `.superpowers/`, `_assets/`, `spike-*/`, `node_modules/`, `dist/`, `.astro/`, `.env*`.
- Quaternius dosyaları ve Tezhip prototipi kaldırılacak (kullanıcı siliyor; zaten git dışı). `spike-scale/` ölçek kararından sonra silinebilir.
- KayKit paketleri kullanıcı tarafından `_assets/kaykit/` altına kondu.

## 11. Kurucuya bırakılanlar
- Altıgen haritanın tam yerleşimi, hangi KayKit binalarının hangi mekâna uyduğu.
- Fizik ve hareket değerleri (hız, ivme, kamera takip katsayıları).
- Panel ve etiketlerin görsel detayı (palet/tipografi önerisi çerçevesinde). Dünyadaki yazılar drei `Text` ile; Grenze Gotisch'in Türkçe karakter (latin-ext) içeren dosyası kendi sunucumuzdan.
- Sosyal önizleme: site için tek bir varsayılan görsel; kapağı olan yazıda kapak görseli. Yazı başına otomatik görsel üretimi yok. *(Kurucu kararı.)*
- Yükleme ekranının tasarımı.

## 12. Ölçek kararı

Ölçümler: altıgen karo 2 × 2,31 birim; han 1,4, demirci 1,0, kule 2,2, kale 4,0 birim yüksekliğinde; karakter (Rogue_Hooded) 2,2, Knight 2,5 birim. Paketin kendi oranında karakter handan uzun.

Karşılaştırılan seçenekler (gerçek modellerle, `spike-scale/`): dünya ×4 (gerçekçi), **dünya ×2 (oyuncak oranı)**, ×1 (masa oyunu).

**Kullanıcı kararı: oyuncak oranı. Dünya (karolar, binalar, dekor) ×2, karakter ×1.** Sonuçları:
- Bir karo 4 × 4,62 birim; bina ≈ karakter boyunun ~1,3 katı. Sevimli, toplu bir görünüm.
- Kapılar karakterden küçük kalır; binaya "girmek" gerçek bir iç mekân değil, kapının önünde panelin açılmasıdır. Bu tasarımla uyumlu.
- Kamera, ×2 ölçekli bir köyün tamamını değil karakterin çevresindeki birkaç karoyu gösterecek mesafede başlar (ince ayar kurucuda).
