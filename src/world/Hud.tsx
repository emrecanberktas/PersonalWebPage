import { useRef } from 'react';
import { mekanlar, type MekanAnahtari } from '../data/site';

/**
 * Dünyanın üstündeki sabit arayüz: dizin linki, keşif sayacı, harita.
 * Harita aynı zamanda oynamadan içeriğe ulaşmanın klavye yolu.
 */
export function Hud({ kesif, onIsinla }: { kesif: Set<MekanAnahtari>; onIsinla: (a: MekanAnahtari) => void }) {
  const menu = useRef<HTMLDivElement>(null);
  return (
    <>
      <nav className="dunya-hud" aria-label="Dünya">
        <a href="/dizin">Dizin</a>
        <p className="sayac">
          <span className="gorunmez">Keşfedilen mekânlar: {kesif.size} / {mekanlar.length}</span>
          {mekanlar.map((m) => (
            <span key={m.anahtar} data-kesfedildi={kesif.has(m.anahtar) || undefined} title={m.ad} aria-hidden="true" />
          ))}
        </p>
      </nav>
      <div className="dunya-hud dunya-hud-sag">
        <button popoverTarget="harita">Harita</button>
        <div id="harita" ref={menu} popover="auto" className="harita">
          <p className="harita-bas">Bir mekâna git</p>
          <ul>
            {mekanlar.map((m) => (
              <li key={m.anahtar}>
                <button onClick={() => { menu.current?.hidePopover(); onIsinla(m.anahtar); }}>
                  <span>{m.ad}</span> <span className="harita-ne">{m.ne}</span>
                  {kesif.has(m.anahtar) && <span className="gorunmez">, keşfedildi</span>}
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </>
  );
}
