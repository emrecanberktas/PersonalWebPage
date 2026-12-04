// TODO: gerçek bilgilerle değiştir. Şimdilik yer tutucu.
export const site = {
  ad: 'Kâtibin Köyü',
  sahip: 'Site sahibi',
  aciklama: 'Bir frontend geliştiricinin içinde yürünebilen orta çağ köyü: yazılar, okuma notları, yetenekler ve projeler.',
  iletisim: [
    { ad: 'E-posta', url: 'mailto:ornek@example.com', gorunen: 'ornek@example.com' },
    { ad: 'GitHub', url: 'https://github.com/ornek', gorunen: 'github.com/ornek' },
    { ad: 'LinkedIn', url: 'https://www.linkedin.com/in/ornek', gorunen: 'linkedin.com/in/ornek' },
  ],
} as const;

/** Dört mekân: dünyadaki yer ↔ düz sayfa eşleşmesi. Dünya da bunu kullanır. */
export const mekanlar = [
  { anahtar: 'yazilar', ad: 'Kütüphane Kulesi', ne: 'Yazdığım bloglar', kisa: 'Yazılar', yol: '/yazilar' },
  { anahtar: 'okuma', ad: 'Han', ne: 'Okuduğum yazılar', kisa: 'Okuma notları', yol: '/okuma' },
  { anahtar: 'yetenekler', ad: 'Demirhane', ne: 'Yeteneklerim', kisa: 'Yetenekler', yol: '/yetenekler' },
  { anahtar: 'projeler', ad: 'Kale', ne: 'Projelerim', kisa: 'Projeler', yol: '/projeler' },
] as const;

export type MekanAnahtari = (typeof mekanlar)[number]['anahtar'];
