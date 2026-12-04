import { okumaSuresi } from './format';

/** Dünyanın mekân panellerinde gösterdiği bir öğe. Tam metin yok; okuma paneli `parca`yı fetch eder. */
export interface IndeksOgesi {
  slug: string;
  baslik: string;
  ozet: string;
  tarih: string;
  ek: string;
  parca: string;
  kalici: string;
  kaynak?: string;
}

export interface YetenekGrubu {
  kategori: string;
  ogeler: { ad: string; seviye: number; yil: number; not?: string }[];
}

export interface DunyaIndeksi {
  yazilar: IndeksOgesi[];
  okuma: IndeksOgesi[];
  projeler: IndeksOgesi[];
  yetenekler: YetenekGrubu[];
}

interface Girdi {
  yazilar: { id: string; body?: string; data: { baslik: string; ozet: string; tarih: Date } }[];
  okuma: { id: string; data: { baslik: string; ozet: string; yazar: string; kaynak: string; okumaTarihi: Date } }[];
  projeler: { id: string; data: { baslik: string; ozet: string; rol: string; tarih: Date } }[];
  yetenekler: { kategori: string; ogeler: { id: string; data: { ad: string; seviye: number; yil: number; not?: string } }[] }[];
}

const gun = (d: Date) => d.toISOString().slice(0, 10);
const yollar = (koleksiyon: string, slug: string) => ({
  parca: `/parca/${koleksiyon}/${slug}`,
  kalici: `/${koleksiyon}/${slug}`,
});

export function dunyaIndeksi(g: Girdi): DunyaIndeksi {
  return {
    yazilar: g.yazilar.map((y) => ({
      slug: y.id, baslik: y.data.baslik, ozet: y.data.ozet, tarih: gun(y.data.tarih),
      ek: `${okumaSuresi(y.body ?? '')} dk okuma`, ...yollar('yazilar', y.id),
    })),
    okuma: g.okuma.map((o) => ({
      slug: o.id, baslik: o.data.baslik, ozet: o.data.ozet, tarih: gun(o.data.okumaTarihi),
      ek: o.data.yazar, kaynak: o.data.kaynak, ...yollar('okuma', o.id),
    })),
    projeler: g.projeler.map((p) => ({
      slug: p.id, baslik: p.data.baslik, ozet: p.data.ozet, tarih: gun(p.data.tarih),
      ek: p.data.rol, ...yollar('projeler', p.id),
    })),
    yetenekler: g.yetenekler.map((grup) => ({
      kategori: grup.kategori,
      ogeler: grup.ogeler.map(({ data }) => ({ ad: data.ad, seviye: data.seviye, yil: data.yil, ...(data.not ? { not: data.not } : {}) })),
    })),
  };
}
