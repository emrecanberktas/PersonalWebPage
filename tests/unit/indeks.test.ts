import { describe, expect, it } from 'vitest';
import { dunyaIndeksi } from '../../src/lib/indeks';

const tarih = new Date('2026-12-04T00:00:00Z');

describe('dunyaIndeksi', () => {
  const indeks = dunyaIndeksi({
    yazilar: [{ id: 'a', body: 'kelime '.repeat(450), data: { baslik: 'A', ozet: 'oz', tarih, etiketler: ['x'] } }],
    okuma: [{ id: 'o', data: { baslik: 'O', ozet: 'oz', yazar: 'Y', kaynak: 'https://ornek.dev/yazi', okumaTarihi: tarih } }],
    projeler: [{ id: 'p', data: { baslik: 'P', ozet: 'oz', rol: 'R', tarih, teknolojiler: ['TS'] } }],
    yetenekler: [{ kategori: 'Frontend', ogeler: [{ id: 'react', data: { ad: 'React', seviye: 5, yil: 6 } }] }],
  });

  it('her öğe için panelin ihtiyaç duyduğu alanları ve parça yolunu verir', () => {
    expect(indeks.yazilar[0]).toEqual({
      slug: 'a', baslik: 'A', ozet: 'oz', tarih: '2026-12-04', ek: '3 dk okuma',
      parca: '/parca/yazilar/a', kalici: '/yazilar/a',
    });
    expect(indeks.okuma[0]).toMatchObject({ ek: 'Y', parca: '/parca/okuma/o', kalici: '/okuma/o', kaynak: 'https://ornek.dev/yazi' });
    expect(indeks.projeler[0]).toMatchObject({ ek: 'R', parca: '/parca/projeler/p', kalici: '/projeler/p' });
  });

  it('yetenekleri gruplu ve sade verir', () => {
    expect(indeks.yetenekler).toEqual([{ kategori: 'Frontend', ogeler: [{ ad: 'React', seviye: 5, yil: 6 }] }]);
  });

  it('tam metni içermez', () => {
    expect(JSON.stringify(indeks)).not.toContain('kelime kelime');
  });
});
