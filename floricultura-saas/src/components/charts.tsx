"use client";
/**
 * Gráficos do Florescer (Recharts).
 * Regras de design: marcas finas, grade discreta, 1 eixo, tooltip em tudo,
 * legenda quando há 2+ séries, cores por função (validadas para daltonismo em claro e escuro):
 *   --chart-1 (rosa da marca) e --chart-2 (azul) — ver globals.css.
 */
import { useId } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

type Fmt = "money" | "int";
const brl = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });
const brlFull = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
const int = new Intl.NumberFormat("pt-BR");
const short = (v: number, f: Fmt) => (f === "money" ? (v >= 1000 ? `R$ ${int.format(Math.round(v / 100) / 10)} mil` : brl.format(v)) : int.format(v));
const full = (v: number, f: Fmt) => (f === "money" ? brlFull.format(v) : int.format(v));

const AXIS = { fontSize: 11, fill: "var(--color-stone-500)" };

type TipProps = { active?: boolean; payload?: ReadonlyArray<{ dataKey?: unknown; value?: unknown; color?: string }>; label?: unknown; format: Fmt; names?: Record<string, string> };
function GlassTooltip({ active, payload, label, format, names }: TipProps) {
  if (!active || !payload?.length) return null;
  return (
    <div className="glass-strong rounded-xl border border-white/70 px-3 py-2 text-xs shadow-[0_12px_30px_-12px_rgb(28_25_23/0.35)]">
      <p className="mb-1 font-medium text-stone-800">{String(label ?? "")}</p>
      {payload.map((p) => (
        <p key={String(p.dataKey)} className="flex items-center gap-2 text-stone-600">
          <span className="h-2 w-2 rounded-full" style={{ background: p.color }} aria-hidden />
          {names?.[String(p.dataKey)] ?? ""} <b className="ml-auto pl-3 font-semibold tabular-nums text-stone-900">{full(Number(p.value), format)}</b>
        </p>
      ))}
    </div>
  );
}

/** Evolução de uma medida no tempo (ex.: faturamento por dia). */
export function TrendArea({
  data,
  format = "money",
  name = "Valor",
  height = 220,
}: {
  data: { label: string; value: number }[];
  format?: Fmt;
  name?: string;
  height?: number;
}) {
  const id = useId().replace(/:/g, "");
  return (
    <div style={{ height }} role="img" aria-label={`${name} por dia`}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
          <defs>
            <linearGradient id={`g${id}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--chart-1)" stopOpacity={0.28} />
              <stop offset="100%" stopColor="var(--chart-1)" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid vertical={false} stroke="var(--color-stone-200)" strokeDasharray="3 4" />
          <XAxis dataKey="label" tick={AXIS} tickLine={false} axisLine={false} interval="preserveStartEnd" minTickGap={24} />
          <YAxis tick={AXIS} tickLine={false} axisLine={false} width={format === "money" ? 64 : 32} tickFormatter={(v: number) => short(v, format)} allowDecimals={false} />
          <Tooltip
            cursor={{ stroke: "var(--color-stone-300)", strokeDasharray: "3 3" }}
            content={(p) => <GlassTooltip {...p} format={format} names={{ value: name }} />}
          />
          <Area
            type="monotone"
            dataKey="value"
            stroke="var(--chart-1)"
            strokeWidth={2}
            fill={`url(#g${id})`}
            dot={false}
            activeDot={{ r: 5, strokeWidth: 2, stroke: "var(--surface-solid)", fill: "var(--chart-1)" }}
            animationDuration={900}
            animationEasing="ease-out"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

/** Duas séries no tempo (ex.: visitas × cliques). Mesmo eixo, legenda sempre visível. */
export function DualTrend({
  data,
  names,
  height = 220,
}: {
  data: { label: string; a: number; b: number }[];
  names: { a: string; b: string };
  height?: number;
}) {
  return (
    <div>
      <div className="mb-2 flex flex-wrap gap-4 text-xs text-stone-600">
        <span className="inline-flex items-center gap-1.5"><span className="h-0.5 w-4 rounded-full bg-[var(--chart-1)]" aria-hidden /> {names.a}</span>
        <span className="inline-flex items-center gap-1.5"><span className="h-0.5 w-4 rounded-full border-t-2 border-dashed border-[var(--chart-2)]" aria-hidden /> {names.b}</span>
      </div>
      <div style={{ height }} role="img" aria-label={`${names.a} e ${names.b} por dia`}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
            <CartesianGrid vertical={false} stroke="var(--color-stone-200)" strokeDasharray="3 4" />
            <XAxis dataKey="label" tick={AXIS} tickLine={false} axisLine={false} interval="preserveStartEnd" minTickGap={24} />
            <YAxis tick={AXIS} tickLine={false} axisLine={false} width={32} allowDecimals={false} />
            <Tooltip cursor={{ stroke: "var(--color-stone-300)", strokeDasharray: "3 3" }} content={(p) => <GlassTooltip {...p} format="int" names={{ a: names.a, b: names.b }} />} />
            <Line type="monotone" dataKey="a" stroke="var(--chart-1)" strokeWidth={2} dot={false} activeDot={{ r: 5, strokeWidth: 2, stroke: "var(--surface-solid)" }} animationDuration={900} />
            <Line type="monotone" dataKey="b" stroke="var(--chart-2)" strokeWidth={2} strokeDasharray="5 4" dot={false} activeDot={{ r: 5, strokeWidth: 2, stroke: "var(--surface-solid)" }} animationDuration={900} animationBegin={150} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

/** Ranking por categoria (canal, forma de pagamento…): barras horizontais com o valor na ponta. */
export function RankBars({
  rows,
  format = "money",
  max = 8,
}: {
  rows: { label: string; value: number; extra?: string }[];
  format?: Fmt;
  max?: number;
}) {
  const top = rows.slice(0, max);
  const rest = rows.slice(max).reduce((a, r) => a + r.value, 0);
  const data = rest > 0 ? [...top, { label: "Outros", value: rest }] : top;
  const height = Math.max(120, data.length * 38 + 12);
  return (
    <div style={{ height }} role="img" aria-label="Ranking por categoria">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ top: 0, right: 84, bottom: 0, left: 0 }} barCategoryGap={10}>
          <XAxis type="number" hide domain={[0, "dataMax"]} />
          <YAxis type="category" dataKey="label" tick={{ ...AXIS, fill: "var(--color-stone-700)", fontSize: 12 }} tickLine={false} axisLine={false} width={118} />
          <Tooltip
            cursor={{ fill: "var(--color-stone-100)", radius: 6 }}
            content={({ active, payload }) =>
              active && payload?.length ? (
                <div className="glass-strong rounded-xl border border-white/70 px-3 py-2 text-xs shadow-lg">
                  <p className="font-medium text-stone-800">{String(payload[0].payload.label)}</p>
                  <p className="text-stone-600">
                    <b className="font-semibold tabular-nums text-stone-900">{full(Number(payload[0].value), format)}</b>
                    {payload[0].payload.extra ? ` · ${payload[0].payload.extra}` : ""}
                  </p>
                </div>
              ) : null
            }
          />
          <Bar dataKey="value" radius={[0, 4, 4, 0]} maxBarSize={22} animationDuration={800} animationEasing="ease-out">
            {data.map((d) => (
              <Cell key={d.label} fill={d.label === "Outros" ? "var(--color-stone-300)" : "var(--chart-1)"} />
            ))}
            <LabelList dataKey="value" position="right" offset={8} formatter={(v: unknown) => short(Number(v), format)} style={{ fontSize: 12, fill: "var(--color-stone-700)", fontWeight: 600 }} />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

/** Mini gráfico de tendência para os cartões do Início. */
export function Sparkline({ data, height = 40 }: { data: number[]; height?: number }) {
  const id = useId().replace(/:/g, "");
  const points = data.map((v, i) => ({ i, v }));
  return (
    <div style={{ height }} aria-hidden>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={points} margin={{ top: 4, right: 0, bottom: 0, left: 0 }}>
          <defs>
            <linearGradient id={`s${id}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--chart-1)" stopOpacity={0.25} />
              <stop offset="100%" stopColor="var(--chart-1)" stopOpacity={0} />
            </linearGradient>
          </defs>
          <Area type="monotone" dataKey="v" stroke="var(--chart-1)" strokeWidth={1.75} fill={`url(#s${id})`} dot={false} isAnimationActive animationDuration={1000} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

/** Cenários lado a lado (ex.: Clube de Flores). O cenário escolhido fica forte; os outros, tracejados. */
export function ScenarioLines({
  data,
  series,
  selected,
  height = 220,
  label,
}: {
  data: Record<string, number | string>[];
  series: { key: string; name: string }[];
  selected: string;
  height?: number;
  label: string;
}) {
  const names = Object.fromEntries(series.map((s) => [s.key, s.name]));
  return (
    <div style={{ height }} role="img" aria-label={label}>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
          <CartesianGrid vertical={false} stroke="var(--color-stone-200)" strokeDasharray="3 4" />
          <XAxis dataKey="label" tick={AXIS} tickLine={false} axisLine={false} interval="preserveStartEnd" minTickGap={16} />
          <YAxis tick={AXIS} tickLine={false} axisLine={false} width={64} tickFormatter={(v: number) => short(v, "money")} allowDecimals={false} />
          <Tooltip
            cursor={{ stroke: "var(--color-stone-300)", strokeDasharray: "3 3" }}
            content={(p) => <GlassTooltip {...p} format="money" names={names} />}
          />
          {series.map((s) => {
            const on = s.key === selected;
            return (
              <Line key={s.key} type="monotone" dataKey={s.key} name={s.name} dot={false} isAnimationActive={false}
                stroke={on ? "var(--chart-1)" : "var(--color-stone-400)"} strokeWidth={on ? 2.5 : 1.25} strokeDasharray={on ? undefined : "4 4"} />
            );
          })}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
