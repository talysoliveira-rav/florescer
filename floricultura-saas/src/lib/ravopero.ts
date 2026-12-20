import "server-only";
import type { Attribution } from "./attribution";
import { originLabel } from "./attribution";

/**
 * Integração com o CRM RavOpero (API POST /api/v1/leads, scope leads:create).
 * Sem RAVOPERO_API_KEY configurada, não faz nada.
 */

const BASE = (process.env.RAVOPERO_API_URL ?? "https://www.ravopero.com/api/v1").replace(/\/$/, "");

/** Funil "Pipeline Principal (Pre-Vendas)" da company Florescer e suas etapas. */
export const RAVOPERO = {
  pipelineId: process.env.RAVOPERO_PIPELINE_ID ?? "121e4c4b-d25b-4371-a46d-e02dda7570d7",
  stages: {
    novoLead: process.env.RAVOPERO_STAGE_NOVO_LEAD ?? "a0441455-97ba-4ea9-9149-578a050de264",
    checkout: process.env.RAVOPERO_STAGE_CHECKOUT ?? "927a69e6-4efb-4658-a8cd-41293fc936b3",
    /** "Diagnóstico agendado": sem a env, o lead cai em Novo lead. */
    diagnostico: process.env.RAVOPERO_STAGE_DIAGNOSTICO ?? process.env.RAVOPERO_STAGE_NOVO_LEAD ?? "a0441455-97ba-4ea9-9149-578a050de264",
    assinante: process.env.RAVOPERO_STAGE_ASSINANTE ?? "64f6f2b0-0feb-4ea1-9e56-74c165bb9965",
  },
};

export type RavoperoLead = {
  name: string;
  email: string;
  phone?: string | null;
  stage: keyof typeof RAVOPERO.stages;
  title?: string;
  value?: number;
  notes?: string;
  attribution?: Attribution | null;
  customFields?: Record<string, unknown>;
};

export function ravoperoPayload(lead: RavoperoLead) {
  const a = lead.attribution ?? {};
  return {
    pipeline_id: RAVOPERO.pipelineId,
    stage_id: RAVOPERO.stages[lead.stage],
    title: lead.title ?? `${lead.name} · ${originLabel(a)}`,
    name: lead.name,
    email: lead.email,
    ...(lead.phone ? { phone: lead.phone } : {}),
    ...(lead.value != null ? { value: lead.value, estimated_value: lead.value } : {}),
    ...(lead.notes ? { notes: lead.notes } : {}),
    ...(a.utm_source ? { utm_source: a.utm_source } : {}),
    ...(a.utm_medium ? { utm_medium: a.utm_medium } : {}),
    ...(a.utm_campaign ? { utm_campaign: a.utm_campaign } : {}),
    ...(a.fbclid ? { fbclid: a.fbclid } : {}),
    custom_fields: {
      origem: originLabel(a),
      ...(a.utm_content ? { utm_content: a.utm_content } : {}),
      ...(a.landing ? { pagina_entrada: a.landing } : {}),
      ...lead.customFields,
    },
  };
}

/**
 * Grava uma linha em integration_logs pela função write_integration_log (protegida por INTEGRATION_LOG_SECRET).
 * Não depende da service role e nunca derruba o fluxo.
 */
async function logIntegration(row: Record<string, unknown>) {
  const secret = process.env.INTEGRATION_LOG_SECRET;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!secret || !url || !anon) return console.error("ravopero: log desativado (INTEGRATION_LOG_SECRET ausente)");
  try {
    const res = await fetch(`${url}/rest/v1/rpc/write_integration_log`, {
      method: "POST",
      headers: { apikey: anon, Authorization: `Bearer ${anon}`, "Content-Type": "application/json" },
      body: JSON.stringify({ p_secret: secret, p_row: { provider: "ravopero", ...row } }),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) console.error("ravopero: falha ao gravar log", res.status, (await res.text()).slice(0, 200));
  } catch (e) {
    console.error("ravopero: falha ao gravar log", e instanceof Error ? e.message : e);
  }
}

/** Cria o lead no RavOpero e registra o resultado no painel de integrações. Nunca lança erro. */
export async function createRavoperoLead(lead: RavoperoLead): Promise<{ ok: boolean; skipped?: boolean; status?: number; dealId?: string }> {
  const key = process.env.RAVOPERO_API_KEY;
  const payload = ravoperoPayload(lead);
  const base = {
    event: `lead_${lead.stage}`,
    lead_name: lead.name,
    lead_email: lead.email,
    lead_phone: lead.phone ?? null,
    plan: typeof lead.customFields?.plano === "string" ? lead.customFields.plano : null,
    request: payload,
  };
  if (!key) {
    await logIntegration({ ...base, status: "skipped", error: "RAVOPERO_API_KEY não configurada" });
    return { ok: false, skipped: true };
  }
  const t0 = Date.now();
  try {
    const res = await fetch(`${BASE}/leads`, {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(30000),
    });
    const body = (await res.json().catch(() => null)) as { ok?: boolean; error?: string; message?: string; data?: { dealId?: string } } | null;
    const ok = res.ok && body?.ok !== false;
    if (!ok) console.error("ravopero: falha ao criar lead", res.status, JSON.stringify(body)?.slice(0, 300));
    await logIntegration({
      ...base,
      status: ok ? "success" : "error",
      http_status: res.status,
      external_id: body?.data?.dealId ?? null,
      duration_ms: Date.now() - t0,
      error: ok ? null : [body?.error, body?.message].filter(Boolean).join(": ") || `HTTP ${res.status}`,
      response: body,
    });
    return { ok, status: res.status, dealId: body?.data?.dealId };
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    console.error("ravopero: erro de rede", msg);
    await logIntegration({ ...base, status: "error", duration_ms: Date.now() - t0, error: `Sem resposta: ${msg}` });
    return { ok: false };
  }
}
