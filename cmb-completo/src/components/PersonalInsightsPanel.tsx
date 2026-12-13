import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { AlertTriangle, Info, Loader2, Sparkles, TrendingDown, TrendingUp, type LucideIcon } from "lucide-react";
import {
  PERSONAL_MONTHS,
  formatMoney,
  formatPercent,
  summarizeFinances,
  type Metric,
} from "@/lib/personal-finance";
import { getPersonalInsights } from "@/lib/personal-insights.functions";

const METRICS: { key: Metric; label: string; bar: string }[] = [
  { key: "income", label: "Ingresos", bar: "bg-personal" },
  { key: "expenses", label: "Gastos", bar: "bg-primary" },
  { key: "savings", label: "Ahorros", bar: "bg-success" },
];

const TONES: Record<"positive" | "attention" | "neutral", { icon: LucideIcon; className: string }> = {
  positive: { icon: TrendingUp, className: "bg-success-soft text-success" },
  attention: { icon: AlertTriangle, className: "bg-brand-soft text-primary" },
  neutral: { icon: Info, className: "bg-personal-soft text-personal" },
};

export function PersonalInsightsPanel() {
  const summary = summarizeFinances(PERSONAL_MONTHS);
  const maxValue = Math.max(...PERSONAL_MONTHS.map((m) => Math.max(m.income, m.expenses, m.savings)));
  const lastMonth = PERSONAL_MONTHS[PERSONAL_MONTHS.length - 1];

  const fetchInsights = useServerFn(getPersonalInsights);
  const insights = useMutation({ mutationFn: () => fetchInsights() });
  const result = insights.data;

  return (
    <section aria-labelledby="tendencias-titulo" className="mt-7 rounded-2xl border bg-card p-4 shadow-sm sm:p-5">
      <h2 id="tendencias-titulo" className="text-lg font-bold text-foreground">
        Tendencias y observaciones
      </h2>
      <p className="mt-0.5 text-xs text-muted-foreground">Últimos {PERSONAL_MONTHS.length} meses</p>

      <div className="mt-4 grid grid-cols-3 gap-2">
        {METRICS.map(({ key, label }) => {
          const change = summary.lastMonthChange[key];
          const Arrow = change !== null && change < 0 ? TrendingDown : TrendingUp;
          return (
            <div key={key} className="min-w-0 rounded-xl bg-muted px-3 py-2.5">
              <div className="text-xs text-muted-foreground">{label}</div>
              <div className="truncate text-sm font-semibold text-foreground">
                {lastMonth ? formatMoney(lastMonth[key]) : "—"}
              </div>
              {change !== null && (
                <div className="mt-0.5 flex items-center gap-1 text-xs font-medium text-foreground">
                  <Arrow className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">{formatPercent(change)} vs. mes anterior</span>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="mt-5 flex h-36 items-end gap-2 sm:gap-4" role="img" aria-label="Ingresos, gastos y ahorros por mes">
        {PERSONAL_MONTHS.map((m) => (
          <div key={m.month} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1">
            <div className="flex h-full w-full items-end justify-center gap-0.5 sm:gap-1">
              {METRICS.map(({ key, label, bar }) => (
                <div
                  key={key}
                  title={`${label} ${m.month}: ${formatMoney(m[key])}`}
                  className={`w-full max-w-4 rounded-t ${bar}`}
                  style={{ height: `${(m[key] / maxValue) * 100}%` }}
                />
              ))}
            </div>
            <span className="text-xs text-muted-foreground">{m.month}</span>
          </div>
        ))}
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
        {METRICS.map(({ key, label, bar }) => (
          <span key={key} className="inline-flex items-center gap-1.5">
            <span className={`h-2.5 w-2.5 rounded-full ${bar}`} />
            {label}
          </span>
        ))}
        <span>
          Ahorras el {summary.savingsRate.toFixed(1)}% de tus ingresos y gastas el {summary.expenseRate.toFixed(1)}%.
        </span>
      </div>

      <div className="mt-5 border-t pt-4">
        {result?.ok && (
          <div className="mb-4 space-y-3">
            <p className="text-sm text-foreground">{result.insights.summary}</p>
            <ul className="space-y-2">
              {result.insights.observations.map((item) => {
                const tone = TONES[item.tone];
                const Icon = tone.icon;
                return (
                  <li key={item.title} className="flex gap-3 rounded-xl border p-3">
                    <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${tone.className}`}>
                      <Icon className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-foreground">{item.title}</div>
                      <p className="text-sm text-muted-foreground">{item.detail}</p>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
        {(insights.isError || (result && !result.ok)) && (
          <p role="alert" className="mb-3 rounded-xl bg-brand-soft px-3 py-2 text-sm text-foreground">
            {result && !result.ok ? result.message : "No pudimos generar las observaciones. Inténtalo de nuevo."}
          </p>
        )}
        <button
          type="button"
          onClick={() => insights.mutate()}
          disabled={insights.isPending}
          className="inline-flex items-center gap-2 rounded-xl bg-personal px-4 py-2.5 text-sm font-semibold text-personal-foreground transition-opacity hover:opacity-90 disabled:opacity-70"
        >
          {insights.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
          {insights.isPending
            ? "Analizando tus cifras…"
            : result?.ok
              ? "Generar de nuevo"
              : "Generar observaciones con IA"}
        </button>
      </div>
    </section>
  );
}
