/** Estado salvo do Clube de Flores (o que vai para o banco) e como transformá-lo nas entradas das contas. */
import { DEFAULTS, QUESTIONS, SCENARIOS, type ClubInputs, type PlanInput, type QuestionKey, type Scenario } from "./config.ts";
import { plansFromAnswer } from "./calc.ts";

export type View = "intro" | "wizard" | "result" | "plans";
export type ClubState = {
  view: View;
  step: number;                                   // pergunta atual (0 a 4)
  answers: Partial<Record<QuestionKey, number>>;
  unknown: QuestionKey[];                         // respondidas com "Não sei"
  confirmed: QuestionKey[];                       // valores encontrados no sistema e confirmados
  advanced: Partial<ClubInputs>;
  scenario: Scenario["id"];
  plans: PlanInput[] | null;                      // edição dos planos (null = segue a pergunta 3)
  plansSavedAt: string | null;                    // "Criar meus planos" (rascunho)
  tutorialSeen: boolean;
};

export const EMPTY: ClubState = {
  view: "intro", step: 0, answers: {}, unknown: [], confirmed: [], advanced: {}, scenario: "provavel",
  plans: null, plansSavedAt: null, tutorialSeen: false,
};

const KEYS = QUESTIONS.map((q) => q.key) as QuestionKey[];
const ADV = Object.keys(DEFAULTS) as (keyof ClubInputs)[];
const fin = (v: unknown, max = 1e7) => (typeof v === "number" && Number.isFinite(v) && v >= 0 && v <= max ? v : undefined);
const str = (v: unknown, max: number) => (typeof v === "string" ? v.replace(/[\u0000-\u001f<>]/g, "").trim().slice(0, max) : "");

/** Saneia qualquer coisa vinda do navegador ou do banco. */
export function normalize(raw: unknown): ClubState {
  const r = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const ans = (r.answers ?? {}) as Record<string, unknown>;
  const adv = (r.advanced ?? {}) as Record<string, unknown>;
  const list = (v: unknown) => (Array.isArray(v) ? (v.filter((k) => KEYS.includes(k as QuestionKey)) as QuestionKey[]) : []);
  const answers: ClubState["answers"] = {};
  for (const k of KEYS) { const n = fin(ans[k]); if (n != null) answers[k] = n; }
  const advanced: ClubState["advanced"] = {};
  for (const k of ADV) { const n = fin(adv[k]); if (n != null) advanced[k] = n; }
  const plans = Array.isArray(r.plans)
    ? (r.plans as Record<string, unknown>[]).slice(0, 6).map((p, i) => ({
        id: str(p.id, 30) || `p${i}`,
        name: str(p.name, 40) || `Plano ${i + 1}`,
        deliveries: Math.min(31, Math.max(0, Math.round(fin(p.deliveries, 31) ?? 1))),
        flowerCost: fin(p.flowerCost, 100000) ?? 0,
        share: fin(p.share, 1) ?? 0,
        price: fin(p.price, 100000) ?? null,
      }))
    : null;
  const view = (["intro", "wizard", "result", "plans"] as const).includes(r.view as View) ? (r.view as View) : "intro";
  return {
    view,
    step: Math.min(KEYS.length - 1, Math.max(0, Math.round(fin(r.step, 1000) ?? 0))),
    answers, unknown: list(r.unknown), confirmed: list(r.confirmed), advanced,
    scenario: SCENARIOS.some((s) => s.id === r.scenario) ? (r.scenario as Scenario["id"]) : "provavel",
    plans,
    plansSavedAt: typeof r.plansSavedAt === "string" ? r.plansSavedAt.slice(0, 40) : null,
    tutorialSeen: r.tutorialSeen === true,
  };
}

/** Entradas das contas: padrão ← ajustes avançados ← respostas. "Não sei" usa o padrão. */
export function inputsOf(s: ClubState): ClubInputs {
  const i: ClubInputs = { ...DEFAULTS, ...s.advanced };
  for (const k of KEYS) if (!s.unknown.includes(k) && s.answers[k] != null) i[k] = s.answers[k]!;
  return i;
}

export function plansOf(s: ClubState, i: ClubInputs): PlanInput[] {
  return s.plans ?? plansFromAnswer(i.bouquetFlowerCost);
}
