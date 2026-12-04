const tarihBicimi = new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

export function tarihYaz(tarih: Date): string {
  return tarihBicimi.format(tarih);
}

/** Markdown gövdesinden tahmini okuma süresi (dakika). Kod blokları sayılmaz. */
export function okumaSuresi(govde: string): number {
  const metin = govde
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`[^`]*`/g, ' ')
    .replace(/[#>*_\-[\]()!]/g, ' ');
  const kelime = metin.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(kelime / 200));
}
