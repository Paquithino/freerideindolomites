import { test, expect, apri, senzaScrollLaterale } from "./aiuto.mjs";

const conGA = page => page.addInitScript(() => { window.__FR_GA_TEST__ = "G-TEST123"; });
const richiesteGA = page => { const r = []; page.on("request", q => { if(q.url().includes("googletagmanager.com")) r.push(q.url()); }); return r; };

test.describe("Privacy, cookie e statistiche", () => {
  test("senza ID di Analytics: nessun banner, nessuna richiesta a Google, niente Google Fonts", async ({page, errori}) => {
    const ga = richiesteGA(page), font = [];
    page.on("request", q => { if(/fonts\.(googleapis|gstatic)\.com/.test(q.url())) font.push(q.url()); });
    await apri(page, "", {modo: "completa"});
    await expect(page.locator(".cons")).toHaveCount(0);
    await expect(page.locator("footer [data-consenso]")).toBeHidden();
    await expect(page.locator("footer.piede a", {hasText: "Privacy e cookie"})).toHaveAttribute("href", "privacy/");
    expect(ga).toEqual([]);
    expect(font, "i font sono del sito, non di Google").toEqual([]);
    await page.locator("footer.piede a", {hasText: "Privacy e cookie"}).click();
    await expect(page).toHaveURL(/\/privacy\/$/);
    await expect(page.locator("h1")).toHaveText("Privacy e cookie");
  });

  test("con Analytics: banner con Rifiuta/Accetta uguali; rifiutando Google non viene caricato e la scelta resta", async ({page, errori}) => {
    await conGA(page);
    const ga = richiesteGA(page);
    await apri(page, "", {modo: "completa"});
    const b = page.locator(".cons");
    await expect(b).toBeVisible();
    await expect(b).toContainText("Statistiche anonime delle visite");
    await expect(b.locator("a")).toHaveAttribute("href", "privacy/");
    const [no, si] = [await b.locator(".cons-no").boundingBox(), await b.locator(".cons-si").boundingBox()];
    expect(Math.abs(no.width - si.width)).toBeLessThan(2);          // stessa importanza
    expect(ga).toEqual([]);                                          // prima della scelta niente Google
    if(process.env.FOTO_PR) await page.screenshot({path: `${process.env.FOTO_PR}/${test.info().project.name}-banner.png`});
    await b.locator(".cons-no").click();
    await expect(b).toHaveCount(0);
    await page.reload();
    await expect(page.locator(".cons")).toHaveCount(0);
    expect(ga).toEqual([]);
    await senzaScrollLaterale(page);
  });

  test("con Analytics: la × vale come rifiuto; accettando si carica Google Analytics; dal piè di pagina si cambia idea", async ({page, errori}) => {
    await conGA(page);
    const ga = richiesteGA(page);
    await apri(page, "", {modo: "completa"});
    await page.locator(".cons .cons-x").click();
    expect(await page.evaluate(() => JSON.parse(localStorage.getItem("fr_consenso")).v)).toBe("no");
    const pref = page.locator("footer [data-consenso]");
    await expect(pref).toBeVisible();
    await pref.click();
    await page.locator(".cons .cons-si").click();
    await expect.poll(() => ga.length).toBeGreaterThan(0);
    expect(ga[0]).toContain("id=G-TEST123");
    await page.reload();
    await expect(page.locator(".cons")).toHaveCount(0);              // la scelta vale 6 mesi
  });

  for(const [url, h1, testo] of [["/privacy/", "Privacy e cookie", "solo se le accetti"], ["/en/privacy/", "Privacy and cookies", "if you accept them"]]){
    test(`pagina ${url}`, async ({page, errori}) => {
      await apri(page, "", {pagina: true, url});
      await expect(page.locator("h1")).toHaveText(h1);
      await expect(page.locator("#contenuto")).toContainText(testo);
      await expect(page.locator("#contenuto")).toContainText("Google Analytics");
      await expect(page.locator("#contenuto")).toContainText("info@freerideindolomites.com");
      await senzaScrollLaterale(page);
    });
  }
});
