import { PerformanceMonitor, useProgress } from '@react-three/drei';
import { Canvas, useThree } from '@react-three/fiber';
import { Component, Suspense, useCallback, useEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
import { mekanlar, type MekanAnahtari } from '../data/site';
import { BASLANGIC, mekanYerleri } from './data/harita';
import { EtiketKonumlari, Etiketler } from './Etiketler';
import { Hud } from './Hud';
import { Koy } from './Koy';
import { isaretle, oku } from './logic/ilerleme';
import type { Hex } from './logic/hex';
import { indeksAl, MekanPaneli, type Panel } from './MekanPaneli';
import { Oyuncu, type OyuncuApi } from './Oyuncu';
import { Sancak } from './Sancak';
import './dunya.css';

const GOK = '#b9d7e3';

/** WebGL yoksa dünya hiç kurulmaz; sayfadaki statik dizin kalır. */
function webglVar() {
  try {
    return !!document.createElement('canvas').getContext('webgl2');
  } catch {
    return false;
  }
}

const depo = () => {
  try {
    return localStorage;
  } catch {
    return undefined;
  }
};

/** Düz sayfadaki "Dünyaya dön" `/?donus=<mekân>` ile gelir: karakter o mekânın kapısında başlar. */
function baslangicKarosu(): Hex {
  const donus = new URLSearchParams(location.search).get('donus');
  const yer = mekanYerleri.find((m) => m.anahtar === donus);
  return yer?.kapi ?? BASLANGIC; // saf: React ilk render'ı atıp yeniden çalıştırabilir

}

/** Dünya çökerse sessizce kaldır; statik dizin geri görünür. */
class HataSiniri extends Component<{ children: ReactNode }, { hata: boolean }> {
  state = { hata: false };
  static getDerivedStateFromError() {
    return { hata: true };
  }
  componentDidCatch(e: unknown) {
    console.error('Dünya yüklenemedi, dizin gösteriliyor.', e);
    document.documentElement.classList.remove('dunya-hazir');
    document.documentElement.classList.add('dunya-yok'); // yükleme ekranı kalkar
  }
  render() {
    return this.state.hata ? null : this.props.children;
  }
}

function Hazir() {
  // Suspense çözülünce (modeller yüklendi) statik dizini gizle, panel verisini önden indir.
  useEffect(() => {
    document.documentElement.classList.add('dunya-hazir');
    // Yükleme ekranı 400 ms solarken odak ve tıklama almasın.
    document.querySelector('.yukleme')?.setAttribute('inert', '');
    indeksAl().catch(() => {});
    return () => document.documentElement.classList.remove('dunya-hazir');
  }, []);
  return null;
}

interface SahneProps {
  oyuncu: RefObject<OyuncuApi | null>;
  baslangic: Hex;
  golgeBoyu: number;
  girdiKapali: RefObject<boolean>;
  setYakin: (a: MekanAnahtari | null) => void;
  kapidanAc: (a: MekanAnahtari) => void;
  tamam: boolean;
  odul: number;
  onOdulBitti: () => void;
}

function Sahne(p: SahneProps) {
  const gl = useThree((s) => s.gl);
  const { oyuncu } = p;
  useEffect(() => {
    // e2e kancası.
    (window as unknown as { __dunya: object }).__dunya = {
      hex: () => oyuncu.current?.hex(),
      git: (x: number, z: number) => oyuncu.current?.git(x, z) ?? -1,
      cizim: () => gl.info.render.calls, // son karedeki çizim çağrısı (gölge geçişi dahil değil)
    };
  }, [gl, oyuncu]);
  const odakla = useCallback((x: number, z: number, sn: number) => oyuncu.current?.odakla(x, z, sn), [oyuncu]);
  return (
    <>
      <color attach="background" args={[GOK]} />
      <fog attach="fog" args={[GOK, 45, 110]} />
      <hemisphereLight args={['#ffffff', '#8a8a8a', 1.1]} />
      <Koy onZemin={(e) => oyuncu.current?.git(e.point.x, e.point.z)} onBina={p.kapidanAc} />
      <Oyuncu api={oyuncu} baslangic={p.baslangic} girdiKapali={p.girdiKapali} onYakin={p.setYakin} golgeBoyu={p.golgeBoyu} />
      <EtiketKonumlari />
      <Sancak tamam={p.tamam} tetik={p.odul} odakla={odakla} onBitti={p.onOdulBitti} />
      <Hazir />
    </>
  );
}

export default function World() {
  const [destek] = useState(webglVar);
  const [baslangic] = useState(baslangicKarosu);
  useEffect(() => {
    if (location.search.includes('donus=')) history.replaceState(null, '', location.pathname);
  }, []);
  const oyuncu = useRef<OyuncuApi>(null);
  const girdiKapali = useRef(false);
  const [yakin, setYakin] = useState<MekanAnahtari | null>(null);
  const [panel, setPanel] = useState<Panel | null>(null);
  const [kesif, setKesif] = useState(() => oku(depo()));
  const [odul, setOdul] = useState(0);
  const odulBekliyor = useRef(false);
  const [dusuk, setDusuk] = useState(false);
  girdiKapali.current = panel !== null;

  // Yükleme ekranı index.astro'da (JS gelmeden görünsün diye); ilerlemeyi ona yaz.
  const { progress } = useProgress();
  useEffect(() => {
    const el = document.getElementById('yukleme-ilerleme') as HTMLProgressElement | null;
    if (el) el.value = progress;
  }, [progress]);
  useEffect(() => {
    if (!destek) document.documentElement.classList.add('dunya-yok');
  }, [destek]);

  const acMekan = useCallback((anahtar: MekanAnahtari, klavye: boolean) => {
    const { kesfedilen, yeniTamamlandi } = isaretle(depo(), anahtar);
    setKesif(kesfedilen);
    if (yeniTamamlandi) odulBekliyor.current = true;
    // Klavyeyle açılış sık yapılan bir eylem: animasyonsuz.
    setPanel({ tur: 'mekan', anahtar, animasyonsuz: klavye });
  }, []);

  const kapat = useCallback(() => {
    setPanel(null);
    // Ödül, dördüncü panel kapanınca başlar; panelin arkasında kalmasın.
    if (odulBekliyor.current) {
      odulBekliyor.current = false;
      setOdul((n) => n + 1);
    }
  }, []);

  // E / Enter: yakındaki mekânı aç. Odak bir düğme ya da linkteyse onların işi.
  useEffect(() => {
    const bas = (e: KeyboardEvent) => {
      if (panel || !yakin || e.repeat) return;
      const hedef = e.target instanceof HTMLElement ? e.target : null;
      if (hedef?.closest('input, textarea, [popover]')) return;
      if (e.key === 'Enter' && hedef?.closest('a, button')) return; // Enter'ı düğme/link kendisi işler
      if (e.code === 'KeyE' || e.key === 'Enter') { e.preventDefault(); acMekan(yakin, true); }
    };
    addEventListener('keydown', bas);
    return () => removeEventListener('keydown', bas);
  }, [panel, yakin, acMekan]);

  // Binaya ya da uzaktan etikete tıklayınca: önce kapıya yürü, varınca aç.
  const kapidanAc = useCallback(
    (a: MekanAnahtari) => oyuncu.current?.kapiyaGit(a, () => acMekan(a, false)),
    [acMekan],
  );

  const isinla = (a: MekanAnahtari) => {
    oyuncu.current?.isinla(a);
    // Klavye kullanıcısı Enter'la girebilsin diye odak o mekânın etiketine.
    document.getElementById(`etiket-${a}`)?.focus({ preventScroll: true });
  };

  if (!destek) return null;
  const mobil = matchMedia('(pointer: coarse)').matches;
  const golgeBoyu = dusuk ? 512 : mobil ? 1024 : 2048;
  return (
    <HataSiniri>
      <div className="dunya-kok">
        {/* HUD önce: Tab sırası Dizin, Harita, sonra mekân etiketleri. */}
        <Hud kesif={kesif} onIsinla={isinla} />
        <Etiketler yakin={yakin} onSec={(a, klavye) => (yakin === a ? acMekan(a, klavye) : kapidanAc(a))} />
        <Canvas
          shadows
          flat
          dpr={dusuk ? 1 : mobil ? [1, 1.5] : [1, 2]}
          camera={{ fov: 40, near: 0.5, far: 200 }}
          role="img"
          aria-label="Köy: karakteri WASD, ok tuşları ya da tıklayarak yürüt; mekânlara Harita'dan da gidebilirsin"
        >
          {/* Kare hızı düşerse çözünürlüğü ve gölgeyi indir; geri yükseltmez (gidip gelmesin). */}
          <PerformanceMonitor onDecline={() => setDusuk(true)} />
          <Suspense fallback={null}>
            <Sahne
              oyuncu={oyuncu}
              baslangic={baslangic}
              golgeBoyu={golgeBoyu}
              girdiKapali={girdiKapali}
              setYakin={setYakin}
              kapidanAc={kapidanAc}
              tamam={kesif.size === mekanlar.length}
              odul={odul}
              onOdulBitti={() => setPanel({ tur: 'iletisim', animasyonsuz: false })}
            />
          </Suspense>
        </Canvas>
        <MekanPaneli panel={panel} onKapat={kapat} />
        {/* Ekran okuyucuya: karakter bir kapıya varınca söyle. */}
        <p className="gorunmez" aria-live="polite">
          {yakin && `${mekanlar.find((m) => m.anahtar === yakin)!.ad} kapısındasın. Girmek için E'ye bas.`}
        </p>
      </div>
    </HataSiniri>
  );
}
