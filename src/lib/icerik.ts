import { getCollection, type CollectionEntry } from 'astro:content';

const yeniden = (a: { data: { tarih: Date } }, b: { data: { tarih: Date } }) =>
  b.data.tarih.getTime() - a.data.tarih.getTime();

/** Yayındaki yazılar (taslaklar yalnız geliştirmede), yeniden eskiye. */
export async function yazilar(): Promise<CollectionEntry<'yazilar'>[]> {
  const hepsi = await getCollection('yazilar', ({ data }) => import.meta.env.DEV || !data.taslak);
  return hepsi.sort(yeniden);
}

export async function okumalar(): Promise<CollectionEntry<'okuma'>[]> {
  const hepsi = await getCollection('okuma');
  return hepsi.sort((a, b) => b.data.okumaTarihi.getTime() - a.data.okumaTarihi.getTime());
}

export async function projeler(): Promise<CollectionEntry<'projeler'>[]> {
  const hepsi = await getCollection('projeler');
  return hepsi.sort((a, b) => a.data.sira - b.data.sira || yeniden(a, b));
}

export const KATEGORILER = ['Frontend', 'Mobil', 'Backend', 'Araçlar'] as const;

export async function yetenekler() {
  const hepsi = await getCollection('yetenekler');
  return KATEGORILER.map((kategori) => ({
    kategori,
    ogeler: hepsi
      .filter((y) => y.data.kategori === kategori)
      .sort((a, b) => b.data.seviye - a.data.seviye || b.data.yil - a.data.yil),
  })).filter((g) => g.ogeler.length > 0);
}
