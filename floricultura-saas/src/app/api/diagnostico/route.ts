import { NextResponse, after } from "next/server";
import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";
import { createRavoperoLead } from "@/lib/ravopero";
import { sendCapiEvent } from "@/lib/meta-capi";
import { originLabel, sanitizeAttribution } from "@/lib/attribution";
import { waLink } from "@/lib/plans";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

const Body = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().toLowerCase().email().max(120),
  phone: z.string().trim().min(8).max(30),
  shop: z.string().trim().max(120).optional(),
  orders: z.string().trim().max(30).optional(),
  revenue: z.string().trim().max(30).optional(),
  period: z.string().trim().max(20).optional(),
  source: z.string().trim().max(40).optional(),
  eventId: z.string().max(60).optional(),
  attribution: z.unknown().optional(),
  fbp: z.string().max(80).optional(),
});

const hits = new Map<string, number[]>();
/** Teto simples por IP (por instância): 5 envios por minuto. */
function limited(ip: string) {
  const now = Date.now();
  const list = (hits.get(ip) ?? []).filter((t) => now - t < 60_000);
  list.push(now);
  hits.set(ip, list);
  return list.length > 5;
}

/** Mensagem que abre no WhatsApp do Talys para combinar o horário. */
function diagnosticoMessage(b: { name: string; shop?: string; orders?: string; revenue?: string; period?: string }, origin?: string) {
  const parts = [
    `Olá! Sou ${b.name}${b.shop ? `, da ${b.shop}` : ""}. Quero agendar minha demonstração gratuita do Florescer.`,
    b.orders ? `Pedidos por semana: ${b.orders}.` : "",
    b.revenue ? `Faturamento mensal: ${b.revenue}.` : "",
    b.period ? `Melhor horário: ${b.period}.` : "",
    origin && origin !== "direto" ? `(ref: ${origin})` : "",
  ];
  return parts.filter(Boolean).join(" ");
}

/**
 * Formulário "Demonstração gratuita": grava a origem, cria o lead em "Diagnóstico agendado"
 * no RavOpero, avisa a Meta (Lead) e devolve o link do WhatsApp com a mensagem pronta.
 * Se algo falhar, o visitante segue para o WhatsApp mesmo assim.
 */
export async function POST(req: Request) {
  let raw: unknown;
  try {
    raw = await req.json();
  } catch {
    return NextResponse.json({ error: "json inválido" }, { status: 400 });
  }
  const parsed = Body.safeParse(raw);
  if (!parsed.success) return NextResponse.json({ error: "dados inválidos" }, { status: 400 });
  const body = parsed.data;
  const attribution = sanitizeAttribution(body.attribution);
  const origin = originLabel(attribution);
  const whatsappUrl = waLink(diagnosticoMessage(body, origin));

  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || null;
  if (ip && limited(ip)) return NextResponse.json({ whatsappUrl });
  const ua = req.headers.get("user-agent")?.slice(0, 300) ?? null;
  const phone = body.phone.replace(/[^\d+]/g, "") || null;

  try {
    await createAdminClient()
      .from("lead_attribution")
      .insert({ email: body.email, name: body.name, phone, plan: "diagnostico", attribution, fbp: body.fbp ?? null, ip, user_agent: ua });
  } catch (e) {
    console.error("diagnostico: falha ao gravar origem", e instanceof Error ? e.message : e);
  }

  const notes = [
    "Pediu a demonstração gratuita pelo site.",
    body.shop ? `Floricultura/cidade: ${body.shop}.` : "",
    body.orders ? `Pedidos por semana: ${body.orders}.` : "",
    body.revenue ? `Faturamento mensal: ${body.revenue}.` : "",
    body.period ? `Melhor horário: ${body.period}.` : "",
    body.source ? `Botão: ${body.source}.` : "",
  ].filter(Boolean).join(" ");

  after(() => Promise.all([
    createRavoperoLead({
      name: body.name,
      email: body.email,
      phone,
      stage: "diagnostico",
      title: `${body.name}${body.shop ? ` · ${body.shop}` : ""} · demonstração`,
      attribution,
      notes,
      customFields: {
        plano: "diagnostico",
        ...(body.shop ? { floricultura: body.shop } : {}),
        ...(body.orders ? { pedidos_semana: body.orders } : {}),
        ...(body.revenue ? { faturamento_mensal: body.revenue } : {}),
        ...(body.period ? { melhor_horario: body.period } : {}),
      },
    }),
    sendCapiEvent({
      name: "Lead",
      eventId: body.eventId ?? `lead-${Date.now()}`,
      sourceUrl: req.headers.get("referer") ?? undefined,
      user: { email: body.email, name: body.name, phone, fbc: attribution.fbc, fbp: body.fbp, ip, ua },
      contentName: "diagnostico",
    }),
  ]));

  return NextResponse.json({ whatsappUrl });
}
