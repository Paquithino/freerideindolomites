/* =========================================================
   RADAR + PREVISIONE — carta animata da montare in qualunque pagina
   (pagina "Neve e pioggia", sezione Previsione, pagina di ogni spot)
   - prima i fotogrammi del radar (ultimi 75 minuti, misurati), poi le ore di previsione del modello
   - stessa carta dello sfondo ufficiale del radar (Provincia di Bolzano); stessa scala di colori in mm/h
   - nelle ore di previsione restano confini e paesi del radar; "limite neve" = linea tratteggiata del modello
   - trascina, pizzica o usa + / − per lo zoom; tocca uno spot per leggere il valore e aprirlo
   - play/pausa, ◀ ▶, barra del tempo, velocità, dissolvenza; tastiera: ← → e spazio
   ========================================================= */
import { SPOTS } from "./config.js";
import { RIQUADRO, valoreIn, lineaNeve, indiceAdesso, tipoDa } from "./precip-dati.js";
import { RADAR, pxDa, geoDa, coloreRadar, COLORI, TACCHE, caricaRadar } from "./radar.js";
import { romaLocale, etichettaGiorno } from "./storico.js";
import { t as tr, loc, url as u } from "./i18n.js";

const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"}[c]));
const LS = {get(k, d){ try{ const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); }catch(e){ return d; } }, set(k, v){ try{ localStorage.setItem(k, JSON.stringify(v)); }catch(e){} }};
const VELOCITA = {lenta: 1100, normale: 600, veloce: 300};
const VECCHIO_ORE = 9;
const L = RADAR.lato, RID = 4;                 // la previsione si disegna 1 punto ogni 4 px e si allarga morbida
const ORE_PREVISIONE = 72;

/* dati condivisi tra le carte della stessa visita: il radar si richiede al massimo ogni 4 minuti */
let cacheRadar = null, cachePrev = null;
function datiRadar(){
  if(!cacheRadar || Date.now() - cacheRadar.t > 4 * 60e3) cacheRadar = {t: Date.now(), p: caricaRadar().catch(() => null)};
  return cacheRadar.p;
}
function datiPrevisione(){
  if(!cachePrev || Date.now() - cachePrev.t > 10 * 60e3) cachePrev = {t: Date.now(), p: (async () => {
    try{
      const r = await fetch("./dati/precipitazioni/ultimo.json", {cache: "no-cache"});
      if(!r.ok) return null;
      const d = await r.json();
      return d && Array.isArray(d.ore) && d.ore.length && d.griglia && Array.isArray(d.p) ? d : null;
    }catch(e){ return null; }
  })()};
  return cachePrev.p;
}

/* GEO: lat/lon di ogni punto della griglia di disegno, calcolata una volta sola */
let GEO = null;
function geo(){
  if(GEO) return GEO;
  const n = L / RID; GEO = new Float64Array(n * n * 2);
  for(let y = 0; y < n; y++) for(let x = 0; x < n; x++){ const [la, lo] = geoDa(x * RID + RID / 2, y * RID + RID / 2); GEO[(y * n + x) * 2] = la; GEO[(y * n + x) * 2 + 1] = lo; }
  return GEO;
}

/* controlli: con gli id solo nella pagina dedicata (ce n'è una sola) */
function controlliHTML(id){
  const i = n => id ? ` id="${n}"` : "";
  return `<div class="pc-ctrl pc-off"${i("pcCtrl")}>
    <div class="pc-tempo"><b class="pc-ora"${i("pcOra")} aria-live="polite">—</b><span class="pc-tipo"${i("pcTipo")}></span><button type="button" class="pc-adesso" data-pc="adesso"${i("pcAdesso")} hidden>${tr("Adesso")}</button></div>
    <div class="pc-barra">
      <button type="button" class="pc-b" data-pc="prima"${i("pcPrima")} aria-label="${tr("Immagine prima")}">◀</button>
      <button type="button" class="pc-b pc-play" data-pc="play"${i("pcPlay")} aria-label="${tr("Avvia l'animazione")}" aria-pressed="false">▶</button>
      <button type="button" class="pc-b" data-pc="dopo"${i("pcDopo")} aria-label="${tr("Immagine dopo")}">▶</button>
      <input type="range" class="pc-slider"${i("pcSlider")} min="0" max="0" step="1" value="0" aria-label="${tr("Momento mostrato")}">
    </div>
    <div class="pc-opz">
      <span class="seg2 pc-vel" role="group" aria-label="${tr("Velocità")}"><button type="button" data-vel="lenta">${tr("Lenta")}</button><button type="button" data-vel="normale">${tr("Normale")}</button><button type="button" data-vel="veloce">${tr("Veloce")}</button></span>
      <label class="pc-chk"><input type="checkbox" class="pc-limite"${i("pcLimite")} checked> ${tr("Mostra limite neve")}</label>
      <label class="pc-chk"><input type="checkbox" class="pc-diss"${i("pcDiss")} checked> ${tr("Dissolvenza")}</label>
    </div>
    <p class="small pc-tasti">${tr("Tastiera: ← → un'immagine, spazio avvia o ferma. Sulla carta: trascina, pizzica o doppio clic per lo zoom.")}</p>
  </div>`;
}

/* monta la carta dentro root. opz.spot = id dello spot da centrare; opz.pagina = pagina dedicata (id, tastiera ovunque) */
export function montaRadar(root, opz = {}){
  const id = !!opz.pagina;
  root.innerHTML = `<div class="pc-stato"${id ? ' id="pcStato"' : ""}></div>
    <div class="pc-mappa"${id ? ' id="pcMappa"' : ""} role="region" tabindex="-1" aria-label="${tr("Carta di radar e previsione: trascina per spostarti, pizzica o usa + e − per lo zoom")}"></div>
    ${controlliHTML(id)}
    <p class="small pc-info"${id ? ' id="pcInfo"' : ""}></p>`;
  const $ = s => root.querySelector(s);
  const spotIniz = SPOTS.find(s => s.id === opz.spot) || null;

const S = {
  fr: [], k: 0, kAdesso: 0, play: null, dati: null, radar: null,
  velocita: LS.get("fr_pc_vel", "normale"),
  limite: LS.get("fr_pc_limite", true),
  dissolvenza: LS.get("fr_pc_diss", !(typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches)),
  scelto: null, s: 1, tx: 0, ty: 0
};
S.scelto = spotIniz ? spotIniz.id : null;

/* ---------- carta ---------- */
const box = $(".pc-mappa");
box.classList.add("rd-vista");
const fid = "rdSoloLinee" + Math.random().toString(36).slice(2, 8);
box.innerHTML = `<div class="rd-palco">
    <img class="rd-sfondo" src="${RADAR.sfondo}" alt="" draggable="false">
    <img class="rd-r" alt="" draggable="false" referrerpolicy="no-referrer"><img class="rd-r" alt="" draggable="false" referrerpolicy="no-referrer">
    <canvas class="rd-p" width="${L / RID}" height="${L / RID}"></canvas><canvas class="rd-p" width="${L / RID}" height="${L / RID}"></canvas>
    <img class="rd-linee" alt="" draggable="false" referrerpolicy="no-referrer">
    <svg class="rd-sv" viewBox="0 0 ${L} ${L}" aria-hidden="true"><path class="rd-area"/><g class="rd-neve"></g></svg>
    <div class="rd-spot"></div>
  </div>
  <svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="${fid}" color-interpolation-filters="sRGB">
    <feColorMatrix type="matrix" values="0 0 0 0 0.12  0 0 0 0 0.16  0 0 0 0 0.2  -0.85 -2.86 -0.29 2.5 -1.5"/></filter></svg>
  <div class="rd-zoom mp-no"><button type="button" data-rdz="+" aria-label="${tr("Avvicina")}">+</button><button type="button" data-rdz="-" aria-label="${tr("Allontana")}">−</button><button type="button" data-rdz="0" aria-label="${tr("Vista iniziale")}">⟲</button></div>
  <div class="rd-etichetta" aria-hidden="true"></div>
  <div class="pc-pop" hidden></div>
  <details class="pc-leg mp-no" ${matchMedia("(min-width: 700px)").matches ? "open" : ""}><summary>${tr("Legenda")}</summary>${legendaHTML()}</details>
  <div class="rd-cred mp-no"></div>`;
const palco = box.querySelector(".rd-palco");
box.querySelector(".rd-linee").style.filter = `url(#${fid})`;
const [rA, rB] = box.querySelectorAll(".rd-r"), [pA, pB] = box.querySelectorAll(".rd-p");
const linee = box.querySelector(".rd-linee");
let rAtt = rA, pAtt = pA;

function legendaHTML(){
  return `<div class="rd-leg"><div class="rd-legb">${COLORI.map(c => `<i style="background:rgb(${c.join(",")})"></i>`).join("")}</div>
    <div class="rd-legt">${TACCHE.map((v, i) => `<b style="left:${(i / (TACCHE.length - 1) * 100).toFixed(2)}%">${i === TACCHE.length - 1 ? ">" : ""}${v.toLocaleString(loc())}</b>`).join("")}</div>
    <p>mm/h · ${tr("stessa scala per radar e previsione")}</p>
    <div class="pc-lr pc-lline"><svg width="28" height="8" aria-hidden="true"><line x1="0" y1="4" x2="28" y2="4"/></svg> ${tr("limite neve (previsione)")}</div></div>`;
}

/* ---------- zoom e spostamento (trascinare, pizzicare, rotella, pulsanti) ---------- */
function misure(){ return {w: box.clientWidth, h: box.clientHeight}; }
const sMin = () => { const {w, h} = misure(); return Math.max(w, h) / L; };
function limita(){
  const {w, h} = misure(), m = sMin();
  S.s = Math.max(m, Math.min(m * 5, S.s));
  S.tx = Math.min(0, Math.max(w - L * S.s, S.tx));
  S.ty = Math.min(0, Math.max(h - L * S.s, S.ty));
}
function applica(){
  limita();
  palco.style.transform = `translate(${S.tx}px,${S.ty}px) scale(${S.s})`;
  palco.style.setProperty("--inv", (1 / S.s).toFixed(4));
  box.dataset.zoom = (S.s / sMin()).toFixed(2);
  popup();
}
function centra(x, y, fattore){
  const {w, h} = misure();
  S.s = sMin() * fattore;
  S.tx = w / 2 - x * S.s; S.ty = h / 2 - y * S.s;
  applica();
}
function vistaIniziale(){
  if(spotIniz){ const [x, y] = pxDa(spotIniz.lat, spotIniz.lon); centra(x, y, 2.4); return; }
  // Dolomiti al centro: più vicino sul telefono, quasi tutta la carta sul computer
  const {w} = misure();
  centra(680, 500, w < 700 ? 1.7 : 1.15);
}
function zoomA(fattore, cx, cy){
  const s0 = S.s, s1 = Math.max(sMin(), Math.min(sMin() * 5, s0 * fattore));
  S.tx = cx - (cx - S.tx) * s1 / s0; S.ty = cy - (cy - S.ty) * s1 / s0; S.s = s1;
  applica();
}
const tocchi = new Map();
let gesto = null, mosso = false;
box.addEventListener("pointerdown", e => {
  if(e.target.closest(".mp-no, .pc-pop, [data-pcspot]")) return;
  tocchi.set(e.pointerId, [e.clientX, e.clientY]);
  try{ box.setPointerCapture(e.pointerId); }catch(x){}
  mosso = false;
  gesto = {tx: S.tx, ty: S.ty, s: S.s, p: [...tocchi.values()].map(p => [...p])};
});
box.addEventListener("pointermove", e => {
  if(!tocchi.has(e.pointerId) || !gesto) return;
  tocchi.set(e.pointerId, [e.clientX, e.clientY]);
  const p = [...tocchi.values()], r = box.getBoundingClientRect();
  if(p.length === 1 && gesto.p.length === 1){
    const dx = p[0][0] - gesto.p[0][0], dy = p[0][1] - gesto.p[0][1];
    if(Math.abs(dx) + Math.abs(dy) > 3) mosso = true;
    S.tx = gesto.tx + dx; S.ty = gesto.ty + dy; applica();
  }else if(p.length >= 2 && gesto.p.length >= 2){
    mosso = true;
    const d0 = Math.hypot(gesto.p[0][0] - gesto.p[1][0], gesto.p[0][1] - gesto.p[1][1]) || 1, d1 = Math.hypot(p[0][0] - p[1][0], p[0][1] - p[1][1]);
    const c0 = [(gesto.p[0][0] + gesto.p[1][0]) / 2 - r.left, (gesto.p[0][1] + gesto.p[1][1]) / 2 - r.top];
    const c1 = [(p[0][0] + p[1][0]) / 2 - r.left, (p[0][1] + p[1][1]) / 2 - r.top];
    const s1 = Math.max(sMin(), Math.min(sMin() * 5, gesto.s * d1 / d0));
    S.tx = c1[0] - (c0[0] - gesto.tx) * s1 / gesto.s; S.ty = c1[1] - (c0[1] - gesto.ty) * s1 / gesto.s; S.s = s1;
    applica();
  }
});
const fine = e => { tocchi.delete(e.pointerId); gesto = tocchi.size ? {tx: S.tx, ty: S.ty, s: S.s, p: [...tocchi.values()].map(p => [...p])} : null; };
box.addEventListener("pointerup", fine); box.addEventListener("pointercancel", fine);
box.addEventListener("wheel", e => {
  if(e.target.closest(".pc-leg")) return;
  e.preventDefault();
  const r = box.getBoundingClientRect();
  zoomA(e.deltaY < 0 ? 1.18 : 1 / 1.18, e.clientX - r.left, e.clientY - r.top);
}, {passive: false});
box.addEventListener("dblclick", e => { if(e.target.closest(".mp-no, .pc-pop")) return; const r = box.getBoundingClientRect(); zoomA(1.6, e.clientX - r.left, e.clientY - r.top); });
box.addEventListener("click", e => {
  const z = e.target.closest("[data-rdz]");
  if(z){ const {w, h} = misure(); if(z.dataset.rdz === "0") vistaIniziale(); else zoomA(z.dataset.rdz === "+" ? 1.5 : 1 / 1.5, w / 2, h / 2); return; }
  if(e.target.closest("[data-pcchiudi]")){ chiudiPopup(); return; }
  const m = e.target.closest("[data-pcspot]");
  if(m && !mosso){ S.scelto = S.scelto === m.dataset.pcspot ? null : m.dataset.pcspot; disegnaSpot(); }
});
if(typeof ResizeObserver !== "undefined") new ResizeObserver(() => applica()).observe(box);
box.querySelector(".pc-pop").addEventListener("pointerup", e => { if(e.target.closest("[data-pcchiudi]")){ e.preventDefault(); chiudiPopup(); } });

/* ---------- spot ---------- */
const DOLOMITI = SPOTS.filter(s => { const [x, y] = pxDa(s.lat, s.lon); return x > 8 && y > 8 && x < L - 8 && y < L - 8; });
function disegnaSpot(){
  palco.querySelector(".rd-spot").innerHTML = DOLOMITI.map(s => {
    const [x, y] = pxDa(s.lat, s.lon);
    return `<button type="button" class="pc-m rd-m ${S.scelto === s.id ? "on" : ""}" data-pcspot="${s.id}" style="left:${x.toFixed(1)}px;top:${y.toFixed(1)}px" aria-label="${esc(s.name)}"><i></i><span>${esc(s.name.split(" · ")[0])}</span></button>`;
  }).join("");
  popup();
}
function popup(){
  const el = box.querySelector(".pc-pop"), s = SPOTS.find(x => x.id === S.scelto), f = S.fr[S.k];
  if(!s){ el.hidden = true; el.dataset.spot = ""; return; }
  // lo scheletro (nome, link, ×) si crea solo quando cambia lo spot: durante l'animazione si aggiorna solo il valore,
  // così il pulsante × resta lo stesso elemento e il tocco non va perso
  if(el.dataset.spot !== s.id){
    el.dataset.spot = s.id;
    el.innerHTML = `<b>${esc(s.name)}</b><span class="pc-pop-v"></span><a href="${u(`spot/${s.id}/`)}">${tr("Apri lo spot →")}</a><button type="button" class="pc-popx" data-pcchiudi aria-label="${tr("Chiudi")}">×</button>`;
  }
  let righe = "";
  if(f && f.tipo === "prev" && S.dati){
    const v = valoreIn(S.dati, f.k, s.lat, s.lon);
    righe = `<span class="pc-pv">${!v ? tr("Fuori dall'area della previsione") : v.mm < 0.1 ? tr("Niente precipitazioni previste") : `${v.mm.toLocaleString(loc(), {minimumFractionDigits: 1, maximumFractionDigits: 1})} mm/h · ${tr(tipoDa(v.neve))}`}</span>${v && v.quotaNeve != null ? `<span>${tr("Quota neve circa {q} m", {q: v.quotaNeve.toLocaleString(loc())})}</span>` : ""}<span class="small">${tr("previsione del modello")}</span>`;
  }else if(f) righe = `<span>${tr("Radar: il colore sotto il punto è la precipitazione misurata.")}</span>`;
  const v = el.querySelector(".pc-pop-v");
  if(v.innerHTML !== righe) v.innerHTML = righe;
  el.hidden = false;
  const [px, py] = pxDa(s.lat, s.lon), x = px * S.s + S.tx, y = py * S.s + S.ty, {w} = misure();
  // mai sopra i pulsanti dello zoom (colonna a destra, 64 px)
  el.style.left = Math.max(8, Math.min(w - 228 - 64, x - 110)) + "px";
  el.style.top = (y > 150 ? y - 12 : y + 22) + "px";
  el.classList.toggle("sotto", y <= 150);
}
function chiudiPopup(){ S.scelto = null; disegnaSpot(); }

/* ---------- disegno della previsione nelle coordinate del radar ---------- */

function disegnaPrevisione(cv, k){
  const n = L / RID, ctx = cv.getContext("2d"), img = ctx.createImageData(n, n), px = img.data, GEO = geo();
  for(let i = 0; i < n * n; i++){
    const la = GEO[i * 2], lo = GEO[i * 2 + 1];
    if(la < RIQUADRO.lat0 || la > RIQUADRO.lat1 || lo < RIQUADRO.lon0 || lo > RIQUADRO.lon1) continue;
    const v = valoreIn(S.dati, k, la, lo), c = v && coloreRadar(v.mm);
    if(!c) continue;
    px[i * 4] = c[0]; px[i * 4 + 1] = c[1]; px[i * 4 + 2] = c[2]; px[i * 4 + 3] = c[3];
  }
  ctx.putImageData(img, 0, 0);
}
function disegnaNeve(k){
  const g = palco.querySelector(".rd-neve");
  if(!S.limite || !S.dati || k == null){ g.innerHTML = ""; return; }
  const d = lineaNeve(S.dati, k).map(([a, b]) => { const p = pxDa(a.lat, a.lon), q = pxDa(b.lat, b.lon); return `M${p[0].toFixed(1)},${p[1].toFixed(1)}L${q[0].toFixed(1)},${q[1].toFixed(1)}`; }).join("");
  g.innerHTML = d ? `<path d="${d}" class="pc-lb"/><path d="${d}" class="pc-lw"/>` : "";
}
function disegnaArea(){
  // bordo dell'area coperta dalla previsione (fuori non c'è il modello ad alta risoluzione)
  const r = RIQUADRO, pts = [];
  for(let i = 0; i <= 20; i++) pts.push(pxDa(r.lat1, r.lon0 + (r.lon1 - r.lon0) * i / 20));
  for(let i = 0; i <= 20; i++) pts.push(pxDa(r.lat1 - (r.lat1 - r.lat0) * i / 20, r.lon1));
  for(let i = 0; i <= 20; i++) pts.push(pxDa(r.lat0, r.lon1 - (r.lon1 - r.lon0) * i / 20));
  for(let i = 0; i <= 20; i++) pts.push(pxDa(r.lat0 + (r.lat1 - r.lat0) * i / 20, r.lon0));
  palco.querySelector(".rd-area").setAttribute("d", "M" + pts.map(p => p.map(v => v.toFixed(1)).join(",")).join("L") + "Z");
}

/* ---------- un fotogramma ---------- */
let primo = true;
function mostra(k, conDissolvenza = false){
  if(!S.fr.length) return;
  S.k = Math.max(0, Math.min(S.fr.length - 1, k));
  const f = S.fr[S.k], diss = conDissolvenza && S.dissolvenza;
  box.dataset.tipo = f.tipo;
  if(f.tipo === "radar"){
    const im = diss ? (rAtt === rA ? rB : rA) : rAtt;
    if(im.getAttribute("src") !== f.url) im.src = f.url;
    im.classList.add("on"); if(im !== rAtt) rAtt.classList.remove("on"); rAtt = im;
    pA.classList.remove("on"); pB.classList.remove("on");
    disegnaNeve(null);
  }else{
    const cv = diss ? (pAtt === pA ? pB : pA) : pAtt;
    disegnaPrevisione(cv, f.k);
    cv.classList.add("on"); if(cv !== pAtt) pAtt.classList.remove("on"); pAtt = cv;
    rA.classList.remove("on"); rB.classList.remove("on");
    disegnaNeve(f.k);
  }
  popup();
  aggiornaTempo();
  if(primo){ primo = false; box.dataset.pronta = "1"; try{ performance.mark("pc-primo-frame"); }catch(e){} }
}

/* ---------- linea del tempo ---------- */
const slider = $(".pc-slider"), lab = $(".pc-ora"), tipo = $(".pc-tipo"), etich = box.querySelector(".rd-etichetta");
const oraDi = ms => { const l = romaLocale(ms); return `${etichettaGiorno(l.slice(0, 10))} · ${l.slice(11, 16)}`; };
function aggiornaTempo(){
  const f = S.fr[S.k], nR = S.fr.filter(x => x.tipo === "radar").length;
  let testo, t;
  if(f.tipo === "radar"){
    const fa = (nR - 1 - f.i) * RADAR.passoMin;
    testo = f.ora ? oraDi(f.ora) : (fa === 0 ? tr("Ultima immagine radar") : tr("{n} minuti prima dell'ultima immagine", {n: fa}));
    t = S.k === S.kAdesso ? [tr("Adesso · radar"), "ad"] : [tr("Radar · misurato"), "pa"];
  }else{
    testo = oraDi(f.ora);
    const h = Math.round((f.ora - Date.now()) / 3600e3);
    t = S.k === S.kAdesso ? [tr("Adesso · modello"), "ad"] : [`${tr("Previsto")} · ${h >= 1 ? "+" + h + " h" : tr("prossima ora")}`, "pv"];
  }
  lab.textContent = testo;
  tipo.textContent = t[0]; tipo.className = "pc-tipo " + t[1];
  etich.textContent = t[0];
  etich.className = "rd-etichetta " + t[1];
  slider.value = S.k;
  slider.setAttribute("aria-valuetext", `${testo}, ${t[0]}`);
  $("[data-pc=prima]").disabled = S.k <= 0; $("[data-pc=dopo]").disabled = S.k >= S.fr.length - 1;
  $("[data-pc=adesso]").hidden = S.k === S.kAdesso;
}
function play(on){
  if(on === undefined) on = !S.play;
  clearInterval(S.play); S.play = null;
  const b = $("[data-pc=play]");
  if(on && S.fr.length){
    if(S.k >= S.fr.length - 1) mostra(0);
    S.play = setInterval(() => {
      if(!box.isConnected){ clearInterval(S.play); S.play = null; return; }      // carta tolta dalla pagina (cambio di pagina nell'app)
      mostra(S.k >= S.fr.length - 1 ? 0 : S.k + 1, true);
    }, VELOCITA[S.velocita] || VELOCITA.normale);
  }
  b.setAttribute("aria-pressed", String(!!S.play));
  b.setAttribute("aria-label", S.play ? tr("Pausa") : tr("Avvia l'animazione"));
  b.innerHTML = S.play ? "❚❚" : "▶";
}
const passo = n => { play(false); mostra(S.k + n, true); };
$(".pc-ctrl").addEventListener("click", e => {
  const b = e.target.closest("button"); if(!b) return;
  if(b.dataset.pc === "play") return play();
  if(b.dataset.pc === "prima") return passo(-1);
  if(b.dataset.pc === "dopo") return passo(1);
  if(b.dataset.pc === "adesso"){ play(false); return mostra(S.kAdesso, true); }
  if(b.dataset.vel){ S.velocita = b.dataset.vel; LS.set("fr_pc_vel", S.velocita); impostaControlli(); if(S.play) play(true); }
});
slider.addEventListener("input", () => { play(false); mostra(+slider.value); });
$(".pc-limite").addEventListener("change", e => { S.limite = e.target.checked; LS.set("fr_pc_limite", S.limite); const f = S.fr[S.k]; disegnaNeve(f && f.tipo === "prev" ? f.k : null); });
$(".pc-diss").addEventListener("change", e => { S.dissolvenza = e.target.checked; LS.set("fr_pc_diss", S.dissolvenza); box.classList.toggle("pc-nodiss", !S.dissolvenza); });
// tastiera: nella pagina dedicata ovunque; nelle altre pagine solo quando si sta usando la carta
(id ? document : root).addEventListener("keydown", e => {
  if(!S.fr.length || e.altKey || e.ctrlKey || e.metaKey) return;
  const t = e.target;
  if(t.closest && t.closest("select, textarea, input:not([type=range]):not([type=checkbox])")) return;
  if(e.key === " " && !(t.closest && t.closest("button, summary, a"))){ e.preventDefault(); play(); }
  else if((e.key === "ArrowLeft" || e.key === "ArrowRight") && !(t.type === "range")){ e.preventDefault(); passo(e.key === "ArrowLeft" ? -1 : 1); }
});
function impostaControlli(){
  root.querySelectorAll("[data-vel]").forEach(b => { const on = b.dataset.vel === S.velocita; b.classList.toggle("on", on); b.setAttribute("aria-pressed", String(on)); });
  $(".pc-limite").checked = S.limite; $(".pc-diss").checked = S.dissolvenza;
  box.classList.toggle("pc-nodiss", !S.dissolvenza);
}
impostaControlli();
disegnaArea();
disegnaSpot();
vistaIniziale();

/* ---------- dati: radar (subito) e previsione (file del sito) ---------- */
const stato = $(".pc-stato");
function messaggio(testo, tipo = "info"){ stato.innerHTML = testo ? `<div class="banner ${tipo === "err" ? "err" : tipo === "warn" ? "demo" : "wip"}" role="status">${testo}</div>` : ""; }
const ora = ms => new Date(ms).toLocaleTimeString(loc(), {hour: "2-digit", minute: "2-digit", timeZone: "Europe/Rome"});
function componi(){
  const fr = [], avvisi = [];
  if(S.radar) S.radar.forEach(f => fr.push(f));
  let kAdesso = fr.length - 1;
  if(S.dati){
    const ore = S.dati.ore.map(o => Date.parse(o));
    const dopo = S.radar && S.radar.length ? (S.radar[S.radar.length - 1].ora || Date.now()) : null;
    let iniz;
    if(dopo != null) iniz = ore.findIndex(o => o > dopo);          // dopo il radar: solo ore future del modello
    else{ iniz = indiceAdesso(S.dati.ore); kAdesso = 0; }          // senza radar: si parte dall'ora attuale del modello
    if(iniz >= 0) for(let k = iniz; k < ore.length && ore[k] <= Date.now() + ORE_PREVISIONE * 3600e3; k++) fr.push({tipo: "prev", k, ora: ore[k]});
    const eta = (Date.now() - Date.parse(S.dati.generato)) / 3600e3;
    if(Date.now() > ore[ore.length - 1] + 3600e3) avvisi.push(tr("La previsione è vecchia (scaricata {n} ore fa) e non copre più le prossime ore.", {n: Math.round(eta)}));
    else if(eta > VECCHIO_ORE) avvisi.push(tr("Previsione scaricata {n} ore fa: l'aggiornamento è in ritardo.", {n: Math.round(eta)}));
    else if(S.dati.demo) avvisi.push(tr("Anteprima con dati dimostrativi: una volta pubblicato il sito mostra i dati veri."));
  }
  if(!S.radar) avvisi.unshift(tr("Il radar non è raggiungibile in questo momento: vedi solo la previsione. Il radar ufficiale è sul sito della Provincia di Bolzano."));
  S.fr = fr; S.kAdesso = Math.max(0, kAdesso);
  if(!fr.length){
    messaggio(tr("Radar e previsione non sono disponibili in questo momento. Riprova tra qualche minuto."), "err");
    $(".pc-ctrl").classList.add("pc-off"); box.dataset.pronta = "vuota"; return;
  }
  messaggio(avvisi.join(" "), avvisi.length ? "warn" : "info");
  slider.max = fr.length - 1;
  slider.style.setProperty("--adesso", `${(S.kAdesso / Math.max(1, fr.length - 1) * 100).toFixed(1)}%`);
  const nR = S.radar ? S.radar.length : 0;
  slider.style.setProperty("--radar", `${(Math.max(0, nR - 0.5) / Math.max(1, fr.length - 1) * 100).toFixed(1)}%`);
  // per le ore di previsione restano confini e paesi del radar (solo le linee scure, senza pioggia e senza orario)
  if(S.radar && S.radar.length) linee.src = S.radar[S.radar.length - 1].url; else linee.removeAttribute("src");
  box.classList.toggle("rd-senza-radar", !nR);
  const cred = [`<a href="${RADAR.pagina}" target="_blank" rel="noopener">${tr("Radar: Provincia di Bolzano – MeteoSvizzera")}</a> (CC0)`];
  if(S.dati) cred.push(`${tr("Previsione")}: <a href="https://open-meteo.com/" target="_blank" rel="noopener">Open-Meteo</a> – ${esc(S.dati.etichetta || S.dati.modello || "")}`);
  box.querySelector(".rd-cred").innerHTML = cred.join(" · ");
  $(".pc-info").innerHTML = [
    S.radar ? `${tr("Radar")}: ${S.radar[nR - 1].ora ? tr("ultima immagine delle {ora}", {ora: ora(S.radar[nR - 1].ora)}) : tr("ultime {n} immagini, una ogni 5 minuti", {n: nR})} – ${tr("radar del Monte Macaion e radar svizzeri, open data CC0 della Provincia autonoma di Bolzano")}.` : "",
    S.dati ? `${tr("Previsione")}: ${tr("aggiornata alle {ora}", {ora: ora(Date.parse(S.dati.generato))})}${S.dati.corsa ? ` – ${tr("corsa del modello delle {h} UTC", {h: S.dati.corsa.slice(11, 13)})}` : ""}, ${tr("modello")} ${esc(S.dati.etichetta || S.dati.modello)} (<a href="https://open-meteo.com/" target="_blank" rel="noopener">Open-Meteo.com</a>, CC BY 4.0).` : ""
  ].filter(Boolean).join(" ");
  $(".pc-ctrl").classList.remove("pc-off");
  mostra(S.kAdesso);
}
async function carica(){
  messaggio(tr("Carico radar e previsione…"));
  const [rad, prev] = await Promise.all([datiRadar(), datiPrevisione()]);
  S.radar = rad && rad.length ? rad : null;
  S.dati = prev;
  componi();
}
// nella pagina dedicata subito; nelle altre pagine la carta c'è già (niente salti), i dati si chiedono quando si avvicina allo schermo
if(opz.pigro && typeof IntersectionObserver !== "undefined"){
  const io = new IntersectionObserver(es => { if(es.some(e => e.isIntersecting)){ io.disconnect(); carica(); } }, {rootMargin: "300px 0px"});
  io.observe(box);
}else (window.requestIdleCallback || (f => setTimeout(f, 0)))(carica, {timeout: 300});
return {ferma(){ play(false); }};
}
