import type { APIRoute } from 'astro';
import { okumalar, projeler, yazilar, yetenekler } from '../lib/icerik';
import { dunyaIndeksi } from '../lib/indeks';

export const GET: APIRoute = async () => {
  const indeks = dunyaIndeksi({
    yazilar: await yazilar(),
    okuma: await okumalar(),
    projeler: await projeler(),
    yetenekler: await yetenekler(),
  });
  return new Response(JSON.stringify(indeks), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
};
