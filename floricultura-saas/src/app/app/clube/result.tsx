"use client";
import type { ClubState } from "@/lib/clube/state";
import { Button } from "@/components/ui";

/** Resultado (etapa 3). */
export function Result({ update }: { state: ClubState; update: (p: Partial<ClubState>) => void; status: string }) {
  return (
    <div className="mx-auto max-w-md py-8 text-center">
      <h1 id="clube-title" tabIndex={-1} className="text-2xl font-semibold outline-none">Respostas salvas</h1>
      <Button className="mt-6 h-12" onClick={() => update({ view: "wizard", step: 0 })}>Revisar respostas</Button>
    </div>
  );
}
