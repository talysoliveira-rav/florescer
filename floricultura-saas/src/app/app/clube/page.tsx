import { getOrgContext } from "@/lib/org";
import { createClient } from "@/lib/supabase/server";
import { normalize } from "@/lib/clube/state";
import type { QuestionKey } from "@/lib/clube/config";
import { ClubApp } from "./club-app";

export const metadata = { title: "Clube de Flores" };
export const dynamic = "force-dynamic";

/** Valores que o sistema já conhece, para sugerir nas perguntas. */
async function knownValues(orgId: string, deliveryFee: number | null) {
  const supabase = await createClient();
  const since = new Date();
  since.setFullYear(since.getFullYear() - 1);
  const { data } = await supabase
    .from("orders")
    .select("total, customer_id, created_at")
    .eq("org_id", orgId)
    .neq("status", "cancelado")
    .gte("created_at", since.toISOString())
    .order("created_at")
    .limit(10000);
  const rows = (data ?? []) as { total: number | string; customer_id: string | null; created_at: string }[];
  const found: Partial<Record<QuestionKey, { value: number; source: string }>> = {};
  if (rows.length >= 5) {
    const first = new Date(rows[0].created_at).getTime();
    // meses com dados (mínimo 1, máximo 12) para não subestimar lojas novas
    const months = Math.min(12, Math.max(1, (Date.now() - first) / (30.44 * 86400000)));
    const total = rows.reduce((s, r) => s + Number(r.total ?? 0), 0);
    if (total > 0) found.revenue = { value: Math.round(total / months), source: "Encontramos este valor nas suas vendas." };
    const customers = new Set(rows.map((r) => r.customer_id).filter(Boolean)).size;
    if (customers > 0) found.customers = { value: customers, source: "Encontramos este número nas suas vendas." };
  }
  if (deliveryFee && deliveryFee > 0) found.shipping = { value: Number(deliveryFee), source: "Usamos a taxa de entrega da sua loja." };
  return found;
}

export default async function ClubPage() {
  const { org } = await getOrgContext();
  const supabase = await createClient();
  const [{ data }, found] = await Promise.all([
    supabase.from("club_simulations").select("state").eq("org_id", org.id).maybeSingle(),
    knownValues(org.id, (org as { delivery_fee_default?: number | null }).delivery_fee_default ?? null),
  ]);
  return <ClubApp initial={normalize(data?.state)} found={found} storeName={org.name} />;
}
