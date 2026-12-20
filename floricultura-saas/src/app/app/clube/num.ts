/** Números no formato brasileiro para os campos do Clube. */
const intFmt = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 0 });
const brl0 = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });
const brl2 = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

export const money0 = (v: number) => brl0.format(Math.round(v));
export const money2 = (v: number) => brl2.format(v);
export const int = (v: number) => intFmt.format(Math.round(v));
export const pct = (v: number) => `${intFmt.format(Math.round(v * 1000) / 10)}%`;

/** Texto do campo enquanto digita: "30000" → "30.000"; dinheiro aceita vírgula com 2 casas. */
export function typeMask(raw: string, decimals: boolean): string {
  const s = raw.replace(decimals ? /[^\d,]/g : /\D/g, "");
  const [i, ...rest] = s.split(",");
  const intPart = i.replace(/^0+(?=\d)/, "").slice(0, 9);
  const grouped = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return decimals && s.includes(",") ? `${grouped || "0"},${rest.join("").slice(0, 2)}` : grouped;
}

export function parseTyped(s: string): number | null {
  if (!s.trim()) return null;
  const n = Number(s.replace(/\./g, "").replace(",", "."));
  return Number.isFinite(n) ? n : null;
}

/** Valor numérico → texto do campo. */
export function toTyped(v: number | null | undefined, decimals: boolean): string {
  if (v == null) return "";
  const fixed = decimals && v % 1 ? v.toFixed(2).replace(".", ",") : String(Math.round(v));
  return typeMask(fixed, decimals);
}
