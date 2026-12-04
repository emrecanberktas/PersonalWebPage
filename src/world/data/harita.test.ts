import { describe, expect, it } from 'vitest';
import { anahtar } from '../logic/hex';
import { yolBul } from '../logic/yol';
import { BASLANGIC, karolar, mekanYerleri, susler, yuruyebilir } from './harita';

describe('harita', () => {
  it('her mekânın kapısına başlangıçtan yürünebilir', () => {
    expect(yuruyebilir(BASLANGIC)).toBe(true);
    for (const m of mekanYerleri) {
      expect(yuruyebilir(m.karo), m.anahtar).toBe(false);
      expect(yolBul(BASLANGIC, m.kapi, yuruyebilir), m.anahtar).not.toBeNull();
    }
  });

  it('her karo bir kez tanımlı, her süs bir karonun üstünde', () => {
    const k = karolar.map(anahtar);
    expect(new Set(k).size).toBe(k.length);
    const set = new Set(k);
    for (const s of susler) expect(set.has(anahtar(s)), s.model).toBe(true);
  });
});
