import { test } from "node:test";
import assert from "node:assert/strict";
import { DEFAULTS, SCENARIOS } from "../src/lib/clube/config.ts";
import { alerts, evaluatePlans, flowersWithLoss, plansFromAnswer, project, suggestedPrice } from "../src/lib/clube/calc.ts";

const plans = () => evaluatePlans(plansFromAnswer(DEFAULTS.bouquetFlowerCost), DEFAULTS);
const provavel = SCENARIOS.find((s) => s.id === "provavel")!;

test("preços sugeridos com os valores padrão", () => {
  assert.deepEqual(plans().map((p) => p.suggested), [106, 212, 823]);
});

test("Empresas usa 2,8× o custo do buquê comum", () => {
  assert.equal(plansFromAnswer(25)[2].flowerCost, 70);
});

test("cenário Provável no 12º mês: 55 assinantes, +R$ 6.091, sobra R$ 2.249", () => {
  const m12 = project(plans(), provavel, DEFAULTS).at(-1)!;
  assert.equal(Math.round(m12.subscribers), 55);
  assert.ok(m12.subscribers > 55.15 && m12.subscribers < 55.16, "assinantes não arredondados na conta");
  assert.equal(Math.round(m12.extraRevenue), 6091);
  assert.equal(Math.round(m12.extraProfit), 2249);
});

test("taxa + imposto + margem em 100% não gera preço (sem divisão por zero)", () => {
  assert.equal(suggestedPrice(100, { ...DEFAULTS, margin: 0.9 }), null);
  const r = evaluatePlans(plansFromAnswer(25), { ...DEFAULTS, margin: 0.95 });
  assert.ok(r.every((p) => p.price === 0 && Number.isFinite(p.profit)));
});

test("perda de 100% e participações zeradas não quebram", () => {
  assert.ok(Number.isFinite(flowersWithLoss(25, 1)));
  const r = evaluatePlans(plansFromAnswer(25).map((p) => ({ ...p, share: 0 })), DEFAULTS);
  const s = project(r, provavel, DEFAULTS);
  assert.ok(s.every((m) => Number.isFinite(m.extraRevenue)));
});

test("preço manual abaixo da margem gera alerta; padrão gera alerta de base", () => {
  const p = evaluatePlans(plansFromAnswer(25).map((x, i) => (i === 0 ? { ...x, price: 80 } : x)), DEFAULTS);
  const a = alerts(p, project(p, provavel, DEFAULTS), provavel, DEFAULTS);
  assert.ok(a.some((x) => x.id === "margin"));
  assert.ok(a.some((x) => x.id === "base")); // 6/mês ÷ 10% × 12 = 720 ofertas > 300 clientes
  assert.ok(a.length <= 3);
});

test("capacidade baixa gera alerta", () => {
  const i = { ...DEFAULTS, capacity: 10 };
  const p = evaluatePlans(plansFromAnswer(25), i);
  assert.ok(alerts(p, project(p, provavel, i), provavel, i).some((x) => x.id === "capacity"));
});

import { EMPTY, inputsOf, normalize } from "../src/lib/clube/state.ts";

test("responder 'Não sei' em tudo usa os padrões", () => {
  const s = normalize({ ...EMPTY, answers: { revenue: 99 }, unknown: ["revenue", "customers", "bouquetFlowerCost", "shipping", "capacity"] });
  assert.deepEqual(inputsOf(s), DEFAULTS);
});

test("estado vindo de fora é saneado", () => {
  const s = normalize({ view: "x", step: 99, answers: { revenue: -5, customers: "1" }, unknown: ["hack"], plans: [{ name: "<b>", deliveries: 500, price: -1 }] });
  assert.equal(s.view, "intro");
  assert.equal(s.step, 4);
  assert.deepEqual(s.answers, {});
  assert.deepEqual(s.unknown, []);
  assert.equal(s.plans![0].name, "b");
  assert.equal(s.plans![0].price, null);
});
