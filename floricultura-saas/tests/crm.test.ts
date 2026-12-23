import { test } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { attributionFromUrl, originLabel, sanitizeAttribution } from "../src/lib/attribution.ts";
import { demoLeadNotes, demoLeadTitle } from "../src/lib/demo-lead.ts";
import { capiPayload, hashUserData } from "../src/lib/meta-capi.ts";

const sha = (v: string) => createHash("sha256").update(v).digest("hex");

test("origem: lê UTMs e monta o fbc", () => {
  const a = attributionFromUrl("https://florescer.app/?utm_source=meta&utm_campaign=vendas-vitrine&fbclid=ABC", 1700000000000);
  assert.equal(a?.utm_source, "meta");
  assert.equal(a?.utm_campaign, "vendas-vitrine");
  assert.equal(a?.fbc, "fb.1.1700000000000.ABC");
  assert.equal(a?.landing, "/");
  assert.equal(originLabel(a), "vendas-vitrine");
});

test("origem: visita sem UTM não sobrescreve nada", () => {
  assert.equal(attributionFromUrl("https://florescer.app/#planos"), null);
  assert.equal(attributionFromUrl("não é url"), null);
  assert.equal(originLabel(null), "direto");
  assert.equal(originLabel({ fbclid: "x" }), "meta");
});

test("origem: limpa o que vem do navegador", () => {
  const a = sanitizeAttribution({ utm_campaign: " x ".repeat(200), hack: "<script>", fbc: 5 });
  assert.equal(a.utm_campaign!.length, 200);
  assert.equal("hack" in a, false);
  assert.equal("fbc" in a, false);
  assert.deepEqual(sanitizeAttribution(null), {});
});

test("meta: dados do cliente normalizados e criptografados", () => {
  const u = hashUserData({ email: " Maria@Flor.com ", phone: "(41) 99999-0000", name: "Márcia de Souza" });
  assert.deepEqual(u.em, [sha("maria@flor.com")]);
  assert.deepEqual(u.ph, [sha("5541999990000")]);
  assert.deepEqual(u.fn, [sha("marcia")]);
  assert.deepEqual(u.ln, [sha("souza")]);
  assert.deepEqual(hashUserData({ phone: "123" }), {});
});

test("meta: evento de compra com id para não duplicar", () => {
  const p = capiPayload({ name: "Purchase", eventId: "sinnu-t1", time: new Date(1700000000000), user: { email: "a@b.com", fbc: "fb.1.1.X" }, value: 197, contentName: "profissional" });
  const ev = p.data[0];
  assert.equal(ev.event_name, "Purchase");
  assert.equal(ev.event_id, "sinnu-t1");
  assert.equal(ev.event_time, 1700000000);
  assert.equal(ev.action_source, "website");
  assert.equal((ev.user_data as Record<string, unknown>).fbc, "fb.1.1.X");
  assert.deepEqual(ev.custom_data, { value: 197, currency: "BRL", content_name: "profissional" });
});

test("demonstração: título do card mostra as respostas e a campanha", () => {
  const lead = { name: "Maria", revenue: "Até R$ 5 mil", period: "Manhã", source: "hero" };
  assert.equal(demoLeadTitle(lead, "vendas-vitrine"), "Maria · Até R$ 5 mil · Manhã · vendas-vitrine");
  assert.equal(demoLeadTitle({ name: "Maria", revenue: "", period: "" }, "direto"), "Maria");
});

test("demonstração: notas levam respostas e UTMs", () => {
  const notes = demoLeadNotes(
    { name: "Maria", revenue: "Até R$ 5 mil", period: "Manhã", source: "hero" },
    { utm_source: "meta", utm_medium: "cpc", utm_campaign: "teste01", utm_content: "video" },
  );
  assert.equal(
    notes,
    "Pediu a demonstração gratuita pelo site. Faturamento mensal: Até R$ 5 mil. Melhor horário: Manhã. Botão: hero. Origem: fonte meta, mídia cpc, campanha teste01, conteúdo video.",
  );
  assert.equal(demoLeadNotes({ name: "Maria" }, {}), "Pediu a demonstração gratuita pelo site.");
});
