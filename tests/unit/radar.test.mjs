/* Radar della Provincia di Bolzano: posizione sulla carta, colori, elenco dei fotogrammi */
import { test } from "node:test";
import assert from "node:assert/strict";
import { pxDa, geoDa, coloreRadar, SOGLIE_RADAR, caricaRadar } from "../../js/radar.js";

// paesi disegnati nell'immagine del radar: posizione del pallino (misurata sull'immagine ufficiale, 1000×1000)
const PAESI = [["Bolzano", 46.4983, 11.3548, 545, 497], ["Cortina", 46.5405, 12.1357, 795, 469], ["Brunico", 46.7963, 11.9361, 726, 351],
  ["Trento", 46.0679, 11.1211, 477, 698], ["Belluno", 46.1425, 12.2167, 827, 651], ["Innsbruck", 47.2692, 11.4041, 550, 141], ["San Candido", 46.7329, 12.2822, 837, 378]];

test("posizione: i paesi del radar cadono entro 3 px (≈ 700 m) dal loro pallino", () => {
  for(const [n, la, lo, x, y] of PAESI){
    const [px, py] = pxDa(la, lo);
    assert.ok(Math.hypot(px - (x + 0.5), py - (y + 0.5)) < 3, `${n}: ${px.toFixed(1)},${py.toFixed(1)} invece di ${x},${y}`);
  }
});
test("posizione: andata e ritorno pixel → coordinate → pixel", () => {
  for(const [x, y] of [[0, 0], [500, 500], [1000, 1000], [800, 450]]){
    const [la, lo] = geoDa(x, y), [x2, y2] = pxDa(la, lo);
    assert.ok(Math.hypot(x - x2, y - y2) < 0.05);
  }
});
test("colori: stessa scala ufficiale, niente sotto 0,1 mm/h", () => {
  assert.equal(coloreRadar(0.05), null);
  assert.deepEqual(coloreRadar(0.1).slice(0, 3), [116, 201, 226]);
  assert.deepEqual(coloreRadar(2).slice(0, 3), [1, 87, 156]);
  assert.deepEqual(coloreRadar(500).slice(0, 3), [251, 176, 252]);
  assert.equal(SOGLIE_RADAR.length, 18);
});

const righe = [11, 12, 13, 14, 15, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n, i) => ({index: i + 1, num: n, foregroundUrl: `https://x/fileN2_d_${n}.png`}));
const finto = ore => async (u, o = {}) => {
  if(!o.method) return new Response(JSON.stringify({rows: [...righe].reverse()}), {status: 200});
  const n = +u.match(/_(\d+)\.png/)[1], i = righe.findIndex(r => r.num === n);
  return new Response(null, {status: 200, headers: ore ? {"last-modified": new Date(ore(i)).toUTCString()} : {}});
};
test("fotogrammi: ordine del servizio (index), ore da Last-Modified se coerenti", async () => {
  const t0 = Date.UTC(2026, 11, 13, 22, 0);
  const f = await caricaRadar({fetchFn: finto(i => t0 + i * 300e3)});
  assert.equal(f.length, 15);
  assert.match(f[0].url, /fileN2_d_11\.png\?v=/);
  assert.match(f[14].url, /fileN2_d_10\.png\?v=/);
  assert.equal(f[14].ora, t0 + 14 * 300e3);
});
test("fotogrammi: l'ora del file (salvato qualche minuto dopo) torna all'orario dell'immagine", async () => {
  const t0 = Date.UTC(2026, 11, 13, 22, 0);
  const f = await caricaRadar({fetchFn: finto(i => t0 + i * 300e3 + 163e3)});    // 22:02:43 → 22:00
  assert.equal(f[0].ora, t0);
});
test("fotogrammi: ore mancanti o non in ordine → nessuna ora (mai un'ora sbagliata)", async () => {
  assert.ok((await caricaRadar({fetchFn: finto(null)})).every(f => f.ora === null));
  const t0 = Date.UTC(2026, 11, 13, 22, 0);
  assert.ok((await caricaRadar({fetchFn: finto(i => t0 - i * 300e3)})).every(f => f.ora === null));
});
test("servizio giù: errore (la pagina mostra solo la previsione)", async () => {
  await assert.rejects(caricaRadar({fetchFn: async () => new Response("", {status: 503})}));
});
