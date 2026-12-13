import { useState } from "react";
import { Search, CheckSquare, Square, Send } from "lucide-react";
import { CATEGORIES, formatMoney, type Expense } from "@/data/store";
import { PeriodPicker } from "@/components/PeriodPicker";
import { periodLabel, type Period } from "@/lib/period";

interface Props {
  businessName: string;
  currency: string;
  categories: string[];
  expenses: Expense[];
  period: Period;
  onPeriodChange: (period: Period) => void;
  initialFilter?: "todos" | "por_revisar" | "sin_recibo" | "listos";
  onEditExpense: (expense: Expense) => void;
  onApproveExpense: (id: string) => void;
  onPrepareShipment: (selectedIds: string[]) => void;
}

export function ExpensesView({
  businessName,
  currency,
  categories,
  expenses,
  period,
  onPeriodChange,
  initialFilter = "todos",
  onEditExpense,
  onApproveExpense,
  onPrepareShipment,
}: Props) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("Todas");
  const [statusFilter, setStatusFilter] = useState<"todos" | "por_revisar" | "sin_recibo" | "listos" | "enviados">(initialFilter);
  const [onlyMine, setOnlyMine] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const filtered = expenses.filter((e) => {
    if (query.trim() && !e.vendor.toLowerCase().includes(query.trim().toLowerCase())) return false;
    if (category !== "Todas" && e.category !== category) return false;
    if (onlyMine && !e.isMine) return false;
    if (statusFilter === "por_revisar" && e.reviewStatus !== "pendiente") return false;
    if (statusFilter === "sin_recibo" && e.receiptStatus !== "faltante") return false;
    if (statusFilter === "listos" && (e.deliveryStatus === "enviado" || e.receiptStatus === "faltante")) return false;
    if (statusFilter === "enviados" && e.deliveryStatus !== "enviado") return false;
    return true;
  });

  const filteredTotal = filtered.reduce((acc, e) => acc + e.amount, 0);

  function toggleSelect(id: string) {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  return (
    <section className="space-y-4">
      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Gastos</h1>
          <p className="text-sm text-muted-foreground">{businessName} · {periodLabel(period)}</p>
        </div>
        <div className="text-right">
          <div className="text-xs text-muted-foreground">{filtered.length} registros</div>
          <div className="text-lg font-bold text-foreground">{formatMoney(filteredTotal, currency)}</div>
        </div>
      </div>

      <div className="space-y-2.5 rounded-xl border bg-card p-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar proveedor..."
            className="w-full rounded-lg border bg-background py-2 pl-9 pr-3 text-sm outline-none focus:border-primary"
          />
        </div>

        <PeriodPicker period={period} onChange={onPeriodChange} />

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="rounded-lg border bg-background px-2.5 py-1.5 text-xs font-medium outline-none focus:border-primary"
          >
            <option value="Todas">Todas las categorías</option>
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
            className="rounded-lg border bg-background px-2.5 py-1.5 text-xs font-medium outline-none focus:border-primary"
          >
            <option value="todos">Todos los estados</option>
            <option value="por_revisar">Por revisar</option>
            <option value="sin_recibo">Sin recibo</option>
            <option value="listos">Listos para enviar</option>
            <option value="enviados">Enviados</option>
          </select>

          <button
            type="button"
            onClick={() => setOnlyMine((v) => !v)}
            className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
              onlyMine ? "border-primary bg-brand-soft text-brand-soft-foreground" : "bg-background text-muted-foreground"
            }`}
          >
            Solo los míos
          </button>
        </div>
      </div>

      <div className="space-y-2.5">
        {filtered.length === 0 ? (
          <div className="rounded-xl border border-dashed bg-card p-8 text-center text-sm text-muted-foreground">
            No hay gastos que coincidan con estos filtros.
          </div>
        ) : (
          filtered.map((expense) => {
            const isSelected = selectedIds.includes(expense.id);
            const needsAttention = expense.receiptStatus === "faltante" || expense.reviewStatus === "pendiente";
            return (
              <div
                key={expense.id}
                className={`rounded-xl border p-3.5 transition-colors ${
                  needsAttention ? "border-primary/20 bg-brand-soft/45" : "bg-card"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-start gap-2.5">
                    {expense.deliveryStatus !== "enviado" && (
                      <button
                        type="button"
                        onClick={() => toggleSelect(expense.id)}
                        className="mt-0.5 text-primary"
                        aria-label={`Seleccionar ${expense.vendor}`}
                      >
                        {isSelected ? <CheckSquare className="h-4 w-4" /> : <Square className="h-4 w-4 text-muted-foreground" />}
                      </button>
                    )}
                    <button type="button" onClick={() => onEditExpense(expense)} className="text-left">
                      <div className="font-semibold text-foreground">{expense.vendor}</div>
                      <div className="text-xs text-muted-foreground">
                        {expense.category} · {expense.employeeName} · {expense.date}
                      </div>
                    </button>
                  </div>
                  <div className="text-right font-bold text-foreground">{formatMoney(expense.amount, currency)}</div>
                </div>

                <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap gap-1.5 text-[11px] font-medium">
                    <span
                      className={`rounded-md px-2 py-0.5 ${
                        expense.receiptStatus === "adjunto"
                          ? "bg-success-soft text-success"
                          : "bg-warning-soft text-warning"
                      }`}
                    >
                      {expense.receiptFileId
                        ? "Archivo adjunto"
                        : expense.receiptStatus === "adjunto"
                          ? "Con recibo"
                          : "Sin recibo"}
                    </span>
                    <span
                      className={`rounded-md px-2 py-0.5 ${
                        expense.reviewStatus === "aprobado"
                          ? "bg-secondary text-secondary-foreground"
                          : "bg-brand-soft text-brand-soft-foreground"
                      }`}
                    >
                      {expense.reviewStatus === "aprobado" ? "Aprobado" : "Por revisar"}
                    </span>
                    <span className="rounded-md bg-muted px-2 py-0.5 text-muted-foreground">
                      {expense.deliveryStatus === "enviado" ? "Enviado" : "Listo para enviar"}
                    </span>
                  </div>

                  {expense.reviewStatus === "pendiente" && (
                    <button
                      type="button"
                      onClick={() => onApproveExpense(expense.id)}
                      className="text-xs font-semibold text-primary hover:underline"
                    >
                      Aprobar
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      <button
        type="button"
        onClick={() => onPrepareShipment(selectedIds)}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3.5 text-sm font-semibold text-primary-foreground shadow-sm transition-opacity hover:opacity-95"
      >
        <Send className="h-4 w-4" />
        {selectedIds.length > 0
          ? `Preparar envío al contador (${selectedIds.length})`
          : "Ir a preparar envío al contador"}
      </button>
    </section>
  );
}