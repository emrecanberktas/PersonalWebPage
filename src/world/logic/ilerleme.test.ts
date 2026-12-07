import { describe, expect, it } from 'vitest';
import { ILERLEME_ANAHTARI, isaretle, oku } from './ilerleme';

class Depo {
  veri = new Map<string, string>();
  getItem(k: string) { return this.veri.get(k) ?? null; }
  setItem(k: string, v: string) { this.veri.set(k, v); }
}

describe('ilerleme', () => {
  it('boş depoda hiçbir mekân keşfedilmemiş', () => {
    expect(oku(new Depo()).size).toBe(0);
  });

  it('işaretlenen mekân kalıcı; tekrar işaretlemek bir şey değiştirmez', () => {
    const d = new Depo();
    expect(isaretle(d, 'okuma')).toEqual({ kesfedilen: new Set(['okuma']), yeniTamamlandi: false });
    expect(oku(d)).toEqual(new Set(['okuma']));
    expect(isaretle(d, 'okuma').kesfedilen.size).toBe(1);
  });

  it('dördüncü farklı mekânda bir kez tamamlandı der', () => {
    const d = new Depo();
    isaretle(d, 'okuma');
    isaretle(d, 'yazilar');
    isaretle(d, 'projeler');
    expect(isaretle(d, 'yetenekler').yeniTamamlandi).toBe(true);
    expect(isaretle(d, 'okuma').yeniTamamlandi).toBe(false);
  });

  it('bozuk ya da yabancı veride sıfırdan başlar, bilinmeyen anahtarları atar', () => {
    const d = new Depo();
    d.setItem(ILERLEME_ANAHTARI, '{bozuk');
    expect(oku(d).size).toBe(0);
    d.setItem(ILERLEME_ANAHTARI, JSON.stringify(['okuma', 'hazine', 3]));
    expect(oku(d)).toEqual(new Set(['okuma']));
    d.setItem(ILERLEME_ANAHTARI, JSON.stringify({ okuma: true }));
    expect(oku(d).size).toBe(0);
  });

  it('depo yoksa ya da hata atarsa çökmez', () => {
    expect(oku(undefined).size).toBe(0);
    const kirik = { getItem() { throw new Error('gizli mod'); }, setItem() { throw new Error('dolu'); } };
    expect(oku(kirik).size).toBe(0);
    expect(isaretle(kirik, 'okuma').kesfedilen).toEqual(new Set(['okuma']));
  });
});
