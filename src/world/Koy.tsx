import { useGLTF } from '@react-three/drei';
import type { ThreeEvent } from '@react-three/fiber';
import { useMemo } from 'react';
import { Euler, InstancedMesh, Matrix4, Mesh, Quaternion, Vector3 } from 'three';
import type { MekanAnahtari } from '../data/site';
import { binalar, karolar, mekanYerleri, susler, type Yerlesim } from './data/harita';
import { dunyaya } from './logic/hex';

export const DUNYA_MODELI = '/models/world.glb';
export const OLCEK = 2; // oyuncak oranı: dünya ×2, karakter ×1

function matris(y: Yerlesim) {
  const { x, z } = dunyaya(y);
  const s = OLCEK * (y.olcek ?? 1);
  return new Matrix4().compose(
    new Vector3(x + (y.dx ?? 0), 0, z + (y.dz ?? 0)),
    new Quaternion().setFromEuler(new Euler(0, ((y.yon ?? 0) * Math.PI) / 3, 0)),
    new Vector3(s, s, s),
  );
}

/**
 * Köyün tamamı: her model için, içindeki her mesh bir InstancedMesh.
 * Böylece çizim çağrısı yerleşim sayısından değil farklı mesh sayısından gelir (~35).
 */
export function Koy({ onZemin, onBina }: {
  onZemin: (e: ThreeEvent<MouseEvent>) => void;
  onBina: (anahtar: MekanAnahtari) => void;
}) {
  const { scene } = useGLTF(DUNYA_MODELI, false);

  const parcalar = useMemo(() => {
    scene.updateMatrixWorld(true);
    const kokler = new Map(scene.children.map((n) => [n.name, n]));
    const gruplar = new Map<string, { yerler: Yerlesim[]; karo: boolean }>();
    for (const [liste, karo] of [[karolar, true], [binalar, false], [susler, false]] as const) {
      for (const y of liste) {
        const g = gruplar.get(y.model) ?? { yerler: [], karo };
        g.yerler.push(y);
        gruplar.set(y.model, g);
      }
    }
    const sonuc: { im: InstancedMesh; mekan?: MekanAnahtari }[] = [];
    for (const [model, { yerler, karo }] of gruplar) {
      const kok = kokler.get(model);
      if (!kok) {
        console.warn(`world.glb içinde model yok: ${model}`);
        continue;
      }
      kok.traverse((o) => {
        if (!(o instanceof Mesh)) return;
        const im = new InstancedMesh(o.geometry, o.material, yerler.length);
        const m = new Matrix4();
        yerler.forEach((y, i) => im.setMatrixAt(i, m.multiplyMatrices(matris(y), o.matrixWorld)));
        im.computeBoundingSphere();
        im.receiveShadow = true;
        im.castShadow = !karo;
        im.name = model;
        sonuc.push({ im, mekan: mekanYerleri.find((m) => m.model === model)?.anahtar });
      });
    }
    return sonuc;
  }, [scene]);

  return (
    <>
      {parcalar.map(({ im, mekan }) => (
        <primitive
          key={im.uuid}
          object={im}
          onClick={mekan && ((e: ThreeEvent<MouseEvent>) => { e.stopPropagation(); onBina(mekan); })}
          onPointerOver={mekan && (() => (document.body.style.cursor = 'pointer'))}
          onPointerOut={mekan && (() => (document.body.style.cursor = ''))}
        />
      ))}
      {/* Tıklanan yer: karoların üst yüzü y=0'da. Görünmez ama ışın çarpar. */}
      <mesh rotation-x={-Math.PI / 2} onClick={onZemin}>
        <planeGeometry args={[200, 200]} />
        <meshBasicMaterial visible={false} />
      </mesh>
    </>
  );
}

useGLTF.preload(DUNYA_MODELI, false);
