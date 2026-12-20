"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, Check, Flower2, Sparkles } from "lucide-react";
import { QUESTIONS, type QuestionKey } from "@/lib/clube/config";
import type { ClubState } from "@/lib/clube/state";
import { Button } from "@/components/ui";
import { saveClub } from "./actions";
import { parseTyped, toTyped, typeMask } from "./num";
import { Result } from "./result";

export type Found = Partial<Record<QuestionKey, { value: number; source: string }>>;
type SaveStatus = "idle" | "saving" | "saved" | "error";

/** Guarda a simulação no banco a cada mudança (com pequeno atraso para não gravar a cada tecla). */
function useAutosave(state: ClubState) {
  const [status, setStatus] = useState<SaveStatus>("idle");
  const first = useRef(true);
  const latest = useRef(state);
  latest.current = state;
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    setStatus("saving");
    const t = setTimeout(async () => {
      const r = await saveClub(latest.current).catch(() => ({ ok: false }));
      setStatus(r.ok ? "saved" : "error");
    }, 700);
    return () => clearTimeout(t);
  }, [state]);
  // ao fechar a aba com alteração pendente, tenta salvar
  useEffect(() => {
    const flush = () => { if (document.visibilityState === "hidden") void saveClub(latest.current); };
    document.addEventListener("visibilitychange", flush);
    return () => document.removeEventListener("visibilitychange", flush);
  }, []);
  return status;
}

export function SaveBadge({ status }: { status: SaveStatus }) {
  const text = { idle: "", saving: "Salvando…", saved: "Salvo", error: "Não foi possível salvar. Confira a internet." }[status];
  return (
    <p role="status" aria-live="polite" className={`min-h-5 text-xs ${status === "error" ? "text-red-600" : "text-stone-500"}`}>
      {status === "saved" && <Check className="mr-1 inline h-3.5 w-3.5" aria-hidden />}{text}
    </p>
  );
}

export function ClubApp({ initial, found, storeName }: { initial: ClubState; found: Found; storeName: string }) {
  const [state, setState] = useState<ClubState>(initial);
  const status = useAutosave(state);
  const update = useCallback((patch: Partial<ClubState> | ((s: ClubState) => Partial<ClubState>)) => {
    setState((s) => ({ ...s, ...(typeof patch === "function" ? patch(s) : patch) }));
  }, []);

  // ao trocar de tela, leva o foco para o título (leitor de tela e teclado)
  useEffect(() => {
    window.scrollTo({ top: 0 });
    document.getElementById("clube-title")?.focus({ preventScroll: true });
  }, [state.view, state.step]);

  if (state.view === "intro") return <Intro storeName={storeName} onStart={() => update({ view: "wizard" })} />;
  if (state.view === "wizard") return <Wizard state={state} found={found} update={update} status={status} />;
  return <Result state={state} update={update} status={status} />;
}

function Intro({ storeName, onStart }: { storeName: string; onStart: () => void }) {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center py-8 text-center">
      <span className="grid h-16 w-16 place-items-center rounded-2xl bg-brand-50 text-brand-600 dark:bg-brand-500/15" aria-hidden>
        <Flower2 className="h-8 w-8" />
      </span>
      <h1 id="clube-title" tabIndex={-1} className="mt-5 text-2xl font-semibold tracking-tight text-stone-900 outline-none">
        Clube de Flores
      </h1>
      <p className="mt-2 text-base text-stone-600">
        Descubra quanto a {storeName} pode ganhar a mais por mês vendendo flores por assinatura.
      </p>
      <Button onClick={onStart} className="mt-7 h-12 w-full max-w-xs text-base">Começar</Button>
      <p className="mt-3 flex items-center gap-1.5 text-sm text-stone-500">
        <Sparkles className="h-4 w-4" aria-hidden /> 5 perguntas, cerca de 2 minutos
      </p>
    </div>
  );
}

function Wizard({ state, found, update, status }: {
  state: ClubState; found: Found; update: (p: Partial<ClubState> | ((s: ClubState) => Partial<ClubState>)) => void; status: SaveStatus;
}) {
  const q = QUESTIONS[state.step];
  const hit = found[q.key];
  const saved = state.unknown.includes(q.key) ? null : state.answers[q.key];
  const start = saved ?? hit?.value ?? null;
  const [text, setText] = useState(toTyped(start, q.money));
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // trocou de pergunta: carrega o valor dela
  useEffect(() => {
    setText(toTyped(start, q.money));
    setError(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.step]);

  const last = state.step === QUESTIONS.length - 1;
  const advance = (patch: (s: ClubState) => Partial<ClubState>) =>
    update((s) => ({ ...patch(s), ...(last ? { view: "result" as const } : { step: s.step + 1 }) }));

  const next = () => {
    const v = parseTyped(text);
    if (v == null || v <= 0) {
      setError(`Digite um número maior que zero (${q.example.toLowerCase()}) ou toque em "Não sei".`);
      inputRef.current?.focus();
      return;
    }
    advance((s) => ({
      answers: { ...s.answers, [q.key]: v },
      unknown: s.unknown.filter((k) => k !== q.key),
      confirmed: hit && v === hit.value ? [...new Set([...s.confirmed, q.key])] : s.confirmed.filter((k) => k !== q.key),
    }));
  };
  const dontKnow = () =>
    advance((s) => ({ unknown: [...new Set([...s.unknown, q.key])], confirmed: s.confirmed.filter((k) => k !== q.key) }));
  const back = () => update((s) => (s.step === 0 ? { view: "intro" } : { step: s.step - 1 }));

  const progress = ((state.step + 1) / QUESTIONS.length) * 100;
  const errId = `err-${q.key}`;
  const helpId = `help-${q.key}`;

  return (
    <div className="mx-auto max-w-md py-2">
      <div className="mb-6 flex items-center gap-3">
        <button type="button" onClick={back} className="-ml-2 grid h-11 w-11 shrink-0 place-items-center rounded-full text-stone-600 hover:bg-white/70 dark:hover:bg-white/10" aria-label="Voltar">
          <ArrowLeft className="h-5 w-5" aria-hidden />
        </button>
        <div className="flex-1">
          <div className="h-2 overflow-hidden rounded-full bg-stone-200 dark:bg-white/10" role="progressbar" aria-valuemin={1} aria-valuemax={QUESTIONS.length} aria-valuenow={state.step + 1} aria-label={`Pergunta ${state.step + 1} de ${QUESTIONS.length}`}>
            <div className="h-full rounded-full bg-brand-600 transition-[width] duration-300" style={{ width: `${progress}%` }} />
          </div>
          <p className="mt-1 text-xs text-stone-500">Pergunta {state.step + 1} de {QUESTIONS.length}</p>
        </div>
      </div>

      <form onSubmit={(e) => { e.preventDefault(); next(); }} noValidate>
        <label htmlFor={`q-${q.key}`} className="block">
          <h1 id="clube-title" tabIndex={-1} className="text-2xl font-semibold leading-tight tracking-tight text-stone-900 outline-none">{q.title}</h1>
        </label>
        <p id={helpId} className="mt-2 text-sm text-stone-600">{q.help}</p>

        {hit && saved == null && !state.unknown.includes(q.key) && (
          <p className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-200">
            {hit.source} Está certo? Se não, é só corrigir.
          </p>
        )}

        <div className="relative mt-5">
          {q.money && <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-xl text-stone-500" aria-hidden>R$</span>}
          <input
            ref={inputRef}
            id={`q-${q.key}`}
            autoFocus
            inputMode={q.money ? "decimal" : "numeric"}
            enterKeyHint={last ? "done" : "next"}
            autoComplete="off"
            value={text}
            onChange={(e) => { setText(typeMask(e.target.value, q.money)); setError(null); }}
            placeholder={q.example.replace("Ex.: ", "").replace("R$ ", "")}
            aria-describedby={`${helpId}${error ? ` ${errId}` : ""}`}
            aria-invalid={!!error}
            className={`h-14 w-full rounded-xl border bg-white/90 text-2xl font-semibold tabular-nums text-stone-900 shadow-sm outline-none transition placeholder:font-normal placeholder:text-stone-300 focus:border-brand-300 focus:ring-4 focus:ring-brand-100 dark:bg-white/5 ${q.money ? "pl-14 pr-4" : "px-4"} ${error ? "border-red-300 ring-4 ring-red-100" : "border-stone-200"}`}
          />
        </div>
        <p className="mt-1 text-xs text-stone-500">{q.example}</p>
        {error && <p id={errId} role="alert" className="mt-2 text-sm text-red-700">{error}</p>}

        <Button type="submit" className="mt-6 h-12 w-full text-base">{last ? "Ver resultado" : "Continuar"}</Button>
        <Button type="button" variant="ghost" onClick={dontKnow} className="mt-2 h-12 w-full text-base">Não sei</Button>
      </form>
      <div className="mt-4 text-center"><SaveBadge status={status} /></div>
    </div>
  );
}
