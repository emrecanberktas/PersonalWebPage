import { useAnimations, useGLTF } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useImperativeHandle, useLayoutEffect, useMemo, useRef, type Ref } from 'react';
import { DirectionalLight, Group } from 'three';
import { clone } from 'three/addons/utils/SkeletonUtils.js';
import { BASLANGIC, yuruyebilir } from './data/harita';
import { dunyaya, hexe, type Hex } from './logic/hex';
import { enYakinYuruyebilir, yolBul } from './logic/yol';

export const KARAKTER_MODELI = '/models/character.glb';

const YURUYUS = 4.5; // birim/sn
const KOSU = 9;
const GECIS = 0.2; // animasyon crossfade, sn
// Kamera: karakterin güneyinden, hafif yandan, ~45° yukarıdan.
const KAMERA_ACI = 0.35; // yatay sapma (radyan)
const KAMERA_UZAKLIK = 26;
const KAMERA_EGIM = Math.PI / 4;
const KAMERA_OFSET = {
  x: Math.sin(KAMERA_ACI) * Math.cos(KAMERA_EGIM) * KAMERA_UZAKLIK,
  y: Math.sin(KAMERA_EGIM) * KAMERA_UZAKLIK,
  z: Math.cos(KAMERA_ACI) * Math.cos(KAMERA_EGIM) * KAMERA_UZAKLIK,
};
// Ekranın "yukarısı" ve "sağı" dünyada.
const ILERI = { x: -Math.sin(KAMERA_ACI), z: -Math.cos(KAMERA_ACI) };
const SAG = { x: Math.cos(KAMERA_ACI), z: -Math.sin(KAMERA_ACI) };

const TUSLAR: Record<string, [number, number]> = {
  KeyW: [0, 1], ArrowUp: [0, 1], KeyS: [0, -1], ArrowDown: [0, -1],
  KeyA: [-1, 0], ArrowLeft: [-1, 0], KeyD: [1, 0], ArrowRight: [1, 0],
};

export interface OyuncuApi {
  /** Tıklanan dünya noktasına A* ile yürü. */
  git: (x: number, z: number) => number;
  hex: () => Hex;
}

type Durum = 'Idle_A' | 'Walking_A' | 'Running_A';

export function Oyuncu({ api }: { api: Ref<OyuncuApi> }) {
  const { scene, animations } = useGLTF(KARAKTER_MODELI, false);
  const model = useMemo(() => {
    const m = clone(scene);
    m.traverse((o) => { o.castShadow = true; });
    return m;
  }, [scene]);
  const kok = useRef<Group>(null!);
  const gunes = useRef<DirectionalLight>(null!);
  const { actions } = useAnimations(animations, kok);
  const camera = useThree((s) => s.camera);

  const basla = dunyaya(BASLANGIC);
  const durum = useRef({ x: basla.x, z: basla.z, aci: Math.PI, yol: [] as Hex[], anim: 'Idle_A' as Durum });
  const basili = useRef(new Set<string>());

  useImperativeHandle(api, () => ({
    git(x, z) {
      const d = durum.current;
      const hedef = enYakinYuruyebilir(hexe(x, z), yuruyebilir);
      d.yol = (hedef && yolBul(hexe(d.x, d.z), hedef, yuruyebilir)) || [];
      return d.yol.length;
    },
    hex: () => hexe(durum.current.x, durum.current.z),
  }));

  useEffect(() => {
    const bas = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLElement && e.target.closest('input, textarea, [role=dialog]')) return;
      if (e.code in TUSLAR || e.key === 'Shift') basili.current.add(e.code in TUSLAR ? e.code : 'Shift');
      if (e.code in TUSLAR) e.preventDefault(); // ok tuşları sayfayı kaydırmasın
    };
    const birak = (e: KeyboardEvent) => basili.current.delete(e.code in TUSLAR ? e.code : e.key === 'Shift' ? 'Shift' : '');
    const temizle = () => basili.current.clear();
    addEventListener('keydown', bas);
    addEventListener('keyup', birak);
    addEventListener('blur', temizle);
    return () => {
      removeEventListener('keydown', bas);
      removeEventListener('keyup', birak);
      removeEventListener('blur', temizle);
    };
  }, []);

  useEffect(() => {
    actions.Idle_A?.play();
  }, [actions]);

  // İlk karede kamerayı yerine koy; ortadan kayarak gelmesin.
  useLayoutEffect(() => {
    const d = durum.current;
    camera.position.set(d.x + KAMERA_OFSET.x, KAMERA_OFSET.y, d.z + KAMERA_OFSET.z);
    camera.lookAt(d.x, 1, d.z);
  }, [camera]);

  useFrame((_, ham) => {
    const dt = Math.min(ham, 0.1);
    const d = durum.current;
    const tus = basili.current;

    let gx = 0, gz = 0;
    for (const k of tus) {
      const t = TUSLAR[k];
      if (!t) continue;
      gx += SAG.x * t[0] + ILERI.x * t[1];
      gz += SAG.z * t[0] + ILERI.z * t[1];
    }
    let hiz = 0;
    if (gx || gz) {
      d.yol = [];
      const u = Math.hypot(gx, gz);
      hiz = tus.has('Shift') ? KOSU : YURUYUS;
      const nx = d.x + (gx / u) * hiz * dt, nz = d.z + (gz / u) * hiz * dt;
      // Karo bazlı çarpışma; engelde duvar boyunca kaysın diye eksenleri ayrı dene.
      if (yuruyebilir(hexe(nx, nz))) { d.x = nx; d.z = nz; }
      else if (yuruyebilir(hexe(nx, d.z))) d.x = nx;
      else if (yuruyebilir(hexe(d.x, nz))) d.z = nz;
      else hiz = 0;
      d.aci = yumusakAci(d.aci, Math.atan2(gx, gz), dt);
    } else if (d.yol.length) {
      hiz = d.yol.length >= 4 ? KOSU : YURUYUS;
      const h = dunyaya(d.yol[0]);
      const dx = h.x - d.x, dz = h.z - d.z, mes = Math.hypot(dx, dz);
      if (mes <= hiz * dt) { d.x = h.x; d.z = h.z; d.yol.shift(); }
      else { d.x += (dx / mes) * hiz * dt; d.z += (dz / mes) * hiz * dt; }
      if (mes > 0.01) d.aci = yumusakAci(d.aci, Math.atan2(dx, dz), dt);
    }

    const yeni: Durum = hiz === 0 ? 'Idle_A' : hiz > YURUYUS ? 'Running_A' : 'Walking_A';
    if (yeni !== d.anim) {
      actions[yeni]?.reset().fadeIn(GECIS).play();
      actions[d.anim]?.fadeOut(GECIS);
      d.anim = yeni;
    }

    kok.current.position.set(d.x, 0, d.z);
    kok.current.rotation.y = d.aci;

    // Kare hızından bağımsız yumuşak takip.
    const k = 1 - Math.exp(-dt * 5);
    camera.position.x += (d.x + KAMERA_OFSET.x - camera.position.x) * k;
    camera.position.y += (KAMERA_OFSET.y - camera.position.y) * k;
    camera.position.z += (d.z + KAMERA_OFSET.z - camera.position.z) * k;
    camera.lookAt(camera.position.x - KAMERA_OFSET.x, 1, camera.position.z - KAMERA_OFSET.z);

    // Güneş karakterle gezer; küçük gölge kutusu yeter.
    gunes.current.position.set(d.x + 10, 22, d.z + 8);
    gunes.current.target.position.set(d.x, 0, d.z);
    gunes.current.target.updateMatrixWorld();
  });

  return (
    <>
      <group ref={kok}>
        <primitive object={model} />
      </group>
      <directionalLight
        ref={gunes}
        intensity={1.7}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-30}
        shadow-camera-right={30}
        shadow-camera-top={30}
        shadow-camera-bottom={-30}
        shadow-camera-far={80}
        shadow-bias={-0.0005}
      />
    </>
  );
}

function yumusakAci(su: number, hedef: number, dt: number) {
  let fark = hedef - su;
  fark = Math.atan2(Math.sin(fark), Math.cos(fark)); // en kısa yön
  return su + fark * (1 - Math.exp(-dt * 14));
}

useGLTF.preload(KARAKTER_MODELI, false);
