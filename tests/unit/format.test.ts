import { describe, expect, it } from 'vitest';
import { okumaSuresi, tarihYaz } from '../../src/lib/format';

describe('okumaSuresi', () => {
  it('dakikada ~200 kelimeye göre yukarı yuvarlar, en az 1', () => {
    expect(okumaSuresi('')).toBe(1);
    expect(okumaSuresi('kelime '.repeat(199))).toBe(1);
    expect(okumaSuresi('kelime '.repeat(201))).toBe(2);
  });

  it('kod bloklarını ve markdown işaretlerini saymaz', () => {
    const md = '# Başlık\n\n```ts\n' + 'x '.repeat(500) + '\n```\n\nüç kelime burada';
    expect(okumaSuresi(md)).toBe(1);
  });
});

describe('tarihYaz', () => {
  it('Türkçe uzun tarih biçimi', () => {
    expect(tarihYaz(new Date('2026-12-04T00:00:00Z'))).toBe('4 Aralık 2026');
  });
});
