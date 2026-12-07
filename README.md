# Kâtibin Köyü

Kişisel site: ana sayfada içinde yürünebilen küçük bir orta çağ köyü var. Yazılar, okuma notları, yetenekler ve projeler köydeki dört mekânda duruyor. Oyun içeriğin önünde engel değil: her şey düz sayfalarda da var (`/dizin`), WebGL ya da JS yoksa ana sayfa doğrudan dizini gösteriyor.

Astro (statik) + React Three Fiber adası. Modeller: KayKit (CC0).

## Kurulum

Node 22.23 ya da üstü gerekir (Astro 7).

```powershell
npm install
npm run dev
```

| Komut | Ne yapar |
| --- | --- |
| `npm run dev` | Geliştirme sunucusu |
| `npm run build` | `dist/` içine statik derleme |
| `npm run check` | Astro ve TypeScript tip denetimi |
| `npm test` | Birim testleri (Vitest) |
| `npm run e2e` | Uçtan uca testler (Playwright; derleyip 4322'de önizler) |
| `npm run assets` | 3B modelleri yeniden derler (aşağıya bak) |

İlk e2e öncesi tarayıcıyı indir: `npx playwright install chromium`.

## İçerik ekleme

Her içerik bir Markdown dosyası; dosya adı URL olur. Şemalar `src/content.config.ts` içinde, eksik ya da yanlış alan derlemeyi durdurur.

| Mekân | Klasör | Zorunlu alanlar |
| --- | --- | --- |
| Kütüphane Kulesi (yazılar) | `src/content/yazilar/*.md(x)` | `baslik`, `ozet`, `tarih` |
| Han (okuma notları) | `src/content/okuma/*.md` | `baslik`, `yazar`, `kaynak`, `ozet`, `okumaTarihi` |
| Kale (projeler) | `src/content/projeler/*.md(x)` | `baslik`, `ozet`, `rol`, `tarih` |
| Demirhane (yetenekler) | `src/data/yetenekler.yaml` | `id`, `ad`, `kategori`, `seviye` (1–5), `yil` |

Yazıyı yayımlamadan tutmak için `taslak: true`. Yeni içerik hem düz sayfalarda hem köydeki panelde kendiliğinden görünür (`/dunya-indeks.json` derlemede üretilir).

Şu an klasörlerdeki içerik örnek: "ÖRNEK İÇERİK" yazan dosyaları kendininkilerle değiştir.

## Asset hattı

Derlenmiş modeller `public/models/` altında ve git'te: siteyi derlemek için asset hattına gerek yok. Model değiştirmek istersen:

1. KayKit paketlerini indir ve `_assets/kaykit/` altına aç (git'e girmez):
   - Medieval Hexagon Pack (FREE): `_assets/kaykit/KayKit_Medieval_Hexagon_Pack_1.0_FREE/`
   - Adventurers 2.0 (FREE): `_assets/kaykit/KayKit_Adventurers_2.0_FREE/`
2. Gereken modeller ve animasyonlar `scripts/build-assets.mjs` başındaki listelerde.
3. `npm run assets`: `world.glb` (tek sahnede adlandırılmış modeller, meshopt) ve `character.glb` (karakter ve dört animasyon, quantize + meshopt) üretir.

Köyün yerleşimi `src/world/data/harita.ts` içinde; her kapıya yürünebildiği `harita.test.ts` ile denetlenir.

## Yayın (Cloudflare Pages)

- Build komutu: `npm run build`
- Çıktı klasörü: `dist`
- Ortam değişkeni: `NODE_VERSION=24`
- Önbellek başlıkları `public/_headers` içinde: `/_astro/*` bir yıl (adları içerik özetli), `/models/*` bir gün.

## Yapılacaklar (yer tutucular)

- [ ] Alan adı: `astro.config.mjs` içindeki `SITE` (canonical, OG ve sitemap bunu kullanır).
- [ ] Site adı, sahip adı ve iletişim bilgileri: `src/data/site.ts`.
- [ ] Örnek içerikleri gerçekleriyle değiştir.
