import { anahtar, komsular, mesafe, type Hex } from './hex';

/**
 * Karo ızgarasında A*. Dönen yol başlangıcı içermez, hedefi içerir; ulaşılamazsa null.
 * ponytail: açık küme dizide doğrusal taranıyor; köy birkaç yüz karo, yığın gerekmez.
 */
export function yolBul(bas: Hex, hedef: Hex, yuruyebilir: (h: Hex) => boolean, sinir = 2000): Hex[] | null {
  const hk = anahtar(hedef);
  if (anahtar(bas) === hk) return [];
  if (!yuruyebilir(hedef)) return null;
  const g = new Map([[anahtar(bas), 0]]);
  const geldigi = new Map<string, Hex>();
  const acik: { h: Hex; f: number }[] = [{ h: bas, f: mesafe(bas, hedef) }];
  let adim = 0;
  while (acik.length && adim++ < sinir) {
    let en = 0;
    for (let i = 1; i < acik.length; i++) if (acik[i].f < acik[en].f) en = i;
    const { h } = acik.splice(en, 1)[0];
    const k = anahtar(h);
    if (k === hk) {
      const yol: Hex[] = [];
      for (let c: Hex | undefined = h; c && anahtar(c) !== anahtar(bas); c = geldigi.get(anahtar(c))) yol.unshift(c);
      return yol;
    }
    for (const n of komsular(h)) {
      if (!yuruyebilir(n)) continue;
      const nk = anahtar(n), yeniG = g.get(k)! + 1;
      if (yeniG >= (g.get(nk) ?? Infinity)) continue;
      g.set(nk, yeniG);
      geldigi.set(nk, h);
      acik.push({ h: n, f: yeniG + mesafe(n, hedef) });
    }
  }
  return null;
}

/** Karo yürünebilirse kendisi; değilse halka halka genişleyerek en yakın yürünebilir karo. */
export function enYakinYuruyebilir(h: Hex, yuruyebilir: (h: Hex) => boolean, menzil = 4): Hex | null {
  if (yuruyebilir(h)) return h;
  const gorulen = new Set([anahtar(h)]);
  let halka = [h];
  for (let i = 0; i < menzil; i++) {
    const sonraki: Hex[] = [];
    for (const c of halka) for (const n of komsular(c)) {
      if (gorulen.has(anahtar(n))) continue;
      gorulen.add(anahtar(n));
      if (yuruyebilir(n)) return n;
      sonraki.push(n);
    }
    halka = sonraki;
  }
  return null;
}
