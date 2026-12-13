/* Bollettini di Veneto e Friuli: prima il file AINEVA nella lingua del sito, il bollettino EAWS (spesso in inglese) solo come riserva */
import { test } from "node:test";
import assert from "node:assert/strict";
import { fetchProvider, AINEVA_JSON } from "../../js/valanghe.js";
import { state } from "../../js/state.js";
import { impostaLingua } from "../../js/i18n.js";

const fra = h => new Date(Date.now() + h * 3600e3).toISOString();
const bol = lang => ({bulletins: [{bulletinID: "x", lang, validTime: {startTime: fra(-8), endTime: fra(16)}, regions: [{regionID: "IT-34-BL-02", name: lang === "it" ? "Dolomiti Ampezzane" : "Ampezzo Dolomites"}], dangerRatings: [{mainValue: "moderate"}]}]});

async function con(risposte, f){
  const vero = globalThis.fetch, chieste = [];
  globalThis.fetch = async u => { chieste.push(u); const r = risposte(u); return r ? new Response(JSON.stringify(r), {status: 200}) : new Response("", {status: 404}); };
  try{ state.avDate = {}; return [await f(), chieste]; }finally{ globalThis.fetch = vero; }
}

test("Veneto: si legge il bollettino AINEVA in italiano", async () => {
  impostaLingua("it");
  const [bs, chieste] = await con(u => u === AINEVA_JSON("IT-34", "it") ? bol("it") : bol("en"), () => fetchProvider("IT-34"));
  assert.equal(chieste[0], "https://bollettini.aineva.it/albina_files/latest/IT-34_it_CAAMLv6.json");
  assert.equal(bs[0].lang, "it");
  assert.equal(bs[0].regions[0].name, "Dolomiti Ampezzane");
  assert.match(state.avDate["IT-34"], /^\d{4}-\d{2}-\d{2}$/);
});

test("sito in inglese: il bollettino AINEVA in inglese", async () => {
  impostaLingua("en");
  const [bs, chieste] = await con(u => u.includes("_en_") ? bol("en") : null, () => fetchProvider("IT-36"));
  assert.equal(chieste[0], AINEVA_JSON("IT-36", "en"));
  assert.equal(bs[0].lang, "en");
  impostaLingua("it");
});

test("AINEVA non risponde o bollettino scaduto: si usa il bollettino EAWS come prima", async () => {
  impostaLingua("it");
  const [bs, chieste] = await con(u => u.includes("eaws_bulletins") ? bol("en") : null, () => fetchProvider("IT-34"));
  assert.ok(chieste.some(u => u.includes("eaws_bulletins")));
  assert.equal(bs[0].lang, "en");
  const scaduto = {bulletins: [{...bol("it").bulletins[0], validTime: {startTime: fra(-60), endTime: fra(-36)}}]};
  const [bs2] = await con(u => u.includes("aineva") ? scaduto : u.includes("eaws_bulletins") ? bol("en") : null, () => fetchProvider("IT-34"));
  assert.equal(bs2[0].lang, "en", "il bollettino AINEVA di due giorni fa non si usa");
});
