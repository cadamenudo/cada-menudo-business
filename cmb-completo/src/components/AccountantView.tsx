import { useState } from "react";
import { Download, Send, History, RotateCcw, Paperclip, FileArchive, CheckCircle2 } from "lucide-react";
import { downloadExpensesCsv, formatMoney, type Business, type Expense, type Shipment } from "@/data/store";
import { buildAccountantPackageZip, downloadBlob } from "@/lib/receipt-files";
import { PeriodPicker } from "@/components/PeriodPicker";
import { isInPeriod, periodLabel, type Period } from "@/lib/period";

interface Props {
  business: Business;
  expenses: Expense[];
  period: Period;
  onPeriodChange: (period: Period) => void;
  shipments: Shipment[];
  preselectedIds?: string[];
  onEditAccountant: () => void;
  onSendToAccountant: (
    period: string,
    expenseIds: string[],
    isCorrection?: boolean,
    attachedFilesCount?: number,
  ) => void;
}

export function AccountantView({
  business,
  expenses,
  period: selectedPeriod,
  onPeriodChange,
  shipments,
  preselectedIds = [],
  onEditAccountant,
  onSendToAccountant,
}: Props) {
  const [subtab, setSubtab] = useState<"enviar" | "historial">("enviar");
  const period = periodLabel(selectedPeriod);
  const [expandedShipmentId, setExpandedShipmentId] = useState<string | null>(null);
  const [packaging, setPackaging] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const readyExpenses = expenses.filter(
    (e) =>
      e.deliveryStatus !== "enviado" &&
      isInPeriod(e.date, selectedPeriod) &&
      (preselectedIds.length === 0 || preselectedIds.includes(e.id)),
  );

  const withReceiptCount = readyExpenses.filter((e) => e.receiptStatus === "adjunto").length;
  const realFilesCount = readyExpenses.filter((e) => Boolean(e.receiptFileId)).length;
  const totalReady = readyExpenses.reduce((acc, e) => acc + e.amount, 0);

  async function handleDownloadZip(label: string, items: Expense[]) {
    if (items.length === 0 || packaging) return;
    setPackaging(true);
    setFeedback(null);
    try {
      const pkg = await buildAccountantPackageZip(business.name, label, items);
      downloadBlob(pkg.blob, pkg.filename);
      setFeedback(
        `Paquete ZIP descargado (${pkg.filename}) con el resumen CSV y ${pkg.attachedCount} factura(s)/recibo(s) adjunto(s).`,
      );
    } finally {
      setPackaging(false);
    }
  }

  async function handleSendAndDownload(label: string, items: Expense[], isCorrection = false) {
    if (items.length === 0 || packaging) return;
    setPackaging(true);
    setFeedback(null);
    try {
      const pkg = await buildAccountantPackageZip(business.name, label, items);
      downloadBlob(pkg.blob, pkg.filename);
      onSendToAccountant(
        label,
        items.map((e) => e.id),
        isCorrection,
        pkg.attachedCount,
      );
      setSubtab("historial");
      setFeedback(
        `Envío registrado y paquete ZIP descargado con ${pkg.attachedCount} comprobante(s) adjunto(s). Adjunta ese ZIP en tu correo para ${business.accountantEmail}.`,
      );
    } finally {
      setPackaging(false);
    }
  }

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold tracking-tight">
          {subtab === "enviar" ? "Enviar al contador" : "Historial de envíos"}
        </h1>
        <div className="flex rounded-lg border bg-card p-1 text-xs font-semibold">
          <button
            type="button"
            onClick={() => setSubtab("enviar")}
            className={`rounded-md px-3 py-1 transition-colors ${
              subtab === "enviar" ? "bg-primary text-primary-foreground" : "text-muted-foreground"
            }`}
          >
            Enviar
          </button>
          <button
            type="button"
            onClick={() => setSubtab("historial")}
            className={`rounded-md px-3 py-1 transition-colors ${
              subtab === "historial" ? "bg-primary text-primary-foreground" : "text-muted-foreground"
            }`}
          >
            Historial ({shipments.length})
          </button>
        </div>
      </div>

      {feedback && (
        <div className="flex items-start gap-2.5 rounded-xl border border-success/30 bg-success-soft p-3 text-xs text-foreground">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" />
          <span>{feedback}</span>
        </div>
      )}

      {subtab === "enviar" ? (
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-3 rounded-xl border bg-card p-4">
            <div className="min-w-0">
              <div className="text-xs font-medium text-muted-foreground">Se envía a</div>
              <div className="truncate font-semibold text-foreground">{business.accountantName}</div>
              <div className="truncate text-xs text-muted-foreground">{business.accountantEmail}</div>
            </div>
            <button
              type="button"
              onClick={onEditAccountant}
              className="shrink-0 text-xs font-semibold text-primary hover:underline"
            >
              Cambiar contador
            </button>
          </div>

          <div className="rounded-xl border bg-card p-4">
            <div className="mb-2 text-xs font-medium text-muted-foreground">
              Fechas de los gastos y facturas a enviar
            </div>
            <PeriodPicker period={selectedPeriod} onChange={onPeriodChange} />
          </div>

          <div className="rounded-xl bg-brand-soft p-4">
            <div className="font-semibold text-foreground">
              {readyExpenses.length} gastos listos · {period}
            </div>
            <div className="text-xs text-muted-foreground">
              {realFilesCount} archivo(s) real(es) para adjuntar en el ZIP
              {withReceiptCount > realFilesCount
                ? ` · ${withReceiptCount - realFilesCount} solo con referencia`
                : ""}
              {" · los ya enviados se excluyen para evitar duplicados"}
            </div>
          </div>

          {readyExpenses.length > 0 && (
            <div className="space-y-1.5 rounded-xl border bg-card p-3">
              <div className="text-xs font-semibold text-muted-foreground">Contenido del paquete</div>
              {readyExpenses.map((item) => (
                <div key={item.id} className="flex items-center justify-between gap-2 text-xs">
                  <div className="min-w-0 truncate">
                    <span className="font-medium text-foreground">{item.vendor}</span>
                    <span className="text-muted-foreground"> · {formatMoney(item.amount, business.currency)}</span>
                  </div>
                  <span
                    className={`inline-flex shrink-0 items-center gap-1 rounded-md px-2 py-0.5 font-medium ${
                      item.receiptFileId
                        ? "bg-success-soft text-success"
                        : "bg-warning-soft text-warning"
                    }`}
                  >
                    <Paperclip className="h-3 w-3" />
                    {item.receiptFileId ? item.receiptName ?? "Archivo listo" : "Sin archivo"}
                  </span>
                </div>
              ))}
            </div>
          )}

          <div className="rounded-xl border bg-card p-4">
            <div className="text-xs text-muted-foreground">Total del paquete</div>
            <div className="text-2xl font-bold text-foreground">{formatMoney(totalReady, business.currency)}</div>
          </div>

          <button
            type="button"
            disabled={readyExpenses.length === 0 || packaging}
            onClick={() => handleSendAndDownload(period, readyExpenses)}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3.5 text-sm font-semibold text-primary-foreground disabled:opacity-50"
          >
            <Send className="h-4 w-4" />
            {packaging ? "Empaquetando ZIP..." : "Enviar y descargar paquete (ZIP)"}
          </button>

          <button
            type="button"
            disabled={readyExpenses.length === 0 || packaging}
            onClick={() => handleDownloadZip(period, readyExpenses)}
            className="flex w-full items-center justify-center gap-2 rounded-xl border bg-card px-4 py-3 text-sm font-semibold text-foreground hover:bg-muted disabled:opacity-50"
          >
            <FileArchive className="h-4 w-4" />
            Descargar paquete con facturas (ZIP)
          </button>

          <button
            type="button"
            disabled={readyExpenses.length === 0}
            onClick={() => downloadExpensesCsv(business.name, period, readyExpenses)}
            className="flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2 text-xs font-medium text-muted-foreground hover:text-foreground disabled:opacity-50"
          >
            <Download className="h-4 w-4" />
            Descargar solo resumen (CSV)
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {shipments.length === 0 ? (
            <div className="rounded-xl border border-dashed bg-card p-8 text-center text-sm text-muted-foreground">
              Aún no has realizado envíos al contador para este negocio.
            </div>
          ) : (
            shipments.map((ship) => {
              const included = expenses.filter((e) => ship.expenseIds.includes(e.id));
              const isExpanded = expandedShipmentId === ship.id;
              return (
                <div key={ship.id} className="space-y-3 rounded-xl border bg-card p-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="font-bold text-foreground">{ship.code}</div>
                      <div className="text-xs text-muted-foreground">
                        {ship.expenseIds.length} gastos
                        {typeof ship.attachedFilesCount === "number"
                          ? ` · ${ship.attachedFilesCount} archivo(s)`
                          : ""}
                        {` · ${ship.sentAt} · ${ship.period}`}
                      </div>
                    </div>
                    <div className="font-bold text-foreground">{formatMoney(ship.total, business.currency)}</div>
                  </div>

                  <div className="rounded-lg bg-brand-soft px-3 py-2 text-xs">
                    <span className="font-semibold text-brand-soft-foreground">
                      Estado: {ship.status === "correccion" ? "corrección enviada" : "enviado"}
                    </span>
                    <span className="text-muted-foreground"> · No implica recepción confirmada</span>
                  </div>

                  {isExpanded && (
                    <div className="space-y-1.5 rounded-lg border bg-background p-2.5 text-xs">
                      {included.map((item) => (
                        <div key={item.id} className="flex justify-between">
                          <span>
                            {item.id} · {item.vendor}
                          </span>
                          <span className="font-semibold">{formatMoney(item.amount, business.currency)}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setExpandedShipmentId(isExpanded ? null : ship.id)}
                      className="flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold hover:bg-muted"
                    >
                      <History className="h-3.5 w-3.5" />
                      {isExpanded ? "Ocultar contenido" : "Ver contenido"}
                    </button>
                    <button
                      type="button"
                      disabled={packaging}
                      onClick={() => handleDownloadZip(ship.code, included)}
                      className="flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold hover:bg-muted disabled:opacity-50"
                    >
                      <FileArchive className="h-3.5 w-3.5" />
                      Descargar paquete (ZIP)
                    </button>
                    <button
                      type="button"
                      disabled={packaging}
                      onClick={() => handleSendAndDownload(ship.period, included, true)}
                      className="flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground disabled:opacity-50"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      Enviar corrección
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}
    </section>
  );
}