import { useEffect, useRef, useState } from 'react';
import { mekanlar, site, type MekanAnahtari } from '../data/site';
import type { DunyaIndeksi, IndeksOgesi } from '../lib/indeks';
import { tarihYaz } from '../lib/format';
import '../styles/metin.css';

export type Panel =
  | { tur: 'mekan'; anahtar: MekanAnahtari; animasyonsuz: boolean }
  | { tur: 'iletisim'; animasyonsuz: boolean };

let indeksSozu: Promise<DunyaIndeksi> | null = null;
/** Dünya indeksi bir kez indirilir; hata olursa sonraki açılışta yeniden denenir. */
export function indeksAl() {
  indeksSozu ??= fetch('/dunya-indeks.json').then((y) => {
    if (!y.ok) throw new Error(String(y.status));
    return y.json();
  });
  indeksSozu.catch(() => (indeksSozu = null));
  return indeksSozu;
}

/**
 * Mekân paneli: yerel <dialog>. Odak tuzağı, Esc ile kapanma ve odağın geri dönmesi tarayıcıdan gelir.
 * Kapanırken içerik bir süre daha görünsün (çıkış geçişi) diye son panel tutulur.
 */
export function MekanPaneli({ panel, onKapat }: { panel: Panel | null; onKapat: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [son, setSon] = useState(panel);
  // Her açılış yeni sayım: aynı mekân yeniden açılınca okuma görünümünden değil listeden başlar.
  const [acilis, setAcilis] = useState(0);
  if (panel && panel !== son) {
    setSon(panel);
    setAcilis((n) => n + 1);
  }

  useEffect(() => {
    const d = ref.current!;
    if (panel && !d.open) d.showModal();
    if (!panel && d.open) d.close();
  }, [panel]);

  const g = panel ?? son;
  return (
    <dialog
      ref={ref}
      className="panel"
      data-animasyonsuz={g?.animasyonsuz || undefined}
      aria-labelledby="panel-baslik"
      onClose={onKapat}
    >
      {g?.tur === 'mekan' && <MekanIcerik key={acilis} anahtar={g.anahtar} />}
      {g?.tur === 'iletisim' && <Iletisim />}
      <button className="panel-kapat" onClick={() => ref.current!.close()}>Kapat</button>
    </dialog>
  );
}

type Durum<T> = { yukleniyor: true } | { hata: true } | { veri: T };

function MekanIcerik({ anahtar }: { anahtar: MekanAnahtari }) {
  const mekan = mekanlar.find((m) => m.anahtar === anahtar)!;
  const [indeks, setIndeks] = useState<Durum<DunyaIndeksi>>({ yukleniyor: true });
  const [okunan, setOkunan] = useState<IndeksOgesi | null>(null);
  const baslik = useRef<HTMLHeadingElement>(null);
  const ilk = useRef(true);

  useEffect(() => {
    indeksAl().then((veri) => setIndeks({ veri }), () => setIndeks({ hata: true }));
  }, []);

  // Liste ↔ okuma geçişinde odak yeni görünümün başlığına (ilk açılışta tarayıcı Kapat'a koyar).
  useEffect(() => {
    if (ilk.current) { ilk.current = false; return; }
    if (!okunan) baslik.current?.focus();
  }, [okunan]);

  if (okunan) return <Okuma oge={okunan} koleksiyon={anahtar} onGeri={() => setOkunan(null)} />;

  return (
    <div className="panel-govde">
      <header className="panel-bas">
        <h2 id="panel-baslik" ref={baslik} tabIndex={-1}>{mekan.ad}</h2>
        <p>{mekan.ne}. <a href={mekan.yol}>Düz sayfada aç</a></p>
      </header>
      {'yukleniyor' in indeks && <p className="panel-not">Yükleniyor…</p>}
      {'hata' in indeks && (
        <p className="panel-not">
          Liste yüklenemedi. Bağlantını kontrol edip paneli yeniden aç ya da <a href={mekan.yol}>düz sayfada</a> gör.
        </p>
      )}
      {'veri' in indeks && (anahtar === 'yetenekler'
        ? <Yetenekler gruplar={indeks.veri.yetenekler} />
        : <OgeListesi ogeler={indeks.veri[anahtar]} onSec={setOkunan} />)}
    </div>
  );
}

function OgeListesi({ ogeler, onSec }: { ogeler: IndeksOgesi[]; onSec: (o: IndeksOgesi) => void }) {
  if (!ogeler.length) return <p className="panel-not">Burada henüz bir şey yok. Yeni içerik eklenince bu rafta görünecek.</p>;
  return (
    <ol className="panel-liste">
      {ogeler.map((o) => (
        <li key={o.slug}>
          <button className="panel-oge" onClick={() => onSec(o)}>
            <span className="panel-oge-baslik">{o.baslik}</span>
            <span className="panel-oge-ozet">{o.ozet}</span>
            <span className="panel-oge-ek">{tarihYaz(new Date(o.tarih))}, {o.ek}</span>
          </button>
        </li>
      ))}
    </ol>
  );
}

function Yetenekler({ gruplar }: { gruplar: DunyaIndeksi['yetenekler'] }) {
  return gruplar.map((g) => (
    <section key={g.kategori} className="panel-grup">
      <h3>{g.kategori}</h3>
      <dl className="panel-yetenek">
        {g.ogeler.map((y) => (
          <div key={y.ad}>
            <dt>{y.ad}</dt>
            <dd>
              <span className="pipler" role="img" aria-label={`Seviye ${y.seviye} / 5`}>
                {[1, 2, 3, 4, 5].map((i) => <span key={i} data-dolu={i <= y.seviye || undefined} />)}
              </span>
              {y.yil} yıl{y.not && `, ${y.not}`}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  ));
}

function Okuma({ oge, koleksiyon, onGeri }: { oge: IndeksOgesi; koleksiyon: MekanAnahtari; onGeri: () => void }) {
  const [html, setHtml] = useState<Durum<string>>({ yukleniyor: true });
  const baslik = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    baslik.current?.focus();
    const iptal = new AbortController();
    fetch(oge.parca, { signal: iptal.signal })
      .then((y) => (y.ok ? y.text() : Promise.reject(y.status)))
      .then((veri) => setHtml({ veri }), () => !iptal.signal.aborted && setHtml({ hata: true }));
    return () => iptal.abort();
  }, [oge.parca]);

  return (
    <article className="panel-govde panel-okuma">
      <button className="panel-geri" onClick={onGeri}>Listeye dön</button>
      <header className="panel-bas">
        <h2 id="panel-baslik" ref={baslik} tabIndex={-1}>{oge.baslik}</h2>
        <p>
          {tarihYaz(new Date(oge.tarih))}, {oge.ek}. <a href={oge.kalici} target="_blank" rel="noopener">Kalıcı link</a>
          {koleksiyon === 'okuma' && oge.kaynak && <>, <a href={oge.kaynak} target="_blank" rel="noopener">kaynağa git</a></>}
        </p>
      </header>
      {'yukleniyor' in html && <p className="panel-not">Yükleniyor…</p>}
      {'hata' in html && (
        <p className="panel-not">
          Bu yazı yüklenemedi. Bağlantını kontrol edip tekrar dene ya da <a href={oge.kalici}>düz sayfada oku</a>.
        </p>
      )}
      {/* Kendi derlememizin ürettiği statik HTML parçası; dışarıdan gelen içerik değil. */}
      {'veri' in html && <div dangerouslySetInnerHTML={{ __html: html.veri }} />}
    </article>
  );
}

function Iletisim() {
  return (
    <div className="panel-govde">
      <header className="panel-bas">
        <h2 id="panel-baslik">Dört mekânı da gezdin</h2>
        <p>Kalenin burcuna sancak çekildi. Bir şey sormak ya da birlikte çalışmak istersen bana buradan ulaşabilirsin:</p>
      </header>
      <ul className="panel-iletisim">
        {site.iletisim.map((i) => (
          <li key={i.ad}>{i.ad}: <a href={i.url}>{i.gorunen}</a></li>
        ))}
      </ul>
    </div>
  );
}
