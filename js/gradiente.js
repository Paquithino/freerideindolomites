/* =========================================================
   GRADIENTE TERMICO DEL MANTO NEVOSO — metamorfismo costruttivo (cristalli sfaccettati, brina di profondità)
   Formula:  TG = (T_base − T_superficie) / HS        [°C/m]
     T_base       = 0 °C  (alla base di un manto asciutto il suolo resta vicino a 0 °C per il flusso geotermico)
     T_superficie = temperatura dell'aria alla quota dello spot, mai sopra 0 °C (la neve non supera 0 °C)
     HS           = altezza della neve alla quota dello spot (m)
   Per seguire il manto, che reagisce lentamente, si usa la media delle ultime 24 ore della temperatura.
   Classi (manuali di nivologia AINEVA/CAI: debole < 0,5 °C/10 cm, medio 0,5–2 °C/10 cm, forte > 2 °C/10 cm):
     < 5 °C/m   debole       → arrotondamento dei grani (consolidamento)
     5–10       medio-debole → transizione
     10–20      medio        → crescita di cristalli sfaccettati
     ≥ 20       forte        → brina di profondità
   È una STIMA da modello (temperatura dell'aria al posto di quella della superficie, suolo a 0 °C, manto uniforme):
   segnala condizioni favorevoli al metamorfismo costruttivo, non osserva gli strati. Di notte, con cielo sereno,
   la superficie è spesso più fredda dell'aria: il gradiente vero può essere più alto della stima.
   ========================================================= */
export const HS_MIN = 10;          // sotto 10 cm di neve il calcolo non ha senso
export const SOGLIE = [5, 10, 20];
export const ORA = 3600e3;

export function gradiente(tAria, hsCm){
  if(tAria == null || hsCm == null || !isFinite(tAria) || !isFinite(hsCm) || hsCm < HS_MIN) return null;
  return (0 - Math.min(tAria, 0)) / (hsCm / 100);
}
export function classe(tg){
  if(tg == null) return null;
  if(tg >= 20) return {k: "forte", nome: "forte", effetto: "brina di profondità"};
  if(tg >= 10) return {k: "medio", nome: "medio", effetto: "cristalli sfaccettati"};
  if(tg >= 5) return {k: "basso", nome: "medio-debole", effetto: "transizione"};
  return {k: "debole", nome: "debole", effetto: "arrotondamento dei grani"};
}

/* per ogni ora della lista [{t, r:{t, hs}}]: gradiente con la temperatura media delle 24 ore precedenti (almeno 18 ore di dati) */
export function serie(lista){
  const out = new Array(lista.length).fill(null);
  for(let i = 0; i < lista.length; i++){
    const r = lista[i].r;
    if(!r || r.hs == null) continue;
    let s = 0, n = 0;
    for(let j = Math.max(0, i - 23); j <= i; j++){ const x = lista[j].r; if(x && x.t != null){ s += Math.min(x.t, 0); n++; } }
    if(n < 18) continue;
    out[i] = gradiente(s / n, r.hs);
  }
  return out;
}

/* ore consecutive più lunghe con gradiente ≥ soglia, in [da, a] (indici) */
function striscia(tg, da, a, soglia){
  let best = 0, cur = 0, fine = -1;
  for(let i = Math.max(0, da); i <= a && i < tg.length; i++){
    if(tg[i] != null && tg[i] >= soglia){ cur++; if(cur > best){ best = cur; fine = i; } } else cur = 0;
  }
  return {ore: best, fine};
}

/* analisi: ultime ore disponibili fino ad adesso + prossime 72 ore previste */
export function analisi(lista, adesso){
  const tg = serie(lista);
  const iNow = lista.findIndex(o => o.t === adesso);
  if(iNow < 0) return {tg, ok: false};
  const iPassato = Math.max(0, iNow - 14 * 24), iFuturo = Math.min(lista.length - 1, iNow + 72);
  const valide = (da, a) => tg.slice(da, a + 1).filter(v => v != null);
  const passato = valide(iPassato, iNow), futuro = valide(iNow + 1, iFuturo);
  if(!passato.length && !futuro.length) return {tg, ok: false, motivo: lista.some(o => o.r && o.r.hs != null && o.r.hs >= HS_MIN) ? "dati" : "neve"};
  // ore coperte davvero nel passato (per dire su quanti giorni si basa)
  let primo = -1; for(let i = iPassato; i <= iNow; i++) if(tg[i] != null){ primo = i; break; }
  const s10p = striscia(tg, iPassato, iNow, 10), s20p = striscia(tg, iPassato, iNow, 20);
  const s10 = striscia(tg, iPassato, iFuturo, 10), s20 = striscia(tg, iPassato, iFuturo, 20);
  const s10f = striscia(tg, iNow + 1, iFuturo, 10);
  // livello di attenzione: dipende da quanto a lungo dura il gradiente (servono giorni, non ore)
  let livello = 0;
  if(s10.ore >= 24) livello = 1;                       // possibile inizio di cristalli sfaccettati
  if(s10.ore >= 72 || s20.ore >= 48) livello = 2;      // condizioni favorevoli alla brina di profondità
  return {
    tg, ok: true, livello,
    adesso: tg[iNow],
    giorniPassato: primo >= 0 ? Math.round((iNow - primo) / 24 * 10) / 10 : 0,
    maxPassato: passato.length ? Math.max(...passato) : null,
    maxFuturo: futuro.length ? Math.max(...futuro) : null,
    ore10Passato: tg.slice(iPassato, iNow + 1).filter(v => v != null && v >= 10).length,
    striscia10: s10.ore, striscia20: s20.ore, striscia10Passato: s10p.ore, striscia20Passato: s20p.ore, striscia10Futuro: s10f.ore,
    inCorso: tg[iNow] != null && tg[iNow] >= 10
  };
}
