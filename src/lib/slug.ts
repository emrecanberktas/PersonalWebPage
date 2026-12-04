const TR: Record<string, string> = {
  ç: 'c', Ç: 'c', ğ: 'g', Ğ: 'g', ı: 'i', I: 'i', İ: 'i', ö: 'o', Ö: 'o', ş: 's', Ş: 's', ü: 'u', Ü: 'u',
};

/** Dosya adı ya da başlıktan URL'de kullanılacak ASCII slug üretir. */
export function slugify(input: string): string {
  const base = input.split(/[\\/]/).pop() ?? input;
  return base
    .replace(/\.(mdx?|ya?ml|json)$/i, '')
    .replace(/[çÇğĞıIİöÖşŞüÜ]/g, (ch) => TR[ch] ?? ch)
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}
