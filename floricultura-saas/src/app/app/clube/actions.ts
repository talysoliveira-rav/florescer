"use server";
import { getOrgContext } from "@/lib/org";
import { createClient } from "@/lib/supabase/server";
import { normalize } from "@/lib/clube/state";

/** Salvamento automático: grava o estado saneado da simulação da loja ativa. */
export async function saveClub(raw: unknown): Promise<{ ok: boolean }> {
  try {
    const { org } = await getOrgContext();
    const state = normalize(raw);
    const supabase = await createClient();
    const { error } = await supabase
      .from("club_simulations")
      .upsert({ org_id: org.id, state, updated_at: new Date().toISOString() }, { onConflict: "org_id" });
    if (error) {
      console.error("[clube] salvar", error.message);
      return { ok: false };
    }
    return { ok: true };
  } catch (e) {
    console.error("[clube] salvar", e);
    return { ok: false };
  }
}
