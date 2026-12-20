"use client";

import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";
import dynamic from "next/dynamic";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { LogoMark } from "@/components/logo";
import { Check, Lock, ShieldCheck, X } from "lucide-react";
import { MaskedInput } from "@/components/masked-input";
import { fbpCookie, storedAttribution, track } from "@/components/meta-pixel";

/**
 * Botão "Assinar": antes de ir à Sinnu pede nome, e-mail e WhatsApp.
 * Assim o lead entra no CRM com a origem do anúncio e a venda é ligada a ele pelo e-mail.
 * Se a API falhar, o visitante segue para o pagamento do mesmo jeito.
 */
// vídeo do Remotion, baixado só quando o checkout abre
const CheckoutVideo = dynamic(() => import("@/app/checkout-video"), { ssr: false, loading: () => <div className="h-full w-full animate-pulse bg-brand-50" /> });

export function CheckoutButton({ plan, planName, price, checkoutUrl, features = [], className, children }: {
  plan: string; planName: string; price: number | null; checkoutUrl: string; features?: string[]; className?: string; children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const [sending, setSending] = useState(false);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (sending) return;
    setSending(true);
    const f = new FormData(e.currentTarget);
    const eventId = `ic-${crypto.randomUUID()}`;
    track("InitiateCheckout", { content_name: planName, value: price, currency: "BRL" }, eventId);
    let url = checkoutUrl;
    try {
      const res = await fetch("/api/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        keepalive: true,
        body: JSON.stringify({
          name: f.get("name"), email: f.get("email"), phone: f.get("phone"), plan, eventId,
          attribution: storedAttribution(), fbp: fbpCookie(),
        }),
        signal: AbortSignal.timeout(6000),
      });
      const data = await res.json().catch(() => null);
      if (data?.checkoutUrl) url = data.checkoutUrl;
    } catch {
      /* segue para o pagamento */
    }
    window.location.href = url;
  }

  const input = "w-full rounded-xl border border-stone-200 bg-white px-3.5 py-3 text-sm text-stone-800 outline-none transition placeholder:text-stone-400 focus:border-brand-400 focus:ring-4 focus:ring-brand-100";
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className={className}>{children}</button>
      <CheckoutOverlay open={open} onClose={() => !sending && setOpen(false)}>
        <div className="grid min-h-full lg:h-dvh lg:grid-cols-[1.15fr_0.85fr] lg:overflow-hidden">
          {/* Lado esquerdo: o que a pessoa leva */}
          <section className="relative hidden overflow-hidden bg-[radial-gradient(70%_60%_at_20%_10%,#fde7f1,transparent_60%),radial-gradient(60%_60%_at_100%_100%,#f3e8ff,transparent_60%)] px-10 py-12 lg:flex lg:flex-col lg:justify-center lg:py-8 xl:px-16">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-600">Plano {planName}</p>
            <h2 className="mt-2 max-w-lg text-2xl font-semibold leading-tight tracking-tight text-stone-900 xl:text-3xl">
              Sua floricultura organizada a partir de hoje
            </h2>
            <div className="mt-5 w-full max-w-[min(100%,calc((100dvh-19rem)*5/3))] overflow-hidden rounded-2xl border border-white/80 bg-white/70 p-1.5 shadow-[0_30px_70px_-35px_rgb(157_23_77/0.5)]">
              <div className="aspect-[5/3] overflow-hidden rounded-xl">
                {open && <CheckoutVideo />}
              </div>
            </div>
            {features.length > 0 && (
              <ul className="mt-5 grid gap-x-6 gap-y-1.5 sm:grid-cols-2">
                {features.map((f) => (
                  <li key={f} className="flex items-start gap-2 text-[13px] leading-snug text-stone-700">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" aria-hidden /> {f}
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* Lado direito: formulário */}
          <section className="flex flex-col justify-center bg-white px-5 py-10 sm:px-10 lg:overflow-y-auto lg:px-12 lg:py-6">
            <form onSubmit={submit} className="mx-auto w-full max-w-sm">
              <div className="flex items-center gap-2">
                <LogoMark className="h-7 w-7" />
                <span className="font-semibold text-stone-900">Florescer</span>
              </div>
              <h3 id="checkout-title" className="mt-5 text-2xl font-semibold tracking-tight text-stone-900">Assinar o {planName}</h3>
              {price != null && (
                <p className="mt-2 flex items-end gap-1">
                  <span className="text-3xl font-semibold tracking-tight text-stone-900">{new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 }).format(price)}</span>
                  <span className="pb-1 text-sm text-stone-500">/mês</span>
                </p>
              )}
              <p className="mt-2 text-sm text-stone-500">Use o mesmo e-mail no pagamento: é por ele que liberamos o seu acesso.</p>

              {/* no celular, as entregas aparecem aqui, resumidas */}
              {features.length > 0 && (
                <ul className="mt-5 space-y-1.5 rounded-xl bg-brand-50/60 p-3 lg:hidden">
                  {features.slice(0, 4).map((f) => (
                    <li key={f} className="flex items-start gap-2 text-[13px] text-stone-700"><Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-600" aria-hidden /> {f}</li>
                  ))}
                </ul>
              )}

              <div className="mt-5 space-y-3.5">
                <label className="block text-sm font-medium text-stone-700">Seu nome
                  <input name="name" required minLength={2} maxLength={80} autoComplete="name" autoFocus className={`mt-1.5 ${input}`} />
                </label>
                <label className="block text-sm font-medium text-stone-700">E-mail
                  <input name="email" type="email" required maxLength={120} autoComplete="email" className={`mt-1.5 ${input}`} />
                </label>
                <label className="block text-sm font-medium text-stone-700">WhatsApp
                  <MaskedInput mask="phone" name="phone" required autoComplete="tel" className={`mt-1.5 ${input}`} />
                </label>
              </div>
              <button type="submit" disabled={sending} className="btn-primary mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3.5 text-[15px] font-semibold disabled:opacity-70">
                <Lock className="h-4 w-4" aria-hidden /> {sending ? "Abrindo o pagamento…" : "Ir para o pagamento seguro"}
              </button>
              <ul className="mt-4 flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs text-stone-500">
                <li className="flex items-center gap-1"><ShieldCheck className="h-3.5 w-3.5 text-emerald-600" aria-hidden /> Garantia de 7 dias</li>
                <li>Sem fidelidade</li>
                <li>Suporte humano</li>
              </ul>
            </form>
          </section>
        </div>
      </CheckoutOverlay>
    </>
  );
}

/** Tela cheia, renderizada no <body> (cartões com transform prendiam o modal dentro deles). Trava a rolagem e fecha com Esc. */
export function CheckoutOverlay({ open, onClose, children, labelledBy = "checkout-title" }: { open: boolean; onClose: () => void; children: ReactNode; labelledBy?: string }) {
  const [mounted, setMounted] = useState(false);
  const reduce = useReducedMotion();
  useEffect(() => setMounted(true), []);
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => { document.body.style.overflow = prev; window.removeEventListener("keydown", onKey); };
  }, [open, onClose]);
  if (!mounted) return null;
  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby={labelledBy}
          className="fixed inset-0 z-[100] overflow-y-auto bg-white"
          initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.985 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.99 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        >
          <button
            type="button"
            aria-label="Fechar"
            onClick={onClose}
            className="fixed right-4 top-4 z-10 grid h-10 w-10 place-items-center rounded-full border border-stone-200 bg-white/90 text-stone-500 shadow-sm transition hover:text-stone-800"
          >
            <X className="h-4 w-4" aria-hidden />
          </button>
          {children}
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
