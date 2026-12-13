import { test, expect, apri, senzaScrollLaterale } from "./aiuto.mjs";
import { VENETO } from "../fixtures/bollettini.mjs";

const FOTO = process.env.FOTO_AVQ;
const conBollettini = s => { s.av = {"IT-34": VENETO}; s.avDate = {"IT-34": new Date().toISOString().slice(0, 10)}; s.avErr = false; };

test.describe("Valanghe alle quote dello spot", () => {
  test("pagina spot: grado per vetta, metà e base, problemi e tendenza letti dal bollettino", async ({page, errori}, info) => {
    await apri(page, "#spot-cortina", {modo: "completa", snapshot: conBollettini});
    const q = page.locator(".o-av .avq");
    await expect(q).toBeVisible();
    await expect(q.locator("h4")).toHaveText("Alle quote di questo spot");
    await expect(q.locator(".avq-tab tbody tr")).toHaveCount(3);
    await expect(q.locator(".avq-tab tbody tr").nth(0)).toContainText("Vetta");
    await expect(q.locator(".avq-tab tbody tr").nth(0)).toContainText("Marcato");
    await expect(q.locator(".avq-tab tbody tr").nth(2)).toContainText("Base");
    await expect(q.locator(".avq-tab tbody tr").nth(2)).toContainText("Moderato");
    await expect(q.locator(".avq-p li")).toHaveCount(2);
    await expect(q.locator(".avq-p li").first()).toContainText("Neve ventata");
    await expect(q.locator(".avq-p li").first()).toContainText("riguarda: Vetta");
    await expect(q).toContainText("in diminuzione");
    await expect(q).toContainText("Nessun dato è stimato");
    await expect(page.locator(".o-av .avq-zona")).toHaveText("Bollettino della zona");
    if(FOTO){ await q.scrollIntoViewIfNeeded(); await q.screenshot({path: `${FOTO}/${info.project.name}-avq.png`}); }
    await senzaScrollLaterale(page);
  });

  test("versione semplice: l'avviso del bollettino compare nel giudizio dello spot", async ({page, errori}) => {
    await apri(page, "#spot-cortina", {modo: "semplice", snapshot: conBollettini});
    await expect(page.locator("#v-detail")).toContainText("Bollettino: Neve ventata");
  });
});
