/* =========================================================
   CONSENSO COOKIE + GOOGLE ANALYTICS 4
   - senza GA_ID (config.js) non fa nulla: nessun banner, nessuno script esterno
   - con GA_ID: banner in basso con "Rifiuta" e "Accetta" uguali; la × chiude = rifiuta
   - Google Analytics si carica SOLO dopo "Accetta"; prima nessuna richiesta a Google
   - la scelta vale 6 mesi (poi il banner torna); "Preferenze cookie" nel piè di pagina la riapre
   - se si ritira il consenso: cookie _ga cancellati e pagina ricaricata (lo script non resta attivo)
   ========================================================= */
import { GA_ID } from "./config.js";
import { t, url } from "./i18n.js";

const K = "fr_consenso", VALIDITA = 182 * 24 * 3600e3;
const leggi = () => { try{ const v = JSON.parse(localStorage.getItem(K)); return v && (v.v === "si" || v.v === "no") && Date.now() - v.t < VALIDITA ? v : null; }catch(e){ return null; } };
const scrivi = v => { try{ localStorage.setItem(K, JSON.stringify({v, t: Date.now()})); }catch(e){} };
export const consenso = () => (leggi() || {}).v || null;
/* ID di Analytics: quello di config.js (i test possono provarne uno finto con window.__FR_GA_TEST__) */
const idGA = () => GA_ID || (typeof window !== "undefined" && window.__FR_GA_TEST__) || "";

let caricato = false;
export function caricaAnalytics(id = idGA()){
  if(caricato || !id) return;
  caricato = true;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function(){ window.dataLayer.push(arguments); };
  window.gtag("js", new Date());
  window.gtag("config", id, {anonymize_ip: true});
  const s = document.createElement("script");
  s.async = true; s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`;
  document.head.appendChild(s);
}
function cancellaCookieGA(){
  const host = location.hostname, dom = ["", host, "." + host, "." + host.split(".").slice(-2).join(".")];
  for(const c of document.cookie.split(";").map(x => x.split("=")[0].trim()).filter(n => /^_ga/.test(n)))
    for(const d of dom) document.cookie = `${c}=; Max-Age=0; path=/${d ? "; domain=" + d : ""}`;
}

function banner(){
  if(document.querySelector(".cons")) return;
  const el = document.createElement("div");
  el.className = "cons"; el.setAttribute("role", "dialog"); el.setAttribute("aria-live", "polite"); el.setAttribute("aria-label", t("Cookie e statistiche"));
  el.innerHTML = `<button type="button" class="cons-x" data-cons="no" aria-label="${t("Chiudi e rifiuta")}">×</button>
    <p><b>${t("Statistiche anonime delle visite")}</b> ${t("Se accetti usiamo Google Analytics (cookie di Google) solo per contare le visite e capire quali pagine servono di più. Nessuna pubblicità, nessun altro cookie di tracciamento. Il sito funziona allo stesso modo anche se rifiuti.")} <a href="${url("privacy/") }">${t("Informativa privacy e cookie")}</a></p>
    <div class="cons-b"><button type="button" class="cons-no" data-cons="no">${t("Rifiuta")}</button><button type="button" class="cons-si" data-cons="si">${t("Accetta")}</button></div>`;
  el.addEventListener("click", e => {
    const b = e.target.closest("[data-cons]"); if(!b) return;
    const prima = consenso();
    scrivi(b.dataset.cons);
    el.remove();
    if(b.dataset.cons === "si") caricaAnalytics();
    else if(prima === "si" || caricato){ cancellaCookieGA(); location.reload(); }
  });
  document.body.appendChild(el);
}

export function avviaConsenso(){
  if(!idGA()) return;
  document.querySelectorAll("[data-consenso]").forEach(b => { b.hidden = false; b.addEventListener("click", () => banner()); });
  const c = consenso();
  if(c === "si") caricaAnalytics();
  else if(!c) banner();
}
