"use client";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Button } from "@/components/ui";

const STEPS = [
  { target: "hero", title: "Seu resultado", text: "Aqui está quanto a loja pode faturar a mais por mês daqui a 12 meses, e quanto sobra no bolso." },
  { target: "scenarios", title: "Três cenários", text: "Troque entre Conservador, Provável e Otimista para ver o resultado com mais ou menos assinantes." },
  { target: "plans", title: "Preço dos planos", text: "Cada plano já vem com um preço sugerido e quanto sobra por assinante." },
  { target: "create", title: "Crie seus planos", text: "Quando estiver pronto, toque aqui para ajustar nomes e preços e salvar seus planos." },
] as const;

type Box = { top: number; left: number; width: number; height: number };
const GAP = 12;

/**
 * Dicas guiadas: destaca o item, rola até ele e põe o balão acima ou abaixo, sem cobri-lo.
 * Esc ou "Pular" fecham. Não usa biblioteca.
 */
export function Tour({ onDone }: { onDone: () => void }) {
  const [i, setI] = useState(0);
  const [box, setBox] = useState<Box | null>(null);
  const [card, setCard] = useState<{ top: number; left: number; width: number } | null>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const step = STEPS[i];

  const measure = useCallback(() => {
    const el = document.querySelector<HTMLElement>(`[data-tour="${step.target}"]`);
    if (!el) return;
    const r = el.getBoundingClientRect();
    const pad = 6;
    const b = { top: r.top - pad, left: r.left - pad, width: r.width + pad * 2, height: r.height + pad * 2 };
    setBox(b);
    const vw = window.innerWidth, vh = window.innerHeight;
    const width = Math.min(340, vw - 32);
    const ch = cardRef.current?.offsetHeight ?? 170;
    const below = b.top + b.height + GAP;
    const above = b.top - GAP - ch;
    const top = below + ch <= vh - 8 ? below : above >= 8 ? above : Math.max(8, vh - ch - 8);
    const left = Math.min(Math.max(16, b.left + b.width / 2 - width / 2), vw - width - 16);
    setCard({ top, left, width });
  }, [step.target]);

  // rola o item para a área visível e mede
  useLayoutEffect(() => {
    const el = document.querySelector<HTMLElement>(`[data-tour="${step.target}"]`);
    if (!el) { if (i < STEPS.length - 1) setI(i + 1); else onDone(); return; }
    const fixed = getComputedStyle(el.closest(".fixed") ?? el).position === "fixed";
    if (!fixed) {
      const r = el.getBoundingClientRect();
      // deixa espaço para o balão: item no terço de cima quando é alto, centrado quando é baixo
      const y = window.scrollY + r.top - (r.height > window.innerHeight * 0.5 ? 16 : Math.max(16, window.innerHeight / 2 - r.height - 40));
      window.scrollTo({ top: Math.max(0, y), behavior: "instant" as ScrollBehavior });
    }
    measure();
    requestAnimationFrame(measure);
  }, [i, step.target, measure, onDone]);

  useEffect(() => {
    window.addEventListener("resize", measure);
    window.addEventListener("scroll", measure, { passive: true });
    return () => { window.removeEventListener("resize", measure); window.removeEventListener("scroll", measure); };
  }, [measure]);

  useEffect(() => { cardRef.current?.focus(); }, [i]);
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") onDone(); };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [onDone]);

  const last = i === STEPS.length - 1;
  return (
    <div className="fixed inset-0 z-50" aria-live="polite">
      {/* escurece tudo, menos o item explicado */}
      <div className="absolute inset-0" onClick={onDone} aria-hidden />
      {box && (
        <div aria-hidden className="pointer-events-none fixed rounded-2xl ring-2 ring-brand-500 transition-all duration-200"
          style={{ top: box.top, left: box.left, width: box.width, height: box.height, boxShadow: "0 0 0 9999px rgb(28 25 23 / 0.55)" }} />
      )}
      <div ref={cardRef} role="dialog" aria-labelledby="tour-t" aria-describedby="tour-d" tabIndex={-1}
        className="fixed rounded-2xl border border-stone-200 bg-white p-4 shadow-xl outline-none dark:border-white/10 dark:bg-stone-900"
        style={card ? { top: card.top, left: card.left, width: card.width } : { visibility: "hidden" }}>
        <p className="text-xs font-medium text-brand-700 dark:text-brand-300">Dica {i + 1} de {STEPS.length}</p>
        <h2 id="tour-t" className="mt-0.5 font-semibold text-stone-900 dark:text-stone-100">{step.title}</h2>
        <p id="tour-d" className="mt-1 text-sm text-stone-600 dark:text-stone-300">{step.text}</p>
        <div className="mt-3 flex items-center justify-between gap-2">
          <Button variant="ghost" className="h-11 px-3" onClick={onDone}>Pular</Button>
          <Button className="h-11 px-5" onClick={() => (last ? onDone() : setI(i + 1))}>{last ? "Entendi" : "Próximo"}</Button>
        </div>
      </div>
    </div>
  );
}
