import { Canvas, useThree } from '@react-three/fiber';
import { Component, Suspense, useEffect, useRef, useState, type ReactNode } from 'react';
import { Koy } from './Koy';
import { Oyuncu, type OyuncuApi } from './Oyuncu';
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

/** Dünya çökerse sessizce kaldır; statik dizin geri görünür. */
class HataSiniri extends Component<{ children: ReactNode }, { hata: boolean }> {
  state = { hata: false };
  static getDerivedStateFromError() {
    return { hata: true };
  }
  componentDidCatch(e: unknown) {
    console.error('Dünya yüklenemedi, dizin gösteriliyor.', e);
    document.documentElement.classList.remove('dunya-hazir');
  }
  render() {
    return this.state.hata ? null : this.props.children;
  }
}

function Hazir() {
  // Suspense çözülünce (modeller yüklendi) statik dizini gizle.
  useEffect(() => {
    document.documentElement.classList.add('dunya-hazir');
    return () => document.documentElement.classList.remove('dunya-hazir');
  }, []);
  return null;
}

function Sahne() {
  const oyuncu = useRef<OyuncuApi>(null);
  const gl = useThree((s) => s.gl);
  useEffect(() => {
    // e2e kancası: karakterin karosunu okur, bir dünya noktasına yürütür.
    (window as unknown as { __dunya: object }).__dunya = {
      hex: () => oyuncu.current?.hex(),
      git: (x: number, z: number) => oyuncu.current?.git(x, z) ?? -1,
      cizim: () => gl.info.render.calls, // son karedeki çizim çağrısı (gölge geçişi dahil değil)
    };
  }, [gl]);
  return (
    <>
      <color attach="background" args={[GOK]} />
      <fog attach="fog" args={[GOK, 45, 110]} />
      <hemisphereLight args={['#ffffff', '#8a8a8a', 1.1]} />
      <Koy onZemin={(e) => oyuncu.current?.git(e.point.x, e.point.z)} />
      <Oyuncu api={oyuncu} />
      <Hazir />
    </>
  );
}

export default function World() {
  const [destek] = useState(webglVar);
  if (!destek) return null;
  const mobil = matchMedia('(pointer: coarse)').matches;
  return (
    <HataSiniri>
      <div className="dunya">
        <Canvas
          shadows
          flat
          dpr={mobil ? [1, 1.5] : [1, 2]}
          camera={{ fov: 40, near: 0.5, far: 200 }}
          aria-label="Köy: karakteri WASD, ok tuşları ya da tıklayarak yürüt"
        >
          <Suspense fallback={null}>
            <Sahne />
          </Suspense>
        </Canvas>
        <nav className="dunya-hud" aria-label="Dünya">
          <a href="/dizin">Dizin</a>
        </nav>
      </div>
    </HataSiniri>
  );
}
