import { describe, expect, it } from 'vitest';
import { anahtar, mesafe, type Hex } from './hex';
import { enYakinYuruyebilir, yolBul } from './yol';

// 0..4 x 0..4 bir alan; (2,0)..(2,3) duvar, (2,4) açık.
const duvar = new Set(['2,0', '2,1', '2,2', '2,3']);
const alanda = (h: Hex) => h.q >= 0 && h.q <= 4 && h.r >= 0 && h.r <= 4;
const yuruyebilir = (h: Hex) => alanda(h) && !duvar.has(anahtar(h));

describe('yolBul', () => {
  it('düz yolda en kısa yolu verir; başlangıç hariç, hedef dahil', () => {
    const yol = yolBul({ q: 0, r: 0 }, { q: 1, r: 0 }, yuruyebilir);
    expect(yol).toEqual([{ q: 1, r: 0 }]);
  });

  it('engelin etrafından dolaşır; her adım komşu ve yürünebilir', () => {
    const yol = yolBul({ q: 0, r: 0 }, { q: 4, r: 0 }, yuruyebilir)!;
    expect(yol.at(-1)).toEqual({ q: 4, r: 0 });
    let onceki: Hex = { q: 0, r: 0 };
    for (const h of yol) {
      expect(mesafe(onceki, h)).toBe(1);
      expect(yuruyebilir(h)).toBe(true);
      onceki = h;
    }
  });

  it('ulaşılamaz hedefte null döner', () => {
    expect(yolBul({ q: 0, r: 0 }, { q: 2, r: 1 }, yuruyebilir)).toBeNull();
    const kapali = (h: Hex) => yuruyebilir(h) && h.r !== 4;
    expect(yolBul({ q: 0, r: 0 }, { q: 4, r: 0 }, kapali)).toBeNull();
  });

  it('başlangıç hedefse boş yol', () => {
    expect(yolBul({ q: 1, r: 1 }, { q: 1, r: 1 }, yuruyebilir)).toEqual([]);
  });
});

describe('enYakinYuruyebilir', () => {
  it('yürünebilir karoyu olduğu gibi verir', () => {
    expect(enYakinYuruyebilir({ q: 1, r: 1 }, yuruyebilir)).toEqual({ q: 1, r: 1 });
  });

  it('engelli karoda en yakın yürünebilir komşuyu verir', () => {
    const h = enYakinYuruyebilir({ q: 2, r: 1 }, yuruyebilir)!;
    expect(mesafe(h, { q: 2, r: 1 })).toBe(1);
    expect(yuruyebilir(h)).toBe(true);
  });

  it('menzilde yoksa null', () => {
    expect(enYakinYuruyebilir({ q: 50, r: 50 }, yuruyebilir, 3)).toBeNull();
  });
});
