import { useGLTF } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import type { Group } from 'three';
import { mekanYerleri } from './data/harita';
import { useYukseklik } from './Etiketler';
import { DUNYA_MODELI, OLCEK } from './Koy';
import { dunyaya } from './logic/hex';

const SURE = 1.6; // sancağın yükselişi, sn
const ODAK = 2.6; // kameranın kalede kaldığı süre, sn

/**
 * Ödül: dört mekân keşfedilince kalenin burcunda sancak yükselir.
 * `tamam` sayfa açılırken zaten tamamsa sancak baştan yukarıda durur.
 * `tetik` artınca yükseliş başlar; bitince `onBitti`.
 */
export function Sancak({ tamam, tetik, odakla, onBitti }: {
  tamam: boolean;
  tetik: number;
  odakla: (x: number, z: number, sn: number) => void;
  onBitti: () => void;
}) {
  const { scene } = useGLTF(DUNYA_MODELI, false);
  const bayrak = useMemo(() => scene.getObjectByName('flag_blue')!.clone(), [scene]);
  const kale = mekanYerleri.find((m) => m.anahtar === 'projeler')!;
  const { x, z } = dunyaya(kale.karo);
  const tepe = useYukseklik()(kale.model);
  const yer = useRef<Group>(null!);
  const ilerleme = useRef(tamam ? 1 : 0);
  const kosuyor = useRef(false);
  const bitti = useRef(onBitti);
  bitti.current = onBitti;

  useEffect(() => {
    if (!tetik) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      // Azaltılmış hareket: kamera gezmez, sancak doğrudan yerinde.
      ilerleme.current = 1;
      bitti.current();
      return;
    }
    ilerleme.current = 0;
    kosuyor.current = true;
    odakla(x, z, ODAK);
    const t = setTimeout(() => bitti.current(), ODAK * 1000);
    return () => clearTimeout(t);
  }, [tetik, odakla, x, z]);

  useFrame((_, dt) => {
    if (kosuyor.current) {
      ilerleme.current = Math.min(1, ilerleme.current + dt / SURE);
      if (ilerleme.current === 1) kosuyor.current = false;
    }
    const p = 1 - (1 - ilerleme.current) ** 3; // ease-out
    yer.current.visible = ilerleme.current > 0;
    yer.current.position.y = tepe - 1.2 + p * 1.4;
  });

  return (
    <group ref={yer} position={[x, tepe, z]} scale={OLCEK}>
      <primitive object={bayrak} />
    </group>
  );
}
