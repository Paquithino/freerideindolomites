import { test, expect, apri, senzaScrollLaterale, isDesktop } from "./aiuto.mjs";
import { readFileSync } from "node:fs";
import { datiFinti } from "../../js/precip-dati.js";
import { pxDa } from "../../js/radar.js";
import { SPOTS } from "../../js/config.js";

const FOTO = process.env.FOTO_PC;
const PNG = readFileSync(new URL("../fixtures/radar.png", import.meta.url));
const S_MARMOLADA = SPOTS.find(s => s.id === "marmolada");
const CORS = {"access-control-allow-origin": "*", "access-control-expose-headers": "Last-Modified"};

/* servizio radar finto: 15 immagini (ordine come quello vero: 11…15, 1…10), con o senza Last-Modified */
function radarFinto({conOre = true, giu = false, adesso = Date.now()} = {}){
  const nums = [11, 12, 13, 14, 15, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  const ultimo = Math.floor((adesso - 6 * 60e3) / 300e3) * 300e3;
  const ora = n => ultimo - (14 - nums.indexOf(n)) * 300e3;
  const richieste = [];
  const esterni = async (route, u) => { const r = await rispondi(route, u); return r === undefined ? undefined : true; };
  const rispondi = async (route, u) => {
    const url = new URL(u);
    if(url.hostname === "api-weather.services.siag.it"){
      richieste.push("api");
      if(giu){ await route.fulfill({status: 503, body: "", headers: CORS}); return true; }
      await route.fulfill({json: {rows: nums.map((n, i) => ({index: i + 1, num: n, foregroundUrl: `https://static-weather.services.siag.it/sys/fileN2_d_${n}.png`, backgroundUrl: null})),
        legendUrl: "https://static-weather.services.siag.it/sys/fileN_d_legend.jpg", backgroundUrl: "https://static-weather.services.siag.it/sys/fileNApp2_background.jpg"}, headers: CORS});
      return true;
    }
    if(url.hostname === "static-weather.services.siag.it"){
      const n = +(url.pathname.match(/_(\d+)\.png$/) || [])[1];
      const h = {...CORS, "content-type": "image/png"};
      if(conOre && n) h["last-modified"] = new Date(ora(n)).toUTCString();
      await route.fulfill({status: 200, body: route.request().method() === "HEAD" ? "" : PNG, headers: h});
      return true;
    }
  };
  return {esterni, richieste, ultimo};
}
const apriCarta = (page, opz = {}) => {
  const r = opz.radar || radarFinto();
  return apri(page, "", {pagina: true, url: opz.url || "/precipitazioni/", precipitazioni: datiFinti(), esterni: r.esterni, ...opz});
};
const pronta = page => expect(page.locator("#pcMappa")).toHaveAttribute("data-pronta", "1");

test.describe("Neve e pioggia: radar e previsione", () => {
  test("si apre sull'ultima immagine del radar, con titolo, legenda, crediti e ora", async ({page, errori}, info) => {
    const r = radarFinto();
    await apriCarta(page, {radar: r});
    await expect(page).toHaveTitle(/Radar meteo e previsione neve Dolomiti/);
    await expect(page.locator("h1")).toHaveText("Neve e pioggia: radar e previsione");
    await pronta(page);
    await expect(page.locator("#pcTipo")).toHaveText("Adesso · radar");
    await expect(page.locator(".rd-etichetta")).toHaveText("Adesso · radar");
    await expect(page.locator("#pcMappa")).toHaveAttribute("data-tipo", "radar");
    await expect(page.locator("#pcSlider")).toHaveValue("14");
    expect(+(await page.locator("#pcSlider").getAttribute("max"))).toBeGreaterThan(14 + 24);
    // ora letta dall'immagine (Last-Modified), in ora italiana
    const hhmm = new Date(r.ultimo).toLocaleTimeString("it-IT", {hour: "2-digit", minute: "2-digit", timeZone: "Europe/Rome"});
    await expect(page.locator("#pcOra")).toContainText(hhmm);
    // l'immagine mostrata è l'ultima del radar (num 10)
    await expect(page.locator(".rd-r.on")).toHaveAttribute("src", /fileN2_d_10\.png\?v=\d+$/);
    await expect(page.locator(".rd-sfondo")).toHaveAttribute("src", "radar/sfondo.jpg");
    const leg = page.locator(".pc-leg");
    if(await leg.getAttribute("open") === null) await leg.locator("summary").click();
    await expect(leg).toContainText("mm/h"); await expect(leg).toContainText(">120");
    await expect(page.locator(".rd-cred")).toContainText("Provincia di Bolzano");
    await expect(page.locator("#pcInfo")).toContainText("Monte Macaion");
    await expect(page.locator("#pcInfo")).toContainText("Open-Meteo");
    if(FOTO) await page.screenshot({path: `${FOTO}/${info.project.name}-rd-radar.png`});
    await senzaScrollLaterale(page);
  });

  test("dopo il radar la previsione, sulla stessa carta; e indietro nel radar", async ({page, errori}, info) => {
    await apriCarta(page, {ls: {fr_pc_vel: "veloce"}});
    await pronta(page);
    await page.locator("#pcDopo").click();
    await expect(page.locator("#pcMappa")).toHaveAttribute("data-tipo", "prev");
    await expect(page.locator("#pcTipo")).toHaveText(/^Previsto · /);
    await expect(page.locator(".rd-linee")).toHaveCSS("opacity", "1");             // confini del radar restano
    await expect(page.locator(".rd-r.on")).toHaveCount(0);
    await page.locator("#pcSlider").fill(String(14 + 45));
    const colorati = await page.evaluate(() => { const c = document.querySelector(".rd-p.on"), d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data; let n = 0; for(let i = 3; i < d.length; i += 4) if(d[i]) n++; return n; });
    expect(colorati).toBeGreaterThan(50);
    if(FOTO) await page.screenshot({path: `${FOTO}/${info.project.name}-rd-prev.png`});
    await page.locator("#pcAdesso").click();
    await expect(page.locator("#pcTipo")).toHaveText("Adesso · radar");
    await page.locator("#pcPrima").click();
    await expect(page.locator("#pcTipo")).toHaveText("Radar · misurato");
    await expect(page.locator(".rd-r.on")).toHaveAttribute("src", /fileN2_d_9\.png/);
    // play e pausa
    await page.locator("#pcPlay").click();
    await expect(page.locator("#pcPlay")).toHaveAttribute("aria-pressed", "true");
    await expect.poll(async () => +(await page.locator("#pcSlider").inputValue()), {timeout: 4000}).toBeGreaterThan(14);
    await page.locator("#pcPlay").click();
    await expect(page.locator("#pcPlay")).toHaveAttribute("aria-pressed", "false");
  });

  test("radar senza orari leggibili: nessuna ora inventata, solo la posizione nella sequenza", async ({page, errori}) => {
    await apriCarta(page, {radar: radarFinto({conOre: false})});
    await pronta(page);
    await expect(page.locator("#pcOra")).toHaveText("Ultima immagine radar");
    await page.locator("#pcPrima").click();
    await expect(page.locator("#pcOra")).toHaveText("5 minuti prima dell'ultima immagine");
  });

  test("radar non raggiungibile: avviso e solo previsione; niente di niente: messaggio chiaro", async ({page, errori}) => {
    await apriCarta(page, {radar: radarFinto({giu: true})});
    await pronta(page);
    await expect(page.locator("#pcStato")).toContainText("Il radar non è raggiungibile");
    await expect(page.locator("#pcTipo")).toHaveText("Adesso · modello");
    await page.unrouteAll({behavior: "ignoreErrors"});
    await apriCarta(page, {radar: radarFinto({giu: true}), precipitazioni: null});
    await expect(page.locator("#pcStato")).toContainText("non sono disponibili");
    await expect(page.locator("#pcCtrl")).toHaveClass(/pc-off/);
  });

  test("aperta dalla pagina dello spot: centrata sullo spot, con il popup", async ({page, errori}, info) => {
    const r = radarFinto();
    await apri(page, "#spot-marmolada", {modo: "completa", precipitazioni: datiFinti(), esterni: r.esterni});
    // la carta è già dentro la pagina dello spot, centrata su di lui
    const dentro = page.locator(".o-radar .rd-slot");
    await dentro.scrollIntoViewIfNeeded();
    await expect(dentro.locator(".pc-mappa")).toHaveAttribute("data-pronta", "1");
    await expect(dentro.locator('[data-pcspot="marmolada"]')).toHaveClass(/on/);
    await expect(dentro.locator(".pc-tipo")).toHaveText("Adesso · radar");
    await dentro.locator("[data-pc=dopo]").click();
    await expect(dentro.locator(".pc-mappa")).toHaveAttribute("data-tipo", "prev");
    // cambiare l'unità del vento ridisegna la pagina: la carta resta com'era (stesso momento)
    await page.locator('.o-plan [data-vu="kn"]').first().click();
    await expect(dentro.locator(".pc-mappa")).toHaveAttribute("data-tipo", "prev");
    // e si può aprire a tutta pagina
    const link = page.locator(".o-radar .rd-tutta a");
    await expect(link).toHaveAttribute("href", "precipitazioni/?spot=marmolada");
    await link.click();
    await expect(page).toHaveURL(/\/precipitazioni\/\?spot=marmolada$/);
    await pronta(page);
    await expect(page.locator('[data-pcspot="marmolada"]')).toHaveClass(/on/);
    // lo spot è al centro della carta
    const [x, y] = pxDa(S_MARMOLADA.lat, S_MARMOLADA.lon);
    const scarto = await page.evaluate(([x, y]) => {
      const el = document.querySelector("#pcMappa"), m = new DOMMatrix(getComputedStyle(el.querySelector(".rd-palco")).transform);
      return Math.hypot(x * m.a + m.e - el.clientWidth / 2, y * m.d + m.f - el.clientHeight / 2);
    }, [x, y]);
    expect(scarto).toBeLessThan(3);
    const pop = page.locator(".pc-pop");
    await expect(pop).toContainText("Marmolada");
    await expect(pop.locator("a")).toHaveAttribute("href", "spot/marmolada/");
    await page.locator("#pcDopo").click();
    await expect(pop).toContainText(/mm\/h · (neve|mista|pioggia)|Niente precipitazioni previste/);
    if(FOTO) await page.screenshot({path: `${FOTO}/${info.project.name}-rd-spot.png`});
  });

  test("sezione Previsione: la carta radar e previsione è nella pagina, sopra la previsione giorno per giorno", async ({page, errori}, info) => {
    const r = radarFinto();
    await apri(page, "#previsione", {modo: "completa", precipitazioni: datiFinti(), esterni: r.esterni});
    const sez = page.locator("#v-pianifica .rd-sez");
    await expect(sez.locator("h2")).toContainText("Neve e pioggia · radar e previsione");
    await expect(sez.locator(".pc-mappa")).toHaveAttribute("data-pronta", "1");
    await expect(sez.locator(".pc-tipo")).toHaveText("Adesso · radar");
    // prima della tabella dei giorni
    const prima = await page.evaluate(() => { const a = document.querySelector("#v-pianifica .rd-sez"), b = document.querySelector("#planTable"); return !!(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING); });
    expect(prima).toBe(true);
    if(FOTO) await page.screenshot({path: `${FOTO}/${info.project.name}-rd-previsione.png`, fullPage: false});
    await senzaScrollLaterale(page);
  });

  test("popup dello spot: si chiude con la × anche mentre l'animazione va, e non copre i pulsanti dello zoom", async ({page, errori}) => {
    await apriCarta(page, {url: "/precipitazioni/?spot=sella", ls: {fr_pc_vel: "veloce"}});
    await pronta(page);
    const pop = page.locator(".pc-pop");
    await expect(pop).toBeVisible();
    await page.locator("#pcPlay").click();
    await expect.poll(async () => +(await page.locator("#pcSlider").inputValue()), {timeout: 4000}).toBeGreaterThan(15);   // già nelle ore di previsione
    await expect(pop).toContainText(/mm\/h|Niente precipitazioni previste|Fuori dall'area/);
    // la × non deve stare sotto i pulsanti dello zoom
    const x = await pop.locator(".pc-popx").boundingBox(), z = await page.locator('[data-rdz="+"]').boundingBox();
    expect(x.x + x.width).toBeLessThanOrEqual(z.x);
    await pop.locator(".pc-popx").click();
    await expect(pop).toBeHidden();
    await expect(page.locator('[data-pcspot="sella"]')).not.toHaveClass(/on/);
    await page.locator("#pcPlay").click();
  });

  test("zoom con i pulsanti e trascinamento con il dito", async ({page, errori}) => {
    await apriCarta(page);
    await pronta(page);
    const box = page.locator("#pcMappa");
    const z0 = +(await box.getAttribute("data-zoom"));
    await page.locator('[data-rdz="+"]').click();
    await expect.poll(async () => +(await box.getAttribute("data-zoom"))).toBeGreaterThan(z0);
    const tx = () => page.evaluate(() => new DOMMatrix(getComputedStyle(document.querySelector(".rd-palco")).transform).e);
    const a = await tx();
    await page.evaluate(() => {
      const el = document.querySelector("#pcMappa"), r = el.getBoundingClientRect();
      const ev = (tipo, x, y) => el.dispatchEvent(new PointerEvent(tipo, {pointerId: 7, pointerType: "touch", isPrimary: true, bubbles: true, cancelable: true, clientX: r.left + x, clientY: r.top + y}));
      ev("pointerdown", 60, 60);
      for(let i = 1; i <= 5; i++) ev("pointermove", 60 + i * 20, 60 + i * 4);
      ev("pointerup", 160, 80);
    });
    await expect.poll(tx).toBeGreaterThan(a + 50);
    await page.locator('[data-rdz="0"]').click();
    await expect.poll(async () => +(await box.getAttribute("data-zoom"))).toBeCloseTo(z0, 1);
    await senzaScrollLaterale(page);
  });

  test("limite neve nelle ore di previsione: si accende, si spegne e la scelta resta", async ({page, errori}) => {
    await apriCarta(page);
    await pronta(page);
    // un'ora di previsione con la perturbazione in pieno (dove c'è una linea neve/pioggia)
    const v = await page.evaluate(() => {
      const sl = document.querySelector("#pcSlider");
      for(let i = 15; i <= +sl.max; i++){ sl.value = i; sl.dispatchEvent(new Event("input")); if(document.querySelectorAll(".rd-neve path").length === 2) return i; }
      return -1;
    });
    expect(v).toBeGreaterThan(14);
    await expect(page.locator(".rd-neve path")).toHaveCount(2);
    await page.locator("#pcLimite").uncheck();
    await expect(page.locator(".rd-neve path")).toHaveCount(0);
    await page.reload();
    await pronta(page);
    await expect(page.locator("#pcLimite")).not.toBeChecked();
  });

  test("tastiera: frecce e spazio", async ({page, errori}, info) => {
    test.skip(!isDesktop(info), "tastiera solo su computer");
    await apriCarta(page);
    await pronta(page);
    await page.locator("h1").click();
    await page.keyboard.press("ArrowLeft"); await page.keyboard.press("ArrowLeft");
    await expect(page.locator("#pcSlider")).toHaveValue("12");
    await page.keyboard.press("Space");
    await expect(page.locator("#pcPlay")).toHaveAttribute("aria-pressed", "true");
    await page.keyboard.press("Space");
    await expect(page.locator("#pcPlay")).toHaveAttribute("aria-pressed", "false");
  });
});
