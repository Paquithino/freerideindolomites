/* =========================================================
   RADAR METEO — Provincia autonoma di Bolzano (radar del Monte Macaion + radar svizzeri)
   Open data CC0: https://data.civis.bz.it/dataset/bc7430a8-795c-41f6-9e62-9354e7d23823
   - 15 immagini, una ogni 5 minuti (ultimi 75 minuti), 1000×1000 px, sfondo trasparente
   - le immagini non hanno coordinate: la loro posizione sulla carta è stata ricavata dai 21 paesi
     disegnati nell'immagine (proiezione UTM 32N, ~240 m per pixel, errore medio 1,6 px ≈ 400 m)
   ========================================================= */
export const RADAR = {
  api: "https://api-weather.services.siag.it/api/v2/radar/weatherHD?lang=it&format=json",
  immagine: n => `https://static-weather.services.siag.it/sys/fileN2_d_${n}.png`,
  sfondo: "radar/sfondo.jpg",          // copia dello sfondo ufficiale (CC0), servito dal nostro sito
  lato: 1000,
  passoMin: 5,
  crediti: "Radar © Provincia autonoma di Bolzano – Alto Adige (meteo.provincia.bz.it) e MeteoSvizzera, open data CC0",
  pagina: "https://meteo.provincia.bz.it/it/radar-fulmini-e-satellite"
};

/* ---------- posizione sulla carta: polinomi di 3° grado (errore < 0,01 px rispetto alla proiezione UTM) ---------- */
const FX = [592.5341816579, -16.6593473365, -0.122612094, 0.0006702847, 319.7458739774, -5.8740029636, -0.0489212733, -0.0150556193, -0.0036567584, -0.0008721795];
const FY = [495.0875401933, -462.8593196424, -0.0316580165, 3.64203e-05, -10.5024639239, 0.0252884366, 0.005540994, -2.0266585229, 0.0036818383, -0.0008321075];
const GLON = [11.2103989567, -0.0504790596, 0.0013889664, -3.44409e-05, 1.5621014321, -0.030846149, 0.0008815974, -0.0012932046, 9.5477e-05, -0.0002943702];
const GLAT = [46.4955926683, -1.0792084895, -0.0001264462, 5.7e-07, -0.0314835257, 0.0012231259, -2.57085e-05, -0.0106588687, 0.0003980884, 1.50998e-05];
// termini a^i·b^j nell'ordine (0,0) (0,1) (0,2) (0,3) (1,0) (1,1) (1,2) (2,0) (2,1) (3,0)
function poli(c, a, b){
  const b2 = b * b, a2 = a * a;
  return c[0] + c[1] * b + c[2] * b2 + c[3] * b2 * b + a * (c[4] + c[5] * b + c[6] * b2) + a2 * (c[7] + c[8] * b) + c[9] * a2 * a;
}
/* lat/lon → pixel dell'immagine radar (0–1000) */
export const pxDa = (lat, lon) => [poli(FX, lon - 11.5, lat - 46.5), poli(FY, lon - 11.5, lat - 46.5)];
/* pixel dell'immagine radar → [lat, lon] */
export function geoDa(x, y){
  const a = (x - 500) / 500, b = (y - 500) / 500;
  return [poli(GLAT, a, b), poli(GLON, a, b)];
}

/* ---------- colori ufficiali della scala radar (mm/h) — usati anche per la previsione ---------- */
export const TACCHE = [0.1, 2, 7, 16, 30, 70, 120];
export const COLORI = [[116,201,226],[41,153,193],[7,127,170],[1,87,156],[1,128,120],[1,168,80],[1,212,32],[48,245,1],[173,232,2],
  [248,215,1],[251,184,1],[251,132,1],[252,61,2],[245,8,2],[210,9,1],[192,64,179],[248,112,247],[251,176,252]];
/* tre sfumature per ogni intervallo, divise in modo geometrico */
export const SOGLIE_RADAR = (() => {
  const s = [];
  for(let i = 0; i < TACCHE.length - 1; i++){ const a = TACCHE[i], b = TACCHE[i + 1]; for(let j = 0; j < 3; j++) s.push(a * Math.pow(b / a, j / 3)); }
  return s;
})();
export function coloreRadar(mm){
  if(mm == null || mm < TACCHE[0]) return null;
  let i = 0; while(i < SOGLIE_RADAR.length - 1 && mm >= SOGLIE_RADAR[i + 1]) i++;
  return [...COLORI[i], 215];
}

/* ---------- elenco dei fotogrammi: ordine dal servizio, ora dall'intestazione Last-Modified (se leggibile) ---------- */
const conLimite = (p, ms) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error("tempo scaduto")), ms))]);
export async function caricaRadar({fetchFn = fetch, adesso = Date.now(), attesa = 8000} = {}){
  const r = await conLimite(fetchFn(RADAR.api, {cache: "no-cache"}), attesa);
  if(!r.ok) throw new Error("radar HTTP " + r.status);
  const j = await r.json();
  const righe = (j && Array.isArray(j.rows) ? j.rows : []).filter(x => x && x.foregroundUrl).sort((a, b) => (a.index || 0) - (b.index || 0));
  if(!righe.length) throw new Error("radar senza immagini");
  const giro = Math.floor(adesso / 300000);           // cambia ogni 5 minuti: niente immagini vecchie dalla cache
  const fotogrammi = righe.map((x, i) => ({tipo: "radar", i, url: x.foregroundUrl + (x.foregroundUrl.includes("?") ? "&" : "?") + "v=" + giro, ora: null}));
  // ora di ogni immagine: Last-Modified è un'intestazione che il browser lascia leggere, se il server lo permette
  await Promise.all(fotogrammi.map(async f => {
    try{
      const h = await conLimite(fetchFn(f.url, {method: "HEAD", cache: "no-cache"}), 4000);
      const lm = h.ok && h.headers.get("last-modified");
      // il file viene salvato 2-3 minuti dopo l'orario scritto nell'immagine (es. 23:02 per l'immagine delle 23:00): si arrotonda ai 5 minuti
      if(lm && !isNaN(Date.parse(lm))) f.ora = Math.floor(Date.parse(lm) / 300e3) * 300e3;
    }catch(e){}
  }));
  // le ore devono essere in ordine e a ~5 minuti: altrimenti non le usiamo (meglio nessuna ora che un'ora sbagliata)
  const ok = fotogrammi.every((f, i) => f.ora != null && (i === 0 || (f.ora > fotogrammi[i - 1].ora && f.ora - fotogrammi[i - 1].ora < 15 * 60e3)));
  if(!ok) fotogrammi.forEach(f => { f.ora = null; });
  return fotogrammi;
}
