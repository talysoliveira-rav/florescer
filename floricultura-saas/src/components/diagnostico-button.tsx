"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import { CalendarCheck, Check, Clock, ShieldCheck } from "lucide-react";
import { LogoMark } from "@/components/logo";
import { MaskedInput } from "@/components/masked-input";
import { CheckoutOverlay } from "@/components/checkout-button";
import { fbpCookie, storedAttribution, track } from "@/components/meta-pixel";
import { waLink } from "@/lib/plans";

/**
 * Botão "Agendar demonstração gratuita": abre um formulário curto, grava o lead
 * (RavOpero + evento Lead) e leva ao WhatsApp com a mensagem pronta para combinar o horário.
 * Se a API falhar, o visitante segue para o WhatsApp do mesmo jeito.
 */
const GANHOS = [
  "O Florescer funcionando com os seus próprios produtos",
  "A conta de quanto sua loja perde em flores por mês, em reais",
  "Onde seus pedidos se perdem hoje (WhatsApp, caderno, datas fortes)",
];

const PASSOS: [string, string][] = [
  ["Você envia o formulário", "Leva menos de um minuto."],
  ["Combinamos o horário no WhatsApp", "Chamada de vídeo ou ligação, como preferir."],
  ["30 minutos com o Talys", "Sem compromisso. Se fizer sentido, você recebe uma proposta."],
];

export function DiagnosticoButton({ source, className, children }: { source: string; className?: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [sending, setSending] = useState(false);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (sending) return;
    setSending(true);
    const f = new FormData(e.currentTarget);
    const get = (k: string) => String(f.get(k) ?? "").trim();
    const eventId = `lead-${crypto.randomUUID()}`;
    track("Lead", { content_name: "diagnostico", content_category: source }, eventId);
    const name = get("name");
    let url = waLink(`Olá! Sou ${name}${get("shop") ? `, da ${get("shop")}` : ""}. Quero agendar minha demonstração gratuita do Florescer.`);
    try {
      const res = await fetch("/api/diagnostico", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        keepalive: true,
        body: JSON.stringify({
          name, email: get("email"), phone: get("phone"), shop: get("shop"), orders: get("orders"), period: get("period"),
          source, eventId, attribution: storedAttribution(), fbp: fbpCookie(),
        }),
        signal: AbortSignal.timeout(6000),
      });
      const data = await res.json().catch(() => null);
      if (data?.whatsappUrl) url = data.whatsappUrl;
    } catch {
      /* segue para o WhatsApp */
    }
    window.location.href = url;
  }

  const input = "w-full rounded-xl border border-stone-200 bg-white px-3.5 py-3 text-sm text-stone-800 outline-none transition placeholder:text-stone-400 focus:border-brand-400 focus:ring-4 focus:ring-brand-100";
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className={className}>{children}</button>
      <CheckoutOverlay open={open} onClose={() => !sending && setOpen(false)} labelledBy="diagnostico-title">
        <div className="grid min-h-full lg:h-dvh lg:grid-cols-[1.1fr_0.9fr] lg:overflow-hidden">
          {/* Lado esquerdo: o que a pessoa leva */}
          <section className="relative hidden overflow-hidden bg-[radial-gradient(70%_60%_at_20%_10%,#fde7f1,transparent_60%),radial-gradient(60%_60%_at_100%_100%,#f3e8ff,transparent_60%)] px-10 py-12 lg:flex lg:flex-col lg:justify-center xl:px-16">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-600">Demonstração gratuita · 30 min</p>
            <h2 className="mt-2 max-w-lg text-3xl font-semibold leading-tight tracking-tight text-stone-900 xl:text-4xl">
              Veja o Florescer funcionando com os produtos da sua loja
            </h2>
            <p className="mt-6 text-sm font-semibold text-stone-800">Você sai da conversa com:</p>
            <ul className="mt-3 space-y-2.5">
              {GANHOS.map((g) => (
                <li key={g} className="flex items-start gap-2.5 text-[15px] leading-snug text-stone-700">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" aria-hidden /> {g}
                </li>
              ))}
            </ul>
            <ol className="mt-8 grid max-w-xl gap-3">
              {PASSOS.map(([t, d], i) => (
                <li key={t} className="flex gap-3 rounded-2xl border border-white/80 bg-white/70 p-4">
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[image:var(--rose-gradient)] text-xs font-semibold text-white">{i + 1}</span>
                  <span>
                    <span className="block text-sm font-semibold text-stone-900">{t}</span>
                    <span className="block text-sm text-stone-600">{d}</span>
                  </span>
                </li>
              ))}
            </ol>
          </section>

          {/* Lado direito: formulário */}
          <section className="flex flex-col justify-center bg-white px-5 py-10 sm:px-10 lg:overflow-y-auto lg:px-12 lg:py-6">
            <form onSubmit={submit} className="mx-auto w-full max-w-sm">
              <div className="flex items-center gap-2">
                <LogoMark className="h-7 w-7" />
                <span className="font-semibold text-stone-900">Florescer</span>
              </div>
              <h3 id="diagnostico-title" className="mt-5 text-2xl font-semibold tracking-tight text-stone-900">Agendar demonstração gratuita</h3>
              <p className="mt-2 text-sm text-stone-500">30 minutos com o Talys, fundador do Florescer. Depois de enviar, o WhatsApp abre para combinarmos o horário.</p>

              <ul className="mt-5 space-y-1.5 rounded-xl bg-brand-50/60 p-3 lg:hidden">
                {GANHOS.map((g) => (
                  <li key={g} className="flex items-start gap-2 text-[13px] text-stone-700"><Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-600" aria-hidden /> {g}</li>
                ))}
              </ul>

              <div className="mt-5 space-y-3.5">
                <label className="block text-sm font-medium text-stone-700">Seu nome
                  <input name="name" required minLength={2} maxLength={80} autoComplete="name" autoFocus className={`mt-1.5 ${input}`} />
                </label>
                <label className="block text-sm font-medium text-stone-700">WhatsApp
                  <MaskedInput mask="phone" name="phone" required autoComplete="tel" className={`mt-1.5 ${input}`} />
                </label>
                <label className="block text-sm font-medium text-stone-700">E-mail
                  <input name="email" type="email" required maxLength={120} autoComplete="email" className={`mt-1.5 ${input}`} />
                </label>
                <label className="block text-sm font-medium text-stone-700">Floricultura e cidade
                  <input name="shop" maxLength={120} placeholder="Ex.: Flores da Vila, Curitiba" className={`mt-1.5 ${input}`} />
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <label className="block text-sm font-medium text-stone-700">Pedidos por semana
                    <select name="orders" defaultValue="" className={`mt-1.5 ${input}`}>
                      <option value="" disabled>Escolha</option>
                      <option>Até 20</option>
                      <option>20 a 50</option>
                      <option>50 a 100</option>
                      <option>Mais de 100</option>
                    </select>
                  </label>
                  <label className="block text-sm font-medium text-stone-700">Melhor horário
                    <select name="period" defaultValue="" className={`mt-1.5 ${input}`}>
                      <option value="" disabled>Escolha</option>
                      <option>Manhã</option>
                      <option>Tarde</option>
                      <option>Fim do dia</option>
                    </select>
                  </label>
                </div>
              </div>
              <button type="submit" disabled={sending} className="btn-primary mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3.5 text-[15px] font-semibold disabled:opacity-70">
                <CalendarCheck className="h-4 w-4" aria-hidden /> {sending ? "Abrindo o WhatsApp…" : "Quero minha demonstração"}
              </button>
              <ul className="mt-4 flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs text-stone-500">
                <li className="flex items-center gap-1"><Clock className="h-3.5 w-3.5 text-brand-600" aria-hidden /> 30 minutos</li>
                <li className="flex items-center gap-1"><ShieldCheck className="h-3.5 w-3.5 text-emerald-600" aria-hidden /> Gratuito e sem compromisso</li>
              </ul>
            </form>
          </section>
        </div>
      </CheckoutOverlay>
    </>
  );
}
