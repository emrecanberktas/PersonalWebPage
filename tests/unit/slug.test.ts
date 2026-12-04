import { describe, expect, it } from 'vitest';
import { slugify } from '../../src/lib/slug';

describe('slugify', () => {
  it('Türkçe karakterleri ASCII’ye katlar', () => {
    expect(slugify('Çiçekli Ağaçlar ve Şişe')).toBe('cicekli-agaclar-ve-sise');
    expect(slugify('İstanbul’da Işık Üzüm Öğün')).toBe('istanbulda-isik-uzum-ogun');
  });

  it('boşluk ve noktalamayı tek tireye indirir, uçları kırpar', () => {
    expect(slugify('  React  &  Three.js: notlar!  ')).toBe('react-three-js-notlar');
  });

  it('zaten slug olan metni değiştirmez', () => {
    expect(slugify('masa-basinda-threejs')).toBe('masa-basinda-threejs');
  });

  it('dosya uzantısını ve klasör yolunu atar', () => {
    expect(slugify('yazilar/İlk Yazı.mdx')).toBe('ilk-yazi');
  });
});
