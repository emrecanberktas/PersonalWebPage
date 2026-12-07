import { useGLTF } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useMemo } from 'react';
import { Box3, Vector3 } from 'three';
import { mekanlar, type MekanAnahtari } from '../data/site';
import { mekanYerleri } from './data/harita';
import { DUNYA_MODELI, OLCEK } from './Koy';
import { dunyaya } from './logic/hex';

/** Bir modelin (dünya ölçeğinde) tepe yüksekliği. */
export function useYukseklik() {
  const { scene } = useGLTF(DUNYA_MODELI, false);
  return useMemo(() => {
    const y = new Map<string, number>();
    for (const n of scene.children) y.set(n.name, new Box3().setFromObject(n).max.y * OLCEK);
    return (model: string) => y.get(model) ?? 0;
  }, [scene]);
}

/**
 * Tuval içinde: her karede bina tepelerini ekrana izdüşürüp DOM etiketlerini taşır.
 * ponytail: drei <Html> ilk etiketi boş bıraktı (Suspense ile kök zamanlaması); düz DOM + izdüşüm daha az parça.
 */
export function EtiketKonumlari() {
  const yukseklik = useYukseklik();
  const noktalar = useMemo(
    () => mekanYerleri.map((m) => {
      const { x, z } = dunyaya(m.karo);
      return { anahtar: m.anahtar, p: new Vector3(x, yukseklik(m.model) + 0.6, z), son: '' };
    }),
    [yukseklik],
  );
  const v = new Vector3();
  useFrame(({ camera, size }) => {
    for (const n of noktalar) {
      const el = document.getElementById(`etiket-yeri-${n.anahtar}`);
      if (!el) continue;
      v.copy(n.p).project(camera);
      // Yarım piksele yuvarla: kamera durunca etiket de tam durur.
      const x = Math.round(((v.x + 1) / 2) * size.width * 2) / 2;
      const y = Math.round(((1 - v.y) / 2) * size.height * 2) / 2;
      const yeni = v.z > 1 ? 'gizli' : `translate3d(${x}px, ${y}px, 0) translate(-50%, -100%)`;
      if (yeni === n.son) continue;
      n.son = yeni;
      el.hidden = yeni === 'gizli';
      if (!el.hidden) el.style.transform = yeni;
    }
  });
  return null;
}

/**
 * Mekân adları, tuvalin üstünde düz DOM. Karakter kapıya yaklaşınca ya da klavyeyle odaklanınca görünür.
 * Her etiket bir düğme: dokunmatikte ve klavyede mekâna girmenin yolu.
 */
export function Etiketler({ yakin, onSec }: { yakin: MekanAnahtari | null; onSec: (a: MekanAnahtari, klavye: boolean) => void }) {
  return (
    <div className="etiketler">
      {mekanYerleri.map((m) => {
        const bilgi = mekanlar.find((b) => b.anahtar === m.anahtar)!;
        return (
          <div key={m.anahtar} id={`etiket-yeri-${m.anahtar}`} className="etiket-yeri">
            <button
              id={`etiket-${m.anahtar}`}
              className="etiket"
              data-yakin={yakin === m.anahtar || undefined}
              onClick={(e) => onSec(m.anahtar, e.detail === 0)}
            >
              <span className="etiket-ad">{bilgi.ad}</span>
              <span className="etiket-ne">{bilgi.ne}</span>
              <span className="etiket-ipucu" aria-hidden="true"><kbd>E</kbd> ile gir</span>
            </button>
          </div>
        );
      })}
    </div>
  );
}
