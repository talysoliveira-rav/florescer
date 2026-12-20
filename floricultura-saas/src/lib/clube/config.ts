/**
 * Valores padrão do Clube de Flores. São SUPOSIÇÕES de partida, não dados da loja.
 * Percentuais em decimal (0.1 = 10%). Mude aqui e tudo o resto acompanha.
 */
export type PlanInput = { id: string; name: string; deliveries: number; flowerCost: number; share: number; price?: number | null };
export type Scenario = { id: "conservador" | "provavel" | "otimista"; label: string; newPerMonth: number; churn: number };

export type ClubInputs = {
  revenue: number;            // faturamento mensal da loja
  customers: number;          // clientes que compraram nos últimos 12 meses
  bouquetFlowerCost: number;  // custo das flores de um buquê comum
  shipping: number;           // custo médio de uma entrega
  capacity: number;           // entregas extras por mês que a loja aguenta
  loss: number;
  packaging: number;
  assembly: number;
  fee: number;                // taxa do cartão / meio de pagamento
  tax: number;
  margin: number;             // sobra desejada sobre o preço
  existing: number;           // parte da receita que já existiria sem o clube
  subscription: number;       // mensalidade do sistema
  conversion: number;         // ofertas que viram assinatura
};

export const DEFAULTS: ClubInputs = {
  revenue: 30000,
  customers: 300,
  bouquetFlowerCost: 25,
  shipping: 12,
  capacity: 120,
  loss: 0.1,
  packaging: 5,
  assembly: 8,
  fee: 0.04,
  tax: 0.06,
  margin: 0.4,
  existing: 0.3,
  subscription: 197,
  conversion: 0.1,
};

/** Empresas usa flores maiores: 2,8× o buquê comum. */
export const BUSINESS_FLOWER_FACTOR = 2.8;

export const DEFAULT_PLANS: PlanInput[] = [
  { id: "casa", name: "Casa", deliveries: 1, flowerCost: 25, share: 0.8 },
  { id: "quinzenal", name: "Quinzenal", deliveries: 2, flowerCost: 25, share: 0.15 },
  { id: "empresas", name: "Empresas", deliveries: 4, flowerCost: 70, share: 0.05 },
];

export const SCENARIOS: Scenario[] = [
  { id: "conservador", label: "Conservador", newPerMonth: 3, churn: 0.08 },
  { id: "provavel", label: "Provável", newPerMonth: 6, churn: 0.05 },
  { id: "otimista", label: "Otimista", newPerMonth: 12, churn: 0.04 },
];

export const MONTHS = 12;

/** As 5 perguntas do preenchimento rápido, na ordem. */
export const QUESTIONS = [
  { key: "revenue", title: "Quanto a loja fatura por mês?", help: "Some tudo o que entra num mês comum, antes de pagar as contas.", example: "Ex.: R$ 30.000", money: true },
  { key: "customers", title: "Quantos clientes compraram nos últimos 12 meses?", help: "Pessoas diferentes, não o número de pedidos.", example: "Ex.: 300", money: false },
  { key: "bouquetFlowerCost", title: "Quanto você gasta em flores num buquê comum?", help: "Só as flores e folhagens, sem embalagem nem entrega.", example: "Ex.: R$ 25", money: true },
  { key: "shipping", title: "Quanto custa uma entrega, em média?", help: "O que você paga ao motoboy ou gasta de combustível por entrega.", example: "Ex.: R$ 12", money: true },
  { key: "capacity", title: "Quantas entregas a mais por mês a loja consegue fazer?", help: "Além das que já faz hoje, sem contratar ninguém.", example: "Ex.: 120", money: false },
] as const satisfies readonly { key: keyof ClubInputs; title: string; help: string; example: string; money: boolean }[];

export type QuestionKey = (typeof QUESTIONS)[number]["key"];
