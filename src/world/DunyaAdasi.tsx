import { lazy, Suspense, useEffect, useState } from 'react';

// 3B paket (~270 KB gz) ayrı parça; indirilemezse yükleme ekranı kalkar, dizin görünür kalır.
const World = lazy(() =>
  import('./World').catch((e) => {
    console.error('Dünya paketi indirilemedi, dizin gösteriliyor.', e);
    document.documentElement.classList.add('dunya-yok');
    return { default: () => null };
  }),
);

/** İlk kare boyansın, sonra dünyayı indir ve çalıştır: ağır iş ilk boyamayı geciktirmesin. */
export default function DunyaAdasi() {
  const [basla, setBasla] = useState(false);
  useEffect(() => {
    let t = 0;
    const r = requestAnimationFrame(() => (t = window.setTimeout(() => setBasla(true))));
    return () => { cancelAnimationFrame(r); clearTimeout(t); };
  }, []);
  return basla ? <Suspense fallback={null}><World /></Suspense> : null;
}
