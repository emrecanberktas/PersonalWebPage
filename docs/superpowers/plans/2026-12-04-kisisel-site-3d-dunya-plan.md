# Uygulama planı: 3D orta çağ dünyası kişisel site

Tasarım: [`docs/superpowers/specs/2026-12-04-kisisel-site-3d-dunya-design.md`](../specs/2026-12-04-kisisel-site-3d-dunya-design.md) (onaylandı 2026-12-04). Bu plan onu adım adım uygulanır hâle getirir; tasarımla çelişki olursa tasarım kazanır, çelişki kullanıcıya sorulur.

## Genel kurallar
- Her görev kendi commit'i (Conventional Commits, Türkçe açıklama). Her commit sonunda `npm run check` (astro check + tsc) ve `npm test` yeşil.
- Saf mantık (hex matematiği, yol bulma, ilerleme saklama, içerik indeksi) önce test, sonra kod.
- 3D/görsel işler tarayıcıda ekran görüntüsüyle doğrulanır (masaüstü 1280×800 ve mobil 375×812, açık + koyu tema).
- Hareket kuralları tasarım §8.6; `transition: all`, `ease-in`, ayarlanmamış hover yok; her animasyonda reduced-motion varyantı.
- Sürümler (2026-12-04 itibarıyla en güncel): astro 7.4, @astrojs/react 7.1, @astrojs/mdx 8.1, @astrojs/sitemap 3.7, react 19.3, three 0.187, @react-three/fiber 9.8, @react-three/drei 10.7, @gltf-transform/cli 4.5, vitest 5.1, @playwright/test 1.65. Kurulumda kilitlenir (`package-lock.json`).

## Klasör yapısı (hedef)
```
src/
  content.config.ts          # koleksiyon şemaları
  content/{yazilar,okuma,projeler}/   # md/mdx
  data/yetenekler.yaml
  data/site.ts               # site adı, iletişim (yer tutucu)
  layouts/{Base,Okuma}.astro
  pages/index.astro          # dünya + statik dizin yedeği
  pages/dizin.astro
  pages/{yazilar,okuma,projeler}/{index,[slug]}.astro
  pages/yetenekler.astro
  pages/parca/[koleksiyon]/[slug].html.ts   # okuma paneli için HTML parçaları
  pages/dunya-indeks.json.ts # dünyanın okuduğu küçük indeks
  styles/{tokens,okuma}.css
  world/                     # React adası
    World.tsx  scene/  ui/  logic/  data/harita.ts
public/
  models/world.glb  models/character.glb  fonts/
scripts/build-assets.mjs     # gltf-transform hattı
tests/{unit,e2e}/
```

---

## Faz 0: İskelet

### 0.1 Astro projesi
- `npm create astro@latest` (boş şablon, TypeScript strict) mevcut klasöre; `@astrojs/react`, `@astrojs/mdx`, `@astrojs/sitemap` ekle.
- `astro.config.mjs`: `output: 'static'`, `site` yer tutucu (`https://example.com`, TODO), `trailingSlash: 'never'`, `i18n` yok, `<html lang="tr">`.
- Script'ler: `dev`, `build`, `preview`, `check` (`astro check && tsc --noEmit`), `test` (vitest), `e2e` (playwright), `assets` (scripts/build-assets.mjs).
- **Bitti:** `npm run build` boş bir sayfayla geçiyor; commit.

### 0.2 Test altyapısı
- Vitest (`tests/unit`), Playwright (`tests/e2e`, chromium + mobil emülasyon), `npm run e2e` build edilmiş siteyi `astro preview` üzerinden test eder.
- **Bitti:** birer örnek test yeşil.

### 0.3 Tasarım token'ları ve fontlar
- `src/styles/tokens.css`: tasarım §8.2 paleti CSS değişkenleri; açık/koyu (`prefers-color-scheme`) karşılıkları (koyu temada parşömen → koyu meşe/mürekkep zemin, metin parşömen; kontrast AA kontrolü).
- Easing/süre token'ları: `--ease-out: cubic-bezier(0.23, 1, 0.32, 1)`, `--dur-panel: 220ms`, `--dur-fade: 200ms`.
- Fontlar self-host (`public/fonts/`, woff2, latin + latin-ext): Grenze Gotisch 600/700, Alegreya 400/600/400i, JetBrains Mono 400. `@font-face` + `font-display: swap`; Grenze Gotisch'in .ttf/.woff'u drei `Text` için de kullanılacak.
- **Bitti:** test sayfasında üç font Türkçe karakterlerle (ğ ş ı İ ç ö ü) doğru görünüyor.

## Faz 1: İçerik ve düz sayfalar (dünyasız da çalışan site)

### 1.1 Koleksiyonlar
- `src/content.config.ts`: tasarım §7.2 şemaları (zod 4: `z.url()`, `reference('projeler')`). Slug: dosya adından, Türkçe karakter ASCII'ye katlanmış (`slugify` yardımcı fonksiyonu + birim testi).
- Her koleksiyonda 2–3 örnek içerik; `src/data/yetenekler.yaml`; `src/data/site.ts` (site adı, iletişim: e-posta/GitHub/LinkedIn yer tutucu, açık TODO notu).
- **Bitti:** `astro check` şema hatası yok; slugify testleri yeşil.

### 1.2 Layout'lar ve sayfalar
- `Base.astro`: meta, OG (varsayılan görsel `public/og.png`, kapak varsa kapak), canonical, sitemap linki.
- `Okuma.astro`: tek sütun (~70ch), sol hizalı, geniş ekranda kenar notu alanı, üstte "Dünyaya dön" linki, altta iletişim.
- Sayfalar: `/dizin`, `/yazilar`, `/yazilar/[slug]`, `/okuma`, `/okuma/[slug]` (kaynak linki belirgin), `/projeler`, `/projeler/[slug]`, `/yetenekler`. Hiçbirinde istemci JS'i yok.
- Kod blokları Shiki (açık/koyu tema).
- **Bitti:** tüm sayfalar build'de üretiliyor; e2e: her rota 200 ve `script[type=module]` içermiyor.

### 1.3 Dünya için veri uçları
- `/dunya-indeks.json`: her koleksiyon için `{slug, baslik, ozet, tarih}`; yetenekler tam veri.
- `/parca/{koleksiyon}/{slug}.html`: yazının yalnız gövde HTML'i (layout'suz), okuma panelinde gösterilecek.
- **Bitti:** birim test: indeks üretici fonksiyonu doğru alanları döndürüyor; build çıktısında dosyalar var.

## Faz 2: Asset hattı

### 2.1 Model seçimi
- Hexagon paketinden kullanılacaklar: zemin karoları (`hex_grass`, yol karoları `tiles/roads`, kıyı/su gerekirse), binalar: kule (`building_tower_A` → Kütüphane Kulesi), `building_tavern` (Han), `building_blacksmith` (Demirhane), `building_castle` (Kale), birkaç `building_home`, dekor (ağaçlar, kayalar, fıçı, sandık, bayrak, çit). Renk ailesi: tek renk seçilir (varsayılan **blue**, UI lapis ile uyumlu).
- Karakter: Adventurers `Rogue_Hooded.glb` (varsayılan; değiştirilebilir), animasyonlar: `Rig_Medium_General` (Idle_A, Interact) + `Rig_Medium_MovementBasic` (Walking_A, Running_A).

### 2.2 `scripts/build-assets.mjs`
- gltf-transform API ile: seçilen dünya modellerini tek `public/models/world.glb`'de birleştir (her model ayrı isimli node), `dedup` (atlas tek kopya), `prune`, `quantize`, `meshopt` sıkıştırma; atlas PNG → WebP (kalite kontrolü gözle).
- Karakter + seçilen animasyon klipleri tek `public/models/character.glb` (iskelet ortak, klipler birleştirilir), meshopt.
- **Bitti:** iki dosya üretiliyor; toplam boyut raporlanıyor (hedef: world.glb < 1,5 MB, character.glb < 600 KB); script tekrar çalıştırılabilir.

## Faz 3: Dünya çekirdeği (R3F adası)

### 3.1 Ada ve sahne
- `src/pages/index.astro`: statik dizin HTML'i (gizlenebilir kapsayıcı) + `<World client:only="react" />`; `<noscript>` dizini görünür bırakır.
- `World.tsx`: `<Canvas>` (dpr `[1, 1.5]` mobil / `[1, 2]` masaüstü, gölgeler açık), ışık: sıcak yönlü güneş + hemisfer; `NoToneMapping` ya da ACES (KayKit renkleri örnek görsellere en yakın olan, ekran görüntüsüyle karar). WebGL desteği yoksa / hata sınırı tetiklenirse dizini göster.
- `useGLTF` meshopt decoder ile (Draco yok, harici CDN yok).
- **Bitti:** `/` açılıyor, boş sahne + ışık, konsol hatası yok; dünya hazır olunca statik dizin gizleniyor.

### 3.2 Hex mantığı (TDD)
- `world/logic/hex.ts`: pointy-top eksen koordinatları, karo boyutu (×2 ölçekte genişlik 4, derinlik 4,62), `axialToWorld`, `worldToAxial` (yuvarlama), komşular, mesafe.
- `world/logic/yol.ts`: karo haritası üzerinde A* (yürünebilir/engelli), en yakın yürünebilir karo.
- **Bitti:** birim testler (dönüşüm gidiş-dönüş, komşular, engelin etrafından yol, ulaşılamaz hedef) yeşil.

### 3.3 Harita verisi ve çizim
- `world/data/harita.ts`: karo listesi `{q, r, tip, yuruyebilir}` + mekânlar `{anahtar, ad, ne, model, karo, kapiKarosu, yon}` + dekor listesi. Başlangıç meydanı ortada, dört mekâna yollar (yol karoları), kenarlarda ağaç/kaya kuşağı (görsel sınır).
- Karolar tip başına `InstancedMesh` (world.glb içindeki ilgili mesh'lerden), binalar ve dekor normal mesh; tüm dünya ×2 ölçek.
- **Bitti:** ekran görüntüsü: tasarımdaki köy, dört mekân seçilebilir biçimde ayırt ediliyor; çizim çağrısı sayısı `renderer.info` ile < 150.

### 3.4 Karakter
- `character.glb` yükle (`SkeletonUtils.clone`), `AnimationMixer`; durumlar: boşta / yürüme / koşma, geçişler 0,2 sn crossfade; yön dönüşü yumuşak.
- Hareket: WASD/ok (kameraya göre), Shift koşma; tıklama/dokunma → `worldToAxial` → A* yolu → yol boyunca yürüme. Engelli karoya girmez (karo bazlı çarpışma).
- Kamera: sabit açı (~45° yukarıdan, hafif yan), karakteri kare hızından bağımsız yumuşak takip (`1 - exp(-dt*k)`); ×2 ölçekte birkaç karo görünecek mesafe (ekran görüntüsüyle ayar).
- **Bitti:** klavye, tıklama ve mobil dokunma ile yürüme; binaların içinden geçmiyor; e2e: tıklamayla bir noktaya gidiş (karakter konumu test kancasıyla okunur).

## Faz 4: Dünya arayüzü

### 4.1 Mekân etiketleri ve etkileşim
- Mekâna yaklaşınca (kapı karosuna ≤ 1 karo) ad + "ne var" etiketi (HTML overlay ya da drei `Html`), 200 ms opaklık. Dokunmatikte etiket tıklanabilir düğme.
- E / Enter ya da binaya tıklama → mekân paneli. Uzaktan tıklamada önce kapıya yürü, varınca aç.
- **Bitti:** klavye ve fareyle dört mekân açılabiliyor.

### 4.2 Mekân paneli ve okuma görünümü
- Panel (dünyanın üstünde, erişilebilir dialog: odak tuzağı, Esc kapatır, odak geri döner). İçerik `/dunya-indeks.json`'dan: Kule/Han/Kale listeleri, Demirhane yetenekleri doğrudan.
- Listeden öğe → aynı panelde okuma görünümü (`/parca/...` fetch, okuma tipografisi), "Kalıcı link" yeni sekmede düz sayfa, "Geri" listeye.
- Panel açılışı 220 ms `opacity` + `scale(0.96→1)`, `--ease-out`; kapanış ters yönde; E ile açılışta animasyonsuz. Panel açıkken oyun girişi durur.
- **Bitti:** e2e: Han'ı aç → bir yazıyı panelde oku → kalıcı link doğru URL; reduced-motion'da çalışıyor.

### 4.3 Harita (kestirme)
- Sağ üstte "Harita" düğmesi (her zaman). Dört mekân düğmesi; seçince karakter kapı karosuna ışınlanır, kamera kısa geçişle gider (reduced-motion: kesme). Haritayla gitmek keşif saymaz.
- Bu menü aynı zamanda dünyayı oynamadan içeriğe ulaşmanın erişilebilir yolu.
- **Bitti:** yalnız klavyeyle (Tab/Enter) dört mekâna gidilip panel açılabiliyor.

### 4.4 Keşif ilerlemesi ve ödül
- `world/logic/ilerleme.ts` (TDD): localStorage'da kalıcı keşif kümesi, bozuk/eski veriye dayanıklı (sürümlü anahtar). Panel açılınca işaretle.
- Sayaç: dört nokta, keşfedilen altın (`--dur-fade`).
- Dördüncü keşifte: kalede sancak yükselir (bayrak modeli + basit animasyon), kamera kısa süre kaleyi gösterir ve geri döner, iletişim paneli açılır. Reduced-motion: kamera hareketi yok, sade solma.
- Dönüşte konum: düz sayfadaki "Dünyaya dön" → sessionStorage'daki son mekân kapısında başla.
- **Bitti:** birim testler yeşil; e2e: dört paneli aç → iletişim paneli görünüyor; sayfa yenilenince ilerleme korunuyor.

## Faz 5: Yükleme, yedekler, performans

### 5.1 Yükleme ekranı
- Dünya yüklenirken parşömen zeminli sade ekran: ilerleme (drei `useProgress`) + "Sadece okumak istiyorum → /dizin". Yükleme bitince 400 ms solma.
- **Bitti:** yavaş ağ emülasyonunda (Playwright, Slow 4G) ekran ve link görünüyor.

### 5.2 Performans
- drei `PerformanceMonitor`: düşüşte dpr ve gölge kalitesini indir. Mobilde gölge haritası 1024, masaüstünde 2048.
- Ölçüm: Lighthouse mobil profili (Moto G, hızlı 4G): `/` için ilk anlamlı kare ≤ ~3 sn; düz sayfalar performans/erişilebilirlik/SEO ≥ 90.
- **Bitti:** ölçüm sonuçları plan dosyasının sonuna not edildi; hedef tutmuyorsa nedeni ve sonraki adım yazıldı.

## Faz 6: Bitiriş

### 6.1 Erişilebilirlik ve kenar durumlar
- Odak görünürlüğü, kontrast (açık/koyu), ekran okuyucu: mekân açılınca `aria-live` duyuru, panel dialog semantiği.
- Kenar durumlar: boş koleksiyon (panelde yönlendirici boş durum metni), uzun başlıklar, WebGL yok, JS kapalı, fetch hatası (panelde ne olduğunu ve düz sayfa linkini söyleyen hata).
- **Bitti:** e2e: JS kapalıyken `/` dizini gösteriyor; WebGL devre dışıyken dizin görünüyor.

### 6.2 Yayın hazırlığı
- Cloudflare Pages için yapılandırma (build komutu, çıktı `dist/`, `_headers` ile `/models/*` ve `/fonts/*` uzun önbellek). Alan adı ve iletişim bilgileri TODO olarak README'de listelenir.
- `spike-scale/` kaldırılır (kullanıcıya sorulur; hook `rm -rf`'i engelliyor, silmeyi kullanıcı yapar).
- **Bitti:** `npm run build && npm run e2e` temiz; README kurulum + içerik ekleme + asset hattı + yayın adımlarını anlatıyor.

---

## Sıra ve bağımlılıklar
Faz 0 → Faz 1 ve Faz 2 (birbirinden bağımsız) → Faz 3 (Faz 2'ye bağlı) → Faz 4 (Faz 1.3 ve Faz 3'e bağlı) → Faz 5 → Faz 6.

## Kapsam dışı (v2)
Rapier ile itilebilir objeler (tembel yükleme), özel binalar, ek karakter seçimi, çok dil.

## Faz 5 ölçüm sonuçları (2026-12-07)
Lighthouse 12, mobil profil (Moto G Power, Slow 4G simülasyonu, 4× CPU), `astro preview` üzerinden yerel üretim derlemesi.

| Sayfa | Performans | Erişilebilirlik | En iyi uyg. | SEO | FCP | LCP | TBT |
|---|---|---|---|---|---|---|---|
| `/` (dünya) | 70–71 | 100 | 100 | 100 | 1,8 sn | 2,4 sn | 1,3–1,4 sn |
| `/yazilar` | 98 | 100 | 96* | 100 | 1,8 sn | 1,8 sn | 0 |
| `/yazilar/masa-basinda-threejs` | 98 | 100 | 96* | 100 | 2,0 sn | 2,0 sn | 0 |
| `/yetenekler` | 98 | 100 | 96* | 100 | 1,9 sn | 1,9 sn | 0 |

\* Düz sayfalardaki 96, eksik `favicon.ico` (404) yüzündendi; `favicon.svg` eklendi, `/` ölçümünde en iyi uygulamalar 100'e çıktı.

- **Hedefler:** `/` ilk anlamlı kare ≤ ~3 sn tuttu (FCP 1,8 sn). Düz sayfalar her kategoride ≥ 90.
- **Yapılan:** Dünya paketi (~270 KB gz) ilk kare boyandıktan sonra dinamik import ile yükleniyor (`DunyaAdasi.tsx`). Önce ilk boyamadan önce çalışıyordu; simülasyon bu işi boyamanın önüne koyup LCP'yi 7,6 sn gösteriyordu, performans 41'di. Gövde fontu (Alegreya 400, latin + latin-ext) önden yükleniyor.
- **Kalan:** `/` için TBT ~1,4 sn: three.js kurulumu, shader derleme ve model çözme. Sonraki adım gerekirse: sahne kurulumunu parçalara bölmek (önce karolar, sonra süsler) ve `gl.compile` ile shader'ları yükleme ekranı sırasında ısıtmak. Dünya sayfası için 70 bir 3B site için makul kabul edildi.
- Kaynak haritaları (source map) üretilmiyor; Lighthouse'un "en iyi uygulamalar" uyarısı bunu söylüyor, puanı düşürmüyor.
