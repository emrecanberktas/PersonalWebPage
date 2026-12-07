import { anahtar, mesafe, type Hex } from '../logic/hex';
import type { MekanAnahtari } from '../../data/site';

/**
 * Köyün haritası. Elle düzenlenecek yer burası: mekânların konumu, süsler.
 * Yönler 60° adımla: 0 doğu, 1 kuzeydoğu, 2 kuzeybatı, 3 batı, 4 güneybatı, 5 güneydoğu.
 * Kamera güneyden bakar; arka (kuzey) tarafa büyük yapılar konur.
 */

/** world.glb'deki bir modelin bir karoya yerleşimi. */
export interface Yerlesim {
  model: string;
  q: number;
  r: number;
  /** 60° adımlarla dönüş. */
  yon?: number;
  /** Karo merkezinden kayma (dünya birimi), küçük süsleri kenara koymak için. */
  dx?: number;
  dz?: number;
  olcek?: number;
}

export interface MekanYeri {
  anahtar: MekanAnahtari;
  model: string;
  /** Binanın durduğu karo (engelli). */
  karo: Hex;
  /** Yolun bittiği, karakterin mekânı açabildiği karo. */
  kapi: Hex;
  /** Binanın ön yüzünün yönü (60° adım), kapıya baksın diye. */
  yon: number;
}

const YON: Hex[] = [
  { q: 1, r: 0 }, { q: 1, r: -1 }, { q: 0, r: -1 },
  { q: -1, r: 0 }, { q: -1, r: 1 }, { q: 0, r: 1 },
];
const adim = (h: Hex, yon: number, n = 1): Hex => ({ q: h.q + YON[yon].q * n, r: h.r + YON[yon].r * n });

const ADA = 6; // ada yarıçapı (karo)
const SU = 3; // ada çevresindeki su kuşağı
const MERKEZ: Hex = { q: 0, r: 0 };

// Mekânlar meydandan dört yöne yol ucunda. [anahtar, model, yön, uzaklık]
const MEKAN_TANIM: [MekanAnahtari, string, number, number][] = [
  ['projeler', 'building_castle_blue', 1, 4],
  ['yazilar', 'building_tower_A_blue', 2, 4],
  ['okuma', 'building_tavern_blue', 3, 3],
  ['yetenekler', 'building_blacksmith_blue', 0, 3],
];

// ponytail: binaların ön yüz yönü modelden ölçülmedi; YON_DUZELTME ekran görüntüsüyle ayarlanır.
const YON_DUZELTME = 0;

export const mekanYerleri: MekanYeri[] = MEKAN_TANIM.map(([a, model, yon, n]) => ({
  anahtar: a, model, karo: adim(MERKEZ, yon, n), kapi: adim(MERKEZ, yon, n - 1), yon: (yon + 3 + YON_DUZELTME) % 6,
}));

/** Karolar: ada çimeni, yollar, çevrede su. */
export const karolar: Yerlesim[] = [];
const yollar = new Map<string, Yerlesim>();
yollar.set(anahtar(MERKEZ), { model: 'hex_road_L', ...MERKEZ });
for (const m of MEKAN_TANIM) {
  const [, , yon, n] = m;
  for (let i = 1; i < n; i++) {
    const h = adim(MERKEZ, yon, i);
    // Son yol karosu çıkmaz uç: açık ucu meydana baksın. hex_road_M'nin açık ucu batıda (yön 3).
    yollar.set(anahtar(h), i === n - 1 ? { model: 'hex_road_M', ...h, yon } : { model: 'hex_road_A', ...h, yon });
  }
}
for (let q = -ADA - SU; q <= ADA + SU; q++) {
  for (let r = -ADA - SU; r <= ADA + SU; r++) {
    const h = { q, r }, d = mesafe(h, MERKEZ);
    if (d > ADA + SU) continue;
    karolar.push(yollar.get(anahtar(h)) ?? { model: d <= ADA ? 'hex_grass' : 'hex_water', q, r });
  }
}

/** Süsler: engel olanlar karoyu kapatır. */
const engelliSus: Yerlesim[] = [
  // Kuzeyde dağ ve tepeler: kalenin ve kulenin arkası.
  { model: 'mountain_A_grass_trees', q: 1, r: -6 },
  { model: 'mountain_A_grass_trees', q: 4, r: -6, yon: 2 },
  { model: 'hills_A_trees', q: -2, r: -4 },
  { model: 'hills_A_trees', q: 5, r: -3, yon: 1 },
  // Köy evleri ve yapılar.
  { model: 'building_home_A_blue', q: -2, r: 1, yon: 1 },
  { model: 'building_home_B_blue', q: -3, r: 2, yon: 0 },
  { model: 'building_home_A_blue', q: 2, r: 1, yon: 2 },
  { model: 'building_windmill_blue', q: -4, r: -1, yon: 0 },
  { model: 'building_well_blue', q: 1, r: 1 },
  // Ağaç kümeleri.
  { model: 'trees_B_large', q: -4, r: 3 },
  { model: 'trees_A_medium', q: 3, r: 2, yon: 2 },
  { model: 'trees_A_small', q: -1, r: 3 },
  { model: 'trees_A_medium', q: 4, r: -1, yon: 4 },
  { model: 'tree_single_A', q: -3, r: -1 },
  { model: 'rock_single_A', q: 2, r: 3 },
];

// Ada kıyısı: çoğunlukla ağaç, arada kaya. Görsel sınır; yürünmez.
const kiyi: Yerlesim[] = [];
{
  const modeller = ['trees_A_small', 'tree_single_B', 'trees_A_medium', 'rock_single_C', 'tree_single_A', 'trees_B_large'];
  let i = 0;
  for (const k of karolar) {
    if (mesafe(k, MERKEZ) !== ADA || yollar.has(anahtar(k))) continue;
    if (engelliSus.some((s) => s.q === k.q && s.r === k.r)) continue;
    // ponytail: sözde rastgele; deterministik, her derlemede aynı köy.
    kiyi.push({ model: modeller[(((k.q * 7 + k.r * 13) % modeller.length) + modeller.length) % modeller.length], q: k.q, r: k.r, yon: i++ % 6 });
  }
}

/** Karo üzerinde ama engel olmayan küçük eşyalar (mekânların yanında). */
const esyalar: Yerlesim[] = [
  { model: 'barrel', ...mekanYerleri[2].kapi, dx: 1.2, dz: 0.9 },
  { model: 'crate_A_big', ...mekanYerleri[3].kapi, dx: -1.1, dz: 1.0, yon: 1 },
  { model: 'sack', ...mekanYerleri[2].kapi, dx: 1.4, dz: -0.6 },
  { model: 'wheelbarrow', ...mekanYerleri[3].kapi, dx: 1.2, dz: -1.0, yon: 4 },
];

export const susler: Yerlesim[] = [...engelliSus, ...kiyi, ...esyalar];

/** Mekân binaları da birer yerleşim; bayrak kalenin yanında (ödülde yükselecek). */
export const binalar: Yerlesim[] = mekanYerleri.map((m) => ({ model: m.model, ...m.karo, yon: m.yon }));

const engeller = new Set<string>([
  ...binalar.map(anahtar),
  ...engelliSus.map(anahtar),
  ...kiyi.map(anahtar),
]);

/** Karakter adada, engelsiz bir karodaysa yürüyebilir. */
export const yuruyebilir = (h: Hex) => mesafe(h, MERKEZ) < ADA && !engeller.has(anahtar(h));

export const BASLANGIC: Hex = { q: 0, r: 2 };
