/* =========================================================
   PAGINA "NEVE E PIOGGIA" — radar + previsione a tutta pagina
   (la carta è in js/radar-vista.js: la stessa compare nella sezione Previsione e nelle pagine degli spot)
   ?spot=<id> apre la carta centrata sullo spot
   ========================================================= */
import "./menu.js";
import { montaRadar } from "./radar-vista.js";

montaRadar(document.querySelector("#rdRoot"), {pagina: true, spot: new URLSearchParams(location.search).get("spot")});
