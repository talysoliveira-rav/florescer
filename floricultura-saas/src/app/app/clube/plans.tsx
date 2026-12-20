"use client";
import { useState } from "react";
import { AlertTriangle, ArrowLeft, CheckCircle2, Minus, Plus, RotateCcw } from "lucide-react";
import { evaluatePlans } from "@/lib/clube/calc";
import { inputsOf, plansOf, type ClubState } from "@/lib/clube/state";
import type { PlanInput } from "@/lib/clube/config";
import { Button } from "@/components/ui";
import { money0, money2, pct } from "./num";
import { SaveBadge } from "./club-app";
import { NumField } from "./result";

type Update = (p: Partial<ClubState> | ((s: ClubState) => Partial<ClubState>)) => void;

/** Ajuste dos planos: recalcula na hora e salva como rascunho. */
export function PlansEditor({ state, update, status }: { state: ClubState; update: Update; status: "idle" | "saving" | "saved" | "error" }) {
  const inputs = inputsOf(state);
  const base = plansOf(state, inputs);
  const plans = evaluatePlans(base, inputs);
  const [resets, setResets] = useState<Record<string, number>>({});

  const edit = (id: string, patch: Partial<PlanInput>) =>
    update((s) => ({ plans: plansOf(s, inputsOf(s)).map((p) => (p.id === id ? { ...p, ...patch } : p)), plansSavedAt: s.plansSavedAt ? null : s.plansSavedAt }));
  const resetPrice = (id: string) => {
    edit(id, { price: null });
    setResets((r) => ({ ...r, [id]: (r[id] ?? 0) + 1 }));
  };
  const saved = state.plansSavedAt ? new Date(state.plansSavedAt) : null;

  return (
    <div className="mx-auto max-w-3xl pb-28 sm:pb-8">
      <div className="mb-4 flex items-center gap-2">
        <button type="button" onClick={() => update({ view: "result" })} className="-ml-2 grid h-11 w-11 place-items-center rounded-full text-stone-600 hover:bg-white/70 dark:hover:bg-white/10" aria-label="Voltar ao resultado">
          <ArrowLeft className="h-5 w-5" aria-hidden />
        </button>
        <div className="flex-1">
          <h1 id="clube-title" tabIndex={-1} className="text-xl font-semibold tracking-tight text-stone-900 outline-none">Seus planos</h1>
          <p className="text-sm text-stone-600">Mude o que quiser. A conta se refaz na hora.</p>
        </div>
        <SaveBadge status={status} />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        {plans.map((p) => {
          const loss = p.profit < 0;
          const low = !loss && p.price > 0 && p.profitShare < inputs.margin - 1e-9;
          const custom = base.find((b) => b.id === p.id)?.price != null;
          const rk = resets[p.id] ?? 0;
          return (
            <section key={p.id} className="surface rounded-2xl border p-4" aria-labelledby={`n-${p.id}`}>
              <label htmlFor={`name-${p.id}`} className="text-sm font-medium text-stone-700" id={`n-${p.id}`}>Nome do plano</label>
              <input id={`name-${p.id}`} value={p.name} maxLength={40}
                onChange={(e) => edit(p.id, { name: e.target.value })}
                className="mt-1 h-12 w-full rounded-xl border border-stone-200 bg-white/90 px-3 text-base font-semibold shadow-sm outline-none focus:border-brand-300 focus:ring-4 focus:ring-brand-100 dark:bg-white/5" />
              {!p.name.trim() && <p role="alert" className="mt-1 text-xs text-red-700">Dê um nome ao plano, por exemplo &quot;Casa&quot;.</p>}

              <p className="mt-4 text-sm font-medium text-stone-700" id={`d-${p.id}`}>Entregas por mês</p>
              <div className="mt-1 flex items-center gap-3" role="group" aria-labelledby={`d-${p.id}`}>
                <button type="button" aria-label="Uma entrega a menos" disabled={p.deliveries <= 1}
                  onClick={() => edit(p.id, { deliveries: Math.max(1, p.deliveries - 1) })}
                  className="grid h-12 w-12 place-items-center rounded-xl border border-stone-200 bg-white/90 disabled:opacity-40 dark:bg-white/5"><Minus className="h-4 w-4" aria-hidden /></button>
                <output className="min-w-8 text-center text-xl font-semibold tabular-nums" aria-live="polite">{p.deliveries}</output>
                <button type="button" aria-label="Uma entrega a mais" disabled={p.deliveries >= 31}
                  onClick={() => edit(p.id, { deliveries: Math.min(31, p.deliveries + 1) })}
                  className="grid h-12 w-12 place-items-center rounded-xl border border-stone-200 bg-white/90 disabled:opacity-40 dark:bg-white/5"><Plus className="h-4 w-4" aria-hidden /></button>
              </div>

              <div className="mt-4">
                <NumField id={`fl-${p.id}`} def={{ key: "flowerCost", label: "Flores por entrega", help: "Quanto você gasta em flores em cada entrega.", kind: "money" }}
                  value={p.flowerCost} onChange={(v) => edit(p.id, { flowerCost: v })} />
              </div>

              <div className="mt-4">
                <NumField key={rk} id={`pr-${p.id}`} def={{ key: "price", label: "Preço por mês", help: p.suggested ? `Sugerido: ${money0(p.suggested)}.` : "Não há preço sugerido com a sobra desejada atual.", kind: "money" }}
                  value={p.price} onChange={(v) => edit(p.id, { price: v > 0 ? v : null })} />
                {custom && p.suggested != null && (
                  <button type="button" onClick={() => resetPrice(p.id)} className="mt-1 inline-flex min-h-11 items-center gap-1 text-sm font-medium text-brand-700 hover:underline">
                    <RotateCcw className="h-4 w-4" aria-hidden /> Voltar ao preço sugerido ({money0(p.suggested)})
                  </button>
                )}
              </div>

              <dl className="mt-4 space-y-1 border-t border-stone-200/70 pt-3 text-sm dark:border-white/10">
                <div className="flex justify-between"><dt className="text-stone-600">Custo para a loja</dt><dd className="tabular-nums">{money2(p.cost)}</dd></div>
                <div className="flex justify-between font-semibold"><dt>Quanto sobra</dt><dd className={`tabular-nums ${loss ? "text-red-700" : "text-emerald-700"}`}>{money2(p.profit)}</dd></div>
              </dl>
              {loss && (
                <p role="alert" className="mt-2 flex gap-1.5 rounded-lg bg-red-50 p-2 text-sm text-red-800 dark:bg-red-500/10 dark:text-red-200">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden /> Prejuízo de {money2(-p.profit)} por assinante. Suba o preço ou diminua as flores.
                </p>
              )}
              {low && (
                <p className="mt-2 flex gap-1.5 rounded-lg bg-amber-50 p-2 text-sm text-amber-900 dark:bg-amber-500/10 dark:text-amber-100">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden /> Sobra só {pct(p.profitShare)} do preço; você queria {pct(inputs.margin)}.
                </p>
              )}
            </section>
          );
        })}
      </div>

      {saved && (
        <p role="status" className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-900 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-100">
          <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden />
          Planos salvos como rascunho em {saved.toLocaleDateString("pt-BR")} às {saved.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}.
        </p>
      )}

      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-stone-200/70 bg-[var(--background)]/95 p-3 backdrop-blur sm:static sm:mt-6 sm:border-0 sm:bg-transparent sm:p-0">
        <div className="mx-auto flex max-w-3xl flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button variant="secondary" className="h-12 text-base sm:px-5" onClick={() => update({ view: "result" })}>Ver resultado</Button>
          <Button className="h-12 text-base sm:px-6" disabled={plans.some((p) => !p.name.trim())}
            onClick={() => update((s) => ({ plans: plansOf(s, inputsOf(s)), plansSavedAt: new Date().toISOString() }))}>
            Criar meus planos
          </Button>
        </div>
      </div>
    </div>
  );
}
