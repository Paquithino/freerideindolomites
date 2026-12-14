/* Gradiente termico nel manto: formula, classi, durata */
import { test } from "node:test";
import assert from "node:assert/strict";
import { gradiente, classe, serie, analisi, HS_MIN } from "../../js/gradiente.js";

const H = 3600e3, T0 = Date.UTC(2026, 11, 10, 0);
const lista = (ore, f) => Array.from({length: ore}, (_, i) => ({t: T0 + i * H, r: f(i)}));

test("formula: (0 − T superficie) / HS in metri; la superficie non va sopra 0 °C", () => {
  assert.equal(gradiente(-10, 50), 20);
  assert.equal(gradiente(-5, 100), 5);
  assert.equal(gradiente(3, 80), 0);
  assert.equal(gradiente(-10, HS_MIN - 1), null, "neve troppo poca");
  assert.equal(gradiente(null, 50), null);
});

test("classi: 5 / 10 / 20 °C/m", () => {
  assert.equal(classe(3).k, "debole");
  assert.equal(classe(7).k, "basso");
  assert.equal(classe(12).k, "medio");
  assert.equal(classe(25).k, "forte");
  assert.equal(classe(null), null);
});

test("serie: media delle ultime 24 ore della temperatura (servono almeno 18 ore)", () => {
  const l = lista(30, i => ({t: i % 2 ? -12 : -8, hs: 50}));
  const s = serie(l);
  assert.equal(s[10], null, "meno di 18 ore");
  assert.equal(Math.round(s[29]), 20);   // media −10 °C su 0,5 m
});

test("analisi: freddo secco su neve sottile per giorni → livello 2 (brina di profondità)", () => {
  const l = lista(24 * 8, () => ({t: -9, hs: 40}));   // 22,5 °C/m
  const adesso = l[24 * 5].t;
  const a = analisi(l, adesso);
  assert.equal(a.ok, true);
  assert.equal(a.livello, 2);
  assert.ok(a.adesso > 20);
  assert.ok(a.striscia20 >= 48);
});

test("analisi: una sola notte fredda non basta; neve profonda e mite → livello 0", () => {
  const notte = lista(24 * 6, i => ({t: i >= 24 * 3 && i < 24 * 3 + 12 ? -20 : -1, hs: 150}));
  assert.equal(analisi(notte, notte[24 * 4].t).livello, 0);
  const profondo = lista(24 * 6, () => ({t: -6, hs: 200}));   // 3 °C/m
  assert.equal(analisi(profondo, profondo[24 * 4].t).livello, 0);
});

test("analisi: il segnale solo nella previsione viene riconosciuto (e il passato resta pulito)", () => {
  const l = lista(24 * 8, i => ({t: i < 24 * 5 ? -2 : -8, hs: 60}));    // dopo l'ora 120: 13 °C/m
  const a = analisi(l, l[24 * 5 - 1].t);
  assert.equal(a.striscia10Passato, 0);
  assert.ok(a.striscia10Futuro >= 48);
  assert.ok(a.livello >= 1);
});

test("analisi: senza neve non si calcola", () => {
  const l = lista(48, () => ({t: -10, hs: 0}));
  const a = analisi(l, l[30].t);
  assert.equal(a.ok, false);
  assert.equal(a.motivo, "neve");
});
