import { describe, expect, it } from 'vitest';
import { KARO_BOYU, anahtar, dunyaya, komsular, mesafe, hexe } from './hex';

describe('hex', () => {
  it('oyuncak ölçeğinde karo 4 geniş, 4,62 derin', () => {
    expect(Math.sqrt(3) * KARO_BOYU).toBeCloseTo(4, 5);
    expect(2 * KARO_BOYU).toBeCloseTo(4.6188, 3);
  });

  it('merkezden doğuya bir karo x ekseninde 4 birim', () => {
    expect(dunyaya({ q: 1, r: 0 })).toEqual({ x: expect.closeTo(4, 5), z: 0 });
    expect(dunyaya({ q: 0, r: 1 }).z).toBeCloseTo(1.5 * KARO_BOYU, 5);
  });

  it('dünya → hex gidiş-dönüş tutarlı, karo içindeki nokta aynı karoya yuvarlanır', () => {
    for (const h of [{ q: 0, r: 0 }, { q: 3, r: -2 }, { q: -4, r: 5 }]) {
      const { x, z } = dunyaya(h);
      expect(hexe(x, z)).toEqual(h);
      expect(hexe(x + 1.2, z - 0.9)).toEqual(h);
    }
  });

  it('altı komşu, hepsi 1 uzakta', () => {
    const k = komsular({ q: 2, r: -1 });
    expect(k).toHaveLength(6);
    expect(new Set(k.map(anahtar)).size).toBe(6);
    for (const n of k) expect(mesafe({ q: 2, r: -1 }, n)).toBe(1);
  });

  it('mesafe eksen koordinatında doğru', () => {
    expect(mesafe({ q: 0, r: 0 }, { q: 3, r: -1 })).toBe(3);
    expect(mesafe({ q: -2, r: 2 }, { q: 2, r: -2 })).toBe(4);
  });
});
