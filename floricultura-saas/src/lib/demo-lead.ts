import type { Attribution } from "./attribution.ts";

/** Respostas do formulário "Demonstração gratuita". */
export type DemoLead = {
  name: string;
  shop?: string;
  orders?: string;
  revenue?: string;
  period?: string;
  source?: string;
};

/**
 * Título do card no RavOpero. O card do funil só mostra o título, então as respostas vão nele
 * (ex.: "Maria · Até R$ 5 mil · Manhã · vendas-vitrine").
 */
export function demoLeadTitle(lead: DemoLead, origin: string): string {
  return [lead.name, lead.shop, lead.revenue, lead.period, origin === "direto" ? "" : origin.slice(0, 60)]
    .filter(Boolean)
    .join(" · ");
}

/** Notas do contato no RavOpero: respostas do formulário e UTMs da visita. */
export function demoLeadNotes(lead: DemoLead, a: Attribution): string {
  const utms = [
    a.utm_source && `fonte ${a.utm_source}`,
    a.utm_medium && `mídia ${a.utm_medium}`,
    a.utm_campaign && `campanha ${a.utm_campaign}`,
    a.utm_content && `conteúdo ${a.utm_content}`,
    a.utm_term && `termo ${a.utm_term}`,
  ].filter(Boolean).join(", ");
  return [
    "Pediu a demonstração gratuita pelo site.",
    lead.shop ? `Floricultura/cidade: ${lead.shop}.` : "",
    lead.orders ? `Pedidos por semana: ${lead.orders}.` : "",
    lead.revenue ? `Faturamento mensal: ${lead.revenue}.` : "",
    lead.period ? `Melhor horário: ${lead.period}.` : "",
    lead.source ? `Botão: ${lead.source}.` : "",
    utms ? `Origem: ${utms}.` : "",
  ].filter(Boolean).join(" ");
}
