import { mekanlar, type MekanAnahtari } from '../../data/site';

/** Sürümlü: biçim değişirse v2'ye geç, eski veri yok sayılır. */
export const ILERLEME_ANAHTARI = 'koy-kesif-v1';

type Depo = Pick<Storage, 'getItem' | 'setItem'>;
const GECERLI = new Set<string>(mekanlar.map((m) => m.anahtar));

/** Keşfedilen mekânlar. Bozuk, yabancı ya da erişilemeyen depoda boş küme. */
export function oku(depo: Depo | undefined): Set<MekanAnahtari> {
  try {
    const veri: unknown = JSON.parse(depo?.getItem(ILERLEME_ANAHTARI) ?? '[]');
    if (!Array.isArray(veri)) return new Set();
    return new Set(veri.filter((a): a is MekanAnahtari => typeof a === 'string' && GECERLI.has(a)));
  } catch {
    return new Set();
  }
}

/** Mekânı keşfedildi say. `yeniTamamlandi` yalnız dördüncü farklı mekânın açıldığı anda true. */
export function isaretle(depo: Depo | undefined, anahtar: MekanAnahtari) {
  const kesfedilen = oku(depo);
  const onceTamam = kesfedilen.size === GECERLI.size;
  kesfedilen.add(anahtar);
  try {
    depo?.setItem(ILERLEME_ANAHTARI, JSON.stringify([...kesfedilen]));
  } catch {
    // Depo dolu ya da kapalı: bu oturumda ilerleme yine sayılır, kalıcı olmaz.
  }
  return { kesfedilen, yeniTamamlandi: !onceTamam && kesfedilen.size === GECERLI.size };
}
