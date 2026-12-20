/** Contas do Clube de Flores. Funções puras, sem interface. Percentuais em decimal. */
import { BUSINESS_FLOWER_FACTOR, DEFAULT_PLANS, MONTHS, type ClubInputs, type PlanInput, type Scenario } from "./config.ts";

const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : 0);
const clamp01 = (v: number) => Math.min(0.99, Math.max(0, num(v)));

/** Custo das flores já contando o que se perde (murcha, quebra). */
export function flowersWithLoss(flowerCost: number, loss: number): number {
  return num(flowerCost) / (1 - clamp01(loss));
}

/** Custo mensal de um plano para a loja. */
export function planCost(p: Pick<PlanInput, "deliveries" | "flowerCost">, i: ClubInputs): number {
  const perDelivery = flowersWithLoss(p.flowerCost, i.loss) + num(i.packaging) + num(i.assembly) + num(i.shipping);
  return Math.max(0, num(p.deliveries)) * perDelivery;
}

/** Quanto fica do preço depois de taxa e imposto (0 a 1). */
const keep = (i: ClubInputs) => 1 - num(i.fee) - num(i.tax);

/**
 * Preço sugerido, arredondado para cima em reais inteiros.
 * null quando taxa + imposto + sobra desejada chegam a 100% (não existe preço que feche a conta).
 */
export function suggestedPrice(cost: number, i: ClubInputs): number | null {
  const d = keep(i) - num(i.margin);
  if (d <= 0) return null;
  return Math.ceil(cost / d - 1e-9);
}

/** Quanto sobra por mês em um assinante do plano. */
export function planProfit(price: number, cost: number, i: ClubInputs): number {
  return num(price) * keep(i) - cost;
}

/** Sobra sobre o preço, em decimal (para avisar quando está baixa). */
export function profitShare(price: number, cost: number, i: ClubInputs): number {
  return price > 0 ? planProfit(price, cost, i) / price : 0;
}

/** Planos padrão com o custo de flores informado na pergunta 3. */
export function plansFromAnswer(bouquetFlowerCost: number): PlanInput[] {
  return DEFAULT_PLANS.map((p) => ({
    ...p,
    flowerCost: p.id === "empresas" ? Math.round(bouquetFlowerCost * BUSINESS_FLOWER_FACTOR * 100) / 100 : bouquetFlowerCost,
  }));
}

export type PlanResult = PlanInput & { cost: number; suggested: number | null; price: number; profit: number; share01: number; profitShare: number };

export function evaluatePlans(plans: PlanInput[], i: ClubInputs): PlanResult[] {
  const total = plans.reduce((s, p) => s + Math.max(0, num(p.share)), 0);
  return plans.map((p) => {
    const cost = planCost(p, i);
    const suggested = suggestedPrice(cost, i);
    const price = p.price != null && p.price > 0 ? p.price : suggested ?? 0;
    return {
      ...p, cost, suggested, price,
      profit: planProfit(price, cost, i),
      share01: total > 0 ? Math.max(0, num(p.share)) / total : 0,
      profitShare: profitShare(price, cost, i),
    };
  });
}

export type MonthPoint = { month: number; subscribers: number; revenue: number; extraRevenue: number; extraProfit: number; deliveries: number };

/** Projeção mês a mês. Assinantes não são arredondados na conta. */
export function project(plans: PlanResult[], s: Pick<Scenario, "newPerMonth" | "churn">, i: ClubInputs, months = MONTHS): MonthPoint[] {
  const avgPrice = plans.reduce((t, p) => t + p.price * p.share01, 0);
  const avgProfit = plans.reduce((t, p) => t + p.profit * p.share01, 0);
  const avgDeliveries = plans.reduce((t, p) => t + num(p.deliveries) * p.share01, 0);
  const notExisting = 1 - clamp01(i.existing);
  const out: MonthPoint[] = [];
  let subs = 0;
  for (let m = 1; m <= months; m++) {
    subs = subs * (1 - clamp01(s.churn)) + Math.max(0, num(s.newPerMonth));
    const revenue = subs * avgPrice;
    out.push({
      month: m,
      subscribers: subs,
      revenue,
      extraRevenue: revenue * notExisting,
      extraProfit: subs * avgProfit * notExisting - num(i.subscription),
      deliveries: subs * avgDeliveries,
    });
  }
  return out;
}

export type Alert = { id: "capacity" | "margin" | "base"; text: string };

/** Até 3 alertas em linguagem simples. */
export function alerts(plans: PlanResult[], series: MonthPoint[], s: Pick<Scenario, "newPerMonth">, i: ClubInputs): Alert[] {
  const out: Alert[] = [];
  const peak = Math.max(0, ...series.map((m) => m.deliveries));
  if (peak > num(i.capacity)) {
    out.push({ id: "capacity", text: `Em 12 meses seriam cerca de ${Math.round(peak)} entregas por mês, mais do que as ${Math.round(num(i.capacity))} que a loja consegue fazer. Planeje mais um entregador ou limite as vagas.` });
  }
  const low = plans.filter((p) => p.profitShare < num(i.margin) - 1e-9);
  if (low.length) {
    out.push({ id: "margin", text: `${low.map((p) => p.name).join(", ")}: o preço deixa menos sobra do que você quer. Suba o preço ou reduza o custo das flores.` });
  }
  const conv = num(i.conversion);
  const offersNeeded = conv > 0 ? (Math.max(0, num(s.newPerMonth)) / conv) * MONTHS : Infinity;
  if (offersNeeded > num(i.customers)) {
    out.push({ id: "base", text: `Para conseguir esses assinantes você precisaria oferecer o clube a cerca de ${Number.isFinite(offersNeeded) ? Math.round(offersNeeded) : "muitas"} pessoas em 12 meses, mas tem ${Math.round(num(i.customers))} clientes. Divulgue também para quem ainda não compra.` });
  }
  return out.slice(0, 3);
}
