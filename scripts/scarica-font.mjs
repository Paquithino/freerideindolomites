/* =========================================================
   SCARICA FONT — copia sul sito i font Barlow e Barlow Condensed (licenza SIL Open Font License)
   così le pagine non chiedono nulla a Google Fonts. Da lanciare una volta sola:
     node scripts/scarica-font.mjs
   Crea public/fonts/barlow-400.woff2 … barlow-condensed-700.woff2 (solo i caratteri latini, con accenti).
   ========================================================= */
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const DIR = join(resolve(dirname(fileURLToPath(import.meta.url)), ".."), "public", "fonts");
const FAMIGLIE = [["Barlow", "barlow", [400, 500, 600, 700, 800]], ["Barlow Condensed", "barlow-condensed", [600, 700]]];
// con un browser moderno Google risponde con i file .woff2 divisi per alfabeto
const UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36";
mkdirSync(DIR, {recursive: true});
for(const [fam, slug, pesi] of FAMIGLIE){
  for(const w of pesi){
    const css = await (await fetch(`https://fonts.googleapis.com/css2?family=${encodeURIComponent(fam)}:wght@${w}&display=swap`, {headers: {"User-Agent": UA}})).text();
    // il blocco "latin" (non latin-ext, vietnamese…) è l'ultimo del file e contiene tutti gli accenti italiani e tedeschi
    const blocchi = [...css.matchAll(/\/\*\s*([\w-]+)\s*\*\/\s*@font-face\s*{([^}]*)}/g)];
    const latin = blocchi.find(b => b[1] === "latin");
    const u = latin && (latin[2].match(/url\(([^)]+\.woff2)\)/) || [])[1];
    if(!u) throw new Error(`non trovo il file latin di ${fam} ${w}`);
    const buf = Buffer.from(await (await fetch(u)).arrayBuffer());
    writeFileSync(join(DIR, `${slug}-${w}.woff2`), buf);
    console.log(`public/fonts/${slug}-${w}.woff2  ${(buf.length / 1024).toFixed(0)} kB`);
  }
}
console.log("Fatto. Ora le pagine usano i font del sito.");
