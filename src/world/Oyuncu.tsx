import { useAnimations, useGLTF } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useImperativeHandle, useLayoutEffect, useMemo, useRef, type Ref, type RefObject } from 'react';
import { DirectionalLight, Group } from 'three';
import { clone } from 'three/addons/utils/SkeletonUtils.js';
import { mekanYerleri, yuruyebilir } from './data/harita';
import type { MekanAnahtari } from '../data/site';
import { dunyaya, hexe, mesafe, type Hex } from './logic/hex';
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
  /** Tıklanan dünya noktasına A* ile yürü; yol uzunluğunu döner (0: yol yok). */
  git: (x: number, z: number) => number;
  /** Mekânın kapısına yürü, varınca `varinca`yı çağır (zaten oradaysa hemen). */
  kapiyaGit: (anahtar: MekanAnahtari, varinca: () => void) => void;
  /** Kapıya ışınla (harita). Kamera kısa geçişle gelir; azaltılmış harekette keser. */
  isinla: (anahtar: MekanAnahtari) => void;
  /** Kamerayı bir süre başka bir noktaya çevir (ödül). */
  odakla: (x: number, z: number, saniye: number) => void;
  hex: () => Hex;
}

const azHareket = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const mekanYeri = (a: MekanAnahtari) => mekanYerleri.find((m) => m.anahtar === a)!;

type Durum = 'Idle_A' | 'Walking_A' | 'Running_A';

interface Props {
  api: Ref<OyuncuApi>;
  baslangic: Hex;
  /** Panel açıkken true: oyun girdisi durur. */
  girdiKapali: RefObject<boolean>;
  /** Karakter bir mekânın kapısına yaklaşınca / uzaklaşınca. */
  onYakin: (anahtar: MekanAnahtari | null) => void;
  /** Gölge haritası kenarı (piksel). Performans düşünce küçülür. */
  golgeBoyu: number;
}

export function Oyuncu({ api, baslangic, girdiKapali, onYakin, golgeBoyu }: Props) {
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

  const basla = dunyaya(baslangic);
  const durum = useRef({
    x: basla.x, z: basla.z, aci: Math.PI, yol: [] as Hex[], anim: 'Idle_A' as Durum,
    varinca: null as (() => void) | null,
    yakin: null as MekanAnahtari | null,
    odak: null as { x: number; z: number; kalan: number } | null,
    kameraKes: false,
  });
  const basili = useRef(new Set<string>());
  const yakinBildir = useRef(onYakin);
  yakinBildir.current = onYakin;

  useImperativeHandle(api, () => ({
    git(x, z) {
      const d = durum.current;
      const hedef = enYakinYuruyebilir(hexe(x, z), yuruyebilir);
      d.varinca = null;
      d.yol = (hedef && yolBul(hexe(d.x, d.z), hedef, yuruyebilir)) || [];
      return d.yol.length;
    },
    kapiyaGit(anahtar, varinca) {
      const d = durum.current;
      const yol = yolBul(hexe(d.x, d.z), mekanYeri(anahtar).kapi, yuruyebilir);
      if (!yol) return;
      if (!yol.length) { d.yol = []; d.varinca = null; varinca(); return; }
      d.yol = yol;
      d.varinca = varinca;
    },
    isinla(anahtar) {
      const d = durum.current, m = mekanYeri(anahtar);
      const k = dunyaya(m.kapi), b = dunyaya(m.karo);
      Object.assign(d, { x: k.x, z: k.z, yol: [], varinca: null, aci: Math.atan2(b.x - k.x, b.z - k.z), kameraKes: azHareket() });
    },
    odakla(x, z, saniye) {
      const d = durum.current;
      d.odak = { x, z, kalan: saniye };
      d.kameraKes = azHareket();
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

  // Boyut değişince eski gölge haritasını at; three yeni boyutla yeniden kurar.
  useEffect(() => {
    const g = gunes.current.shadow;
    g.mapSize.set(golgeBoyu, golgeBoyu);
    g.map?.dispose();
    g.map = null;
  }, [golgeBoyu]);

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
    if (girdiKapali.current) { tus.clear(); d.yol = []; d.varinca = null; }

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
      if (mes <= hiz * dt) {
        d.x = h.x; d.z = h.z; d.yol.shift();
        if (!d.yol.length && d.varinca) { const f = d.varinca; d.varinca = null; f(); }
      }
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

    const h = hexe(d.x, d.z);
    const yakin = mekanYerleri.find((m) => mesafe(h, m.kapi) <= 1)?.anahtar ?? null;
    if (yakin !== d.yakin) { d.yakin = yakin; yakinBildir.current(yakin); }

    // Kare hızından bağımsız yumuşak takip. Odak varsa (ödül) oraya bakar.
    if (d.odak && (d.odak.kalan -= dt) <= 0) { d.odak = null; d.kameraKes = azHareket(); }
    const hx = d.odak?.x ?? d.x, hz = d.odak?.z ?? d.z;
    const k = d.kameraKes ? 1 : 1 - Math.exp(-dt * 5);
    d.kameraKes = false;
    camera.position.x = yaklas(camera.position.x, hx + KAMERA_OFSET.x, k);
    camera.position.y = yaklas(camera.position.y, KAMERA_OFSET.y, k);
    camera.position.z = yaklas(camera.position.z, hz + KAMERA_OFSET.z, k);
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

/** Üstel yaklaşma; hedefe çok yakınsa oturt ki kamera (ve etiketler) sonsuza dek kıpırdamasın. */
const yaklas = (a: number, b: number, k: number) => (Math.abs(b - a) < 1e-3 ? b : a + (b - a) * k);

function yumusakAci(su: number, hedef: number, dt: number) {
  let fark = hedef - su;
  fark = Math.atan2(Math.sin(fark), Math.cos(fark)); // en kısa yön
  return su + fark * (1 - Math.exp(-dt * 14));
}

useGLTF.preload(KARAKTER_MODELI, false);
