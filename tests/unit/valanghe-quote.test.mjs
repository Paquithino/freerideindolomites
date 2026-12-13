/* Bollettino letto alle quote dello spot: solo quello che c'è scritto, mai stime */
import { test } from "node:test";
import assert from "node:assert/strict";
import { valeAQuota, livelliAQuote, quoteDelProblema, avForSpot, quoteSpotHTML } from "../../js/valanghe.js";
import { giudizio } from "../../js/giudizio.js";
import { state } from "../../js/state.js";
import { SPOTS } from "../../js/config.js";
import { VENETO } from "../fixtures/bollettini.mjs";
import { impostaLingua } from "../../js/i18n.js";

const spot = {id: "x", elev: 2300, q: {top: 2900, mid: 2100, base: 1300}, av: {p: ["IT-34"], ids: ["IT-34-BL-02"], kw: []}};
const B = (ratings, extra = {}) => ({regions: [{regionID: "IT-34-BL-02", name: "Ampezzo"}], dangerRatings: ratings, ...extra});

test("quote: sopra/sotto, limite del bosco = non si sa", () => {
  assert.equal(valeAQuota(null, 1000), true);
  assert.equal(valeAQuota({lowerBound: "2200"}, 2300), true);
  assert.equal(valeAQuota({lowerBound: "2200"}, 2100), false);
  assert.equal(valeAQuota({upperBound: "2200"}, 2100), true);
  assert.equal(valeAQuota({lowerBound: "1800", upperBound: "2400"}, 2500), false);
  assert.equal(valeAQuota({lowerBound: "treeline"}, 2500), null);
});

test("grado per quota: 3 in vetta, 2 a metà e alla base", () => {
  const q = livelliAQuote(spot, B([{mainValue: "considerable", elevation: {lowerBound: "2200"}}, {mainValue: "moderate", elevation: {upperBound: "2200"}}]));
  assert.deepEqual(q.righe.map(r => [r.k, r.max]), [["top", 3], ["mid", 2], ["base", 2]]);
  assert.equal(q.max, 3);
  assert.equal(q.incerto, false);
  assert.equal(q.sale, false);
});

test("mattino e pomeriggio: il pomeriggio più alto viene segnalato", () => {
  const q = livelliAQuote(spot, B([{mainValue: "moderate", validTimePeriod: "earlier"}, {mainValue: "considerable", validTimePeriod: "later"}]));
  assert.deepEqual(q.periodi, ["earlier", "later"]);
  assert.deepEqual(q.righe[0].liv, {earlier: 2, later: 3});
  assert.equal(q.sale, true);
});

test("limite del bosco: si applica il grado più alto a tutte le quote e lo si dichiara", () => {
  const q = livelliAQuote(spot, B([{mainValue: "considerable", elevation: {lowerBound: "treeline"}}, {mainValue: "low", elevation: {upperBound: "treeline"}}]));
  assert.ok(q.righe.every(r => r.max === 3));
  assert.equal(q.incerto, true);
});

test("problema: quali quote dello spot tocca", () => {
  assert.deepEqual(quoteDelProblema(spot, {elevation: {lowerBound: "2400"}}).quote, ["top"]);
  assert.deepEqual(quoteDelProblema(spot, {elevation: {upperBound: "1500"}}).quote, ["base"]);
  assert.deepEqual(quoteDelProblema(spot, {}).quote, ["top", "mid", "base"]);
  assert.deepEqual(quoteDelProblema(spot, {elevation: {lowerBound: "3200"}}).quote, []);
});

test("spot vero (Cortina) con bollettino di prova: grado alle sue quote, problemi e giudizio", () => {
  impostaLingua("it");
  state.av = {"IT-34": VENETO};
  const s = SPOTS.find(x => x.id === "cortina");
  const av = avForSpot(s);
  assert.equal(av.exact, true);
  assert.equal(av.level, 3);
  assert.equal(av.levelZona, 3);
  assert.deepEqual(av.quote.righe.map(r => r.max), [3, 2, 2], "vetta 2932 sopra 2200, metà 2107 e base 1282 sotto");
  assert.deepEqual(av.problemi.map(x => [x.p.problemType, x.quote]), [["wind_slab", ["top"]], ["persistent_weak_layers", ["top"]]]);
  assert.equal(av.tendenza.tipo, "decreasing");
  const h = quoteSpotHTML(s, av);
  assert.match(h, /Alle quote di questo spot/);
  assert.match(h, /riguarda: <b>Vetta<\/b>/);
  assert.match(h, /Nessun dato è stimato/);
  const g = giudizio({p48: 0, n72: 0, w7: 0, temp: -5}, av);
  assert.ok(g.avvisi.some(a => /Bollettino: Neve ventata sopra 2200 m · N-NE-E-NO/.test(a.replace(/\./g, ""))), g.avvisi.join(" | "));
});

test("spot con bollettino solo sotto le sue quote: il grado non sale per quello che vale altrove", () => {
  const alto = {...spot, q: {top: 3000, mid: 2600, base: 2300}};
  state.av = {"IT-34": [B([{mainValue: "considerable", elevation: {upperBound: "2000"}}, {mainValue: "moderate", elevation: {lowerBound: "2000"}}])]};
  const av = avForSpot(alto);
  assert.equal(av.level, 2);
  assert.equal(av.levelZona, 3);
});

test("zona non trovata: resta il grado massimo del bollettino, niente tabella per quota", () => {
  state.av = {"IT-34": [{regions: [{regionID: "IT-34-XX", name: "Altrove"}], dangerRatings: [{mainValue: "high", elevation: {lowerBound: "2500"}}]}]};
  const av = avForSpot({...spot, av: {p: ["IT-34"], ids: ["IT-34-BL-02"], kw: []}, q: {top: 2000, base: 1500}});
  assert.equal(av.exact, false);
  assert.equal(av.level, 4);
  assert.equal(quoteSpotHTML(spot, av), "");
});

test("Alta Badia, Sella e Alpe di Siusi trovano la loro micro-regione Euregio (Dolomiti di Gardena)", () => {
  state.av = {"IT-32-BZ": [
    {regions: [{regionID: "IT-32-BZ-18-02", name: "Dolomiti di Gardena"}, {regionID: "IT-32-BZ-20", name: "Dolomiti di Sesto"}], dangerRatings: [{mainValue: "low"}]},
    {regions: [{regionID: "IT-32-BZ-14", name: "Gruppo dell'Ortles"}], dangerRatings: [{mainValue: "considerable"}]}]};
  for(const id of ["alta-badia", "sella", "alpe-di-siusi", "val-gardena"]){
    const av = avForSpot(SPOTS.find(s => s.id === id));
    assert.equal(av.exact, true, id);
    assert.equal(av.level, 1, id + ": vale il bollettino della sua zona, non quello dell'Ortles");
  }
});
