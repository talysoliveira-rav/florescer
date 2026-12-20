"use client";
import { useMemo, useState } from "react";
import { AlertTriangle, ChevronDown, Info, RotateCcw } from "lucide-react";
import { MONTHS, QUESTIONS, SCENARIOS, type ClubInputs, type QuestionKey } from "@/lib/clube/config";
import { alerts, evaluatePlans, project } from "@/lib/clube/calc";
import { inputsOf, plansOf, type ClubState } from "@/lib/clube/state";
import { Button } from "@/components/ui";
import { ScenarioLines } from "@/components/charts";
import { money0, parseTyped, toTyped, typeMask } from "./num";
import { SaveBadge } from "./club-app";
import { PlansEditor } from "./plans";
import { Tour } from "./tour";

type Update = (p: Partial<ClubState> | ((s: ClubState) => Partial<ClubState>)) => void;

export function Result({ state, update, status }: { state: ClubState; update: Update; status: "idle" | "saving" | "saved" | "error" }) {
  const [advOpen, setAdvOpen] = useState(false);
  const inputs = inputsOf(state);
  const plans = useMemo(() => evaluatePlans(plansOf(state, inputs), inputs), [state, inputs]);
  const runs = useMemo(() => SCENARIOS.map((s) => ({ s, series: project(plans, s, inputs) })), [plans, inputs]);
  const current = runs.find((r) => r.s.id === state.scenario) ?? runs[1];
  const m12 = current.series[MONTHS - 1];
  const warn = alerts(plans, current.series, current.s, inputs);
  const estimated = QUESTIONS.filter((q) => state.unknown.includes(q.key) || state.answers[q.key] == null);
  const chart = Array.from({ length: MONTHS }, (_, i) => ({
    label: `Mês ${i + 1}`,
    ...Object.fromEntries(runs.map((r) => [r.s.id, Math.round(r.series[i].extraRevenue)])),
  }));

  if (state.view === "plans") return <PlansEditor state={state} update={update} status={status} />;

  const openAdjust = () => {
    setAdvOpen(true);
    requestAnimationFrame(() => document.getElementById("ajustes")?.scrollIntoView({ behavior: "smooth", block: "start" }));
  };

  return (
    <div className="mx-auto max-w-3xl pb-28 sm:pb-8">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-medium text-brand-700">Clube de Flores</p>
        <div className="flex items-center gap-3">
          <SaveBadge status={status} />
          <button type="button" onClick={() => update({ tutorialSeen: false })} className="min-h-11 rounded-lg px-2 text-sm text-stone-600 underline-offset-2 hover:underline">
            Ver tutorial
          </button>
        </div>
      </div>

      {/* Destaque */}
      <section data-tour="hero" className="surface rounded-2xl border p-5">
        <h1 id="clube-title" tabIndex={-1} className="text-xl font-semibold leading-snug tracking-tight text-stone-900 outline-none sm:text-2xl">
          Sua loja pode faturar <span className="whitespace-nowrap text-brand-700">+{money0(Math.max(0, m12.extraRevenue))}</span> por mês em 12 meses
        </h1>
        <p className="mt-2 text-sm text-stone-600">
          Com cerca de <b>{Math.round(m12.subscribers)} assinantes</b>, sobram{" "}
          <b className={m12.extraProfit < 0 ? "text-red-700" : "text-emerald-700"}>{money0(m12.extraProfit)}</b> por mês depois de pagar flores, entregas, taxas e o sistema.
        </p>
        <p className="mt-3 flex items-start gap-1.5 text-xs text-stone-500">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />
          É uma estimativa, não uma garantia. O resultado real depende de quantas pessoas assinarem.
        </p>
        {estimated.length > 0 && (
          <p className="mt-2 text-xs text-amber-800 dark:text-amber-300">
            Valores estimados (você respondeu &quot;Não sei&quot;): {estimated.map((q) => SHORT[q.key]).join(", ")}.
          </p>
        )}
      </section>

      {/* Cenários e gráfico */}
      <section data-tour="scenarios" className="surface mt-4 rounded-2xl border p-4">
        <h2 className="text-sm font-semibold text-stone-800">Faturamento extra mês a mês</h2>
        <div role="radiogroup" aria-label="Cenário" className="mt-3 grid grid-cols-3 gap-1 rounded-xl bg-stone-100 p-1 dark:bg-white/5">
          {runs.map(({ s }) => {
            const on = s.id === current.s.id;
            return (
              <button key={s.id} type="button" role="radio" aria-checked={on} onClick={() => update({ scenario: s.id })}
                className={`min-h-11 rounded-lg px-1 text-sm font-medium transition ${on ? "bg-white text-brand-700 shadow-sm dark:bg-white/15 dark:text-white" : "text-stone-600"}`}>
                {s.label}
              </button>
            );
          })}
        </div>
        <p className="mt-2 text-xs text-stone-500">
          {current.s.newPerMonth} novos assinantes por mês e {Math.round(current.s.churn * 100)}% dos clientes cancelando a cada mês.
        </p>
        <div className="mt-3">
          <ScenarioLines data={chart} series={runs.map((r) => ({ key: r.s.id, name: r.s.label }))} selected={current.s.id}
            label={`Faturamento extra em 12 meses no cenário ${current.s.label}: de ${money0(current.series[0].extraRevenue)} no 1º mês a ${money0(m12.extraRevenue)} no 12º mês.`} />
        </div>
        <ul className="mt-3 grid grid-cols-3 gap-2 text-center text-xs">
          {runs.map((r) => (
            <li key={r.s.id} className={`rounded-lg p-2 ${r.s.id === current.s.id ? "bg-brand-50 text-brand-800 dark:bg-brand-500/15 dark:text-brand-100" : "text-stone-600"}`}>
              <span className="block">{r.s.label}</span>
              <b className="text-sm tabular-nums">+{money0(Math.max(0, r.series[MONTHS - 1].extraRevenue))}</b>
            </li>
          ))}
        </ul>
      </section>

      {/* Planos */}
      <section data-tour="plans" className="mt-4">
        <h2 className="mb-2 text-sm font-semibold text-stone-800">Preço sugerido dos planos</h2>
        <div className="grid gap-3 sm:grid-cols-3">
          {plans.map((p) => (
            <article key={p.id} className="surface rounded-2xl border p-4">
              <h3 className="font-semibold text-stone-900">{p.name}</h3>
              <p className="text-xs text-stone-500">{p.deliveries} {p.deliveries === 1 ? "entrega" : "entregas"} por mês</p>
              <p className="mt-2 text-2xl font-semibold tabular-nums text-stone-900">{p.price > 0 ? money0(p.price) : "—"}<span className="text-sm font-normal text-stone-500">/mês</span></p>
              <p className={`text-sm ${p.profit < 0 ? "text-red-700" : "text-emerald-700"}`}>
                {p.price > 0 ? <>Sobra {money0(p.profit)} por assinante</> : "Não dá para calcular: reduza a sobra desejada nos ajustes."}
              </p>
            </article>
          ))}
        </div>
      </section>

      {warn.length > 0 && (
        <section className="mt-4 space-y-2" aria-label="Avisos">
          {warn.map((a) => (
            <p key={a.id} className="flex gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-100">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden /> {a.text}
            </p>
          ))}
        </section>
      )}

      {/* Ações */}
      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-stone-200/70 bg-[var(--background)]/95 p-3 backdrop-blur sm:static sm:mt-6 sm:border-0 sm:bg-transparent sm:p-0">
        <div className="mx-auto flex max-w-3xl flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button variant="secondary" className="h-12 text-base sm:px-5" onClick={openAdjust}>Ajustar números</Button>
          <Button data-tour="create" className="h-12 text-base sm:px-6" onClick={() => update({ view: "plans" })}>Criar meus planos</Button>
        </div>
      </div>

      <Advanced open={advOpen} setOpen={setAdvOpen} state={state} inputs={inputs} update={update} />

      {!state.tutorialSeen && <Tour onDone={() => update({ tutorialSeen: true })} />}
    </div>
  );
}

const SHORT: Record<QuestionKey, string> = {
  revenue: "faturamento", customers: "clientes", bouquetFlowerCost: "custo das flores", shipping: "custo da entrega", capacity: "entregas a mais",
};

type FieldDef = { key: keyof ClubInputs; label: string; help: string; kind: "money" | "int" | "pct" };
const FIELDS: FieldDef[] = [
  { key: "revenue", label: "Faturamento por mês", help: "Tudo o que entra num mês comum.", kind: "money" },
  { key: "customers", label: "Clientes nos últimos 12 meses", help: "Pessoas diferentes que compraram.", kind: "int" },
  { key: "bouquetFlowerCost", label: "Flores de um buquê comum", help: "Vale para Casa e Quinzenal; Empresas usa 2,8 vezes.", kind: "money" },
  { key: "shipping", label: "Custo de uma entrega", help: "Motoboy ou combustível.", kind: "money" },
  { key: "capacity", label: "Entregas a mais por mês", help: "Quantas a loja aguenta além das de hoje.", kind: "int" },
  { key: "loss", label: "Flores perdidas", help: "Parte das flores que murcha ou quebra. Ex.: 10%.", kind: "pct" },
  { key: "packaging", label: "Embalagem por entrega", help: "Papel, laço, sacola.", kind: "money" },
  { key: "assembly", label: "Montagem por entrega", help: "Tempo de quem monta, em reais.", kind: "money" },
  { key: "fee", label: "Taxa da maquininha", help: "O que o cartão ou Pix cobra. Ex.: 4%.", kind: "pct" },
  { key: "tax", label: "Imposto", help: "Ex.: 6% no Simples.", kind: "pct" },
  { key: "margin", label: "Sobra que você quer", help: "Quanto do preço deve ficar para a loja. Ex.: 40%.", kind: "pct" },
  { key: "existing", label: "Vendas que já aconteceriam", help: "Clientes que comprariam de qualquer jeito. Ex.: 30%.", kind: "pct" },
  { key: "subscription", label: "Mensalidade do sistema", help: "O que você paga pela Florescer.", kind: "money" },
  { key: "conversion", label: "Ofertas que viram assinatura", help: "De cada 10 pessoas que recebem a oferta, quantas assinam. Ex.: 10%.", kind: "pct" },
];
const QKEYS = QUESTIONS.map((q) => q.key) as string[];

function Advanced({ open, setOpen, state, inputs, update }: { open: boolean; setOpen: (v: boolean) => void; state: ClubState; inputs: ClubInputs; update: Update }) {
  const set = (k: keyof ClubInputs, v: number) =>
    update((s) =>
      QKEYS.includes(k)
        ? { answers: { ...s.answers, [k]: v }, unknown: s.unknown.filter((x) => x !== k) }
        : { advanced: { ...s.advanced, [k]: v } },
    );
  return (
    <section id="ajustes" className="surface mt-6 scroll-mt-20 rounded-2xl border">
      <h2>
        <button type="button" aria-expanded={open} aria-controls="ajustes-corpo" onClick={() => setOpen(!open)}
          className="flex min-h-12 w-full items-center justify-between gap-2 px-4 py-3 text-left text-sm font-semibold text-stone-800">
          Ajustes avançados
          <ChevronDown className={`h-4 w-4 transition ${open ? "rotate-180" : ""}`} aria-hidden />
        </button>
      </h2>
      {open && (
        <div id="ajustes-corpo" className="border-t border-stone-200/60 p-4">
          <p className="mb-4 text-sm text-stone-600">Mude qualquer número e o resultado se atualiza na hora. Tudo fica salvo.</p>
          <div className="grid gap-4 sm:grid-cols-2">
            {FIELDS.map((f) => <NumField key={f.key} def={f} value={inputs[f.key]} onChange={(v) => set(f.key, v)} />)}
          </div>
          <div className="mt-5 flex flex-wrap gap-2">
            <Button variant="secondary" className="h-11" onClick={() => update({ view: "wizard", step: 0 })}>Refazer as 5 perguntas</Button>
            <Button variant="ghost" className="h-11" onClick={() => update({ advanced: {} })}>
              <RotateCcw className="h-4 w-4" aria-hidden /> Voltar aos valores padrão
            </Button>
          </div>
          {Object.keys(state.advanced).length > 0 && <p className="mt-2 text-xs text-stone-500">Você mudou {Object.keys(state.advanced).length} valor(es) padrão.</p>}
        </div>
      )}
    </section>
  );
}

export function NumField({ def, value, onChange, id }: { def: Omit<FieldDef, "key"> & { key: string }; value: number; onChange: (v: number) => void; id?: string }) {
  const decimals = def.kind === "money" || def.kind === "pct";
  const shown = def.kind === "pct" ? value * 100 : value;
  const [text, setText] = useState(toTyped(shown, decimals));
  const [err, setErr] = useState<string | null>(null);
  const fid = id ?? `f-${def.key}`;
  return (
    <div>
      <label htmlFor={fid} className="text-sm font-medium text-stone-700">{def.label}</label>
      <div className="relative mt-1">
        {def.kind === "money" && <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-stone-500" aria-hidden>R$</span>}
        <input id={fid} inputMode={decimals ? "decimal" : "numeric"} autoComplete="off" value={text}
          aria-describedby={`${fid}-h${err ? ` ${fid}-e` : ""}`} aria-invalid={!!err}
          onChange={(e) => {
            const t = typeMask(e.target.value, decimals);
            setText(t);
            const n = parseTyped(t);
            if (n == null) { setErr("Digite um número."); return; }
            if (def.kind === "pct" && n >= 100) { setErr("Use um valor menor que 100%."); return; }
            setErr(null);
            onChange(def.kind === "pct" ? n / 100 : n);
          }}
          className={`h-12 w-full rounded-xl border bg-white/90 text-base tabular-nums shadow-sm outline-none focus:border-brand-300 focus:ring-4 focus:ring-brand-100 dark:bg-white/5 ${def.kind === "money" ? "pl-10" : "pl-3"} ${def.kind === "pct" ? "pr-8" : "pr-3"} ${err ? "border-red-300" : "border-stone-200"}`} />
        {def.kind === "pct" && <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-stone-500" aria-hidden>%</span>}
      </div>
      <p id={`${fid}-h`} className="mt-1 text-xs text-stone-500">{def.help}</p>
      {err && <p id={`${fid}-e`} role="alert" className="text-xs text-red-700">{err}</p>}
    </div>
  );
}
