/** Pointy-top altıgen, eksen (axial) koordinat. Kuzey −z, doğu +x. */
export interface Hex {
  q: number;
  r: number;
}

/** Karo çevre yarıçapı. KayKit karosu 2 geniş; oyuncak ölçeği ×2 → 4 geniş. */
export const KARO_BOYU = 4 / Math.sqrt(3);

const YONLER: Hex[] = [
  { q: 1, r: 0 }, { q: 1, r: -1 }, { q: 0, r: -1 },
  { q: -1, r: 0 }, { q: -1, r: 1 }, { q: 0, r: 1 },
];

export const anahtar = (h: Hex) => `${h.q},${h.r}`;

export function dunyaya(h: Hex): { x: number; z: number } {
  return { x: KARO_BOYU * Math.sqrt(3) * (h.q + h.r / 2), z: KARO_BOYU * 1.5 * h.r };
}

export function hexe(x: number, z: number): Hex {
  const q = ((Math.sqrt(3) / 3) * x - z / 3) / KARO_BOYU;
  const r = ((2 / 3) * z) / KARO_BOYU;
  // Küp yuvarlama: en büyük hatalı bileşeni diğer ikisinden türet.
  const s = -q - r;
  let rq = Math.round(q), rr = Math.round(r);
  const rs = Math.round(s);
  const dq = Math.abs(rq - q), dr = Math.abs(rr - r), ds = Math.abs(rs - s);
  if (dq > dr && dq > ds) rq = -rr - rs;
  else if (dr > ds) rr = -rq - rs;
  return { q: rq + 0, r: rr + 0 }; // +0: -0'ı 0 yapar
}

export const komsular = (h: Hex): Hex[] => YONLER.map((d) => ({ q: h.q + d.q, r: h.r + d.r }));

export const mesafe = (a: Hex, b: Hex) =>
  (Math.abs(a.q - b.q) + Math.abs(a.r - b.r) + Math.abs(a.q + a.r - b.q - b.r)) / 2;
