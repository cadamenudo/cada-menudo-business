import { useEffect, useRef, useState } from "react";
import {
  Camera,
  FileUp,
  Mic,
  PenLine,
  AlertTriangle,
  Paperclip,
  ArrowLeft,
  Check,
  FileText,
  ExternalLink,
} from "lucide-react";
import { type CaptureMethod, type Expense } from "@/data/store";
import {
  MAX_RECEIPT_SIZE_BYTES,
  formatFileSize,
  getReceiptFile,
  type StoredReceiptFile,
} from "@/lib/receipt-files";

interface Props {
  businessId: string;
  businessName: string;
  currency: string;
  categories: string[];
  existingExpenses: Expense[];
  editingExpense?: Expense | null;
  onSave: (
    expense: Omit<Expense, "id">,
    existingId?: string,
    receiptFile?: File | null,
    removeReceiptFile?: boolean,
  ) => void | Promise<void>;
  onCancel: () => void;
}

const AI_PRESETS: Record<CaptureMethod, { vendor: string; amount: string; tax: string; category: string; receipt?: string }> = {
  foto: { vendor: "Home Depot", amount: "420.50", tax: "29.44", category: "Materiales" },
  archivo: { vendor: "Office Depot", amount: "156.80", tax: "10.98", category: "Oficina" },
  voz: { vendor: "Shell", amount: "64.00", tax: "4.48", category: "Combustible" },
  manual: { vendor: "", amount: "", tax: "0.00", category: "Materiales" },
};

export function RegisterExpenseFlow({
  businessId,
  businessName,
  currency,
  categories,
  existingExpenses,
  editingExpense,
  onSave,
  onCancel,
}: Props) {
  const [step, setStep] = useState<"method" | "review">(editingExpense ? "review" : "method");
  const [method, setMethod] = useState<CaptureMethod>(editingExpense?.captureMethod ?? "foto");
  const [vendor, setVendor] = useState(editingExpense?.vendor ?? "");
  const [date, setDate] = useState(editingExpense?.date ?? "2026-12-01");
  const [amount, setAmount] = useState(editingExpense ? String(editingExpense.amount) : "");
  const [tax, setTax] = useState(editingExpense ? String(editingExpense.tax) : "0");
  const [category, setCategory] = useState(editingExpense?.category ?? "Materiales");
  const [receiptName, setReceiptName] = useState<string | undefined>(editingExpense?.receiptName);
  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const [storedFile, setStoredFile] = useState<StoredReceiptFile | null>(null);
  const [removedReceiptFile, setRemovedReceiptFile] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [error, setError] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const pendingMethodRef = useRef<CaptureMethod | null>(null);

  useEffect(() => {
    let cancelled = false;
    if (editingExpense?.receiptFileId) {
      getReceiptFile(editingExpense.receiptFileId).then((file) => {
        if (!cancelled) setStoredFile(file);
      });
    } else {
      setStoredFile(null);
    }
    return () => {
      cancelled = true;
    };
  }, [editingExpense?.receiptFileId]);

  const activeBlob = pendingFile ?? (!removedReceiptFile ? storedFile?.blob ?? null : null);
  const activeFileType = pendingFile?.type ?? (!removedReceiptFile ? storedFile?.type ?? "" : "");
  const activeFileSize = pendingFile?.size ?? (!removedReceiptFile ? storedFile?.size ?? null : null);
  const hasRealFile = Boolean(activeBlob);

  useEffect(() => {
    if (!activeBlob) {
      setPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(activeBlob);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [activeBlob]);

  function chooseMethod(m: CaptureMethod) {
    if (m === "foto") {
      pendingMethodRef.current = "foto";
      cameraInputRef.current?.click();
      return;
    }
    if (m === "archivo") {
      pendingMethodRef.current = "archivo";
      fileInputRef.current?.click();
      return;
    }
    setMethod(m);
    const preset = AI_PRESETS[m];
    setVendor(preset.vendor);
    setAmount(preset.amount);
    setTax(preset.tax);
    setCategory(preset.category);
    setReceiptName(preset.receipt);
    setError("");
    setStep("review");
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) {
      pendingMethodRef.current = null;
      return;
    }
    if (file.size > MAX_RECEIPT_SIZE_BYTES) {
      setError("El archivo supera el límite de 15 MB.");
      pendingMethodRef.current = null;
      return;
    }
    const triggeredMethod = pendingMethodRef.current;
    pendingMethodRef.current = null;
    setPendingFile(file);
    setRemovedReceiptFile(false);
    setReceiptName(file.name);
    setError("");

    if (triggeredMethod && step === "method") {
      const preset = AI_PRESETS[triggeredMethod];
      setMethod(triggeredMethod);
      setVendor(preset.vendor);
      setAmount(preset.amount);
      setTax(preset.tax);
      setCategory(preset.category);
      setStep("review");
    }
  }

  function handleRemoveReceipt() {
    setPendingFile(null);
    setReceiptName(undefined);
    setRemovedReceiptFile(true);
  }

  const numericAmount = Number.parseFloat(amount);
  const possibleDuplicate =
    !editingExpense &&
    vendor.trim().length > 0 &&
    Number.isFinite(numericAmount) &&
    existingExpenses.some(
      (e) =>
        e.businessId === businessId &&
        e.vendor.toLowerCase() === vendor.trim().toLowerCase() &&
        Math.abs(e.amount - numericAmount) < 0.01,
    );

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!vendor.trim()) {
      setError("Indica el nombre del proveedor.");
      return;
    }
    const parsedAmount = Number.parseFloat(amount);
    const parsedTax = Number.parseFloat(tax || "0");
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      setError("Ingresa un importe mayor a 0.");
      return;
    }
    if (!Number.isFinite(parsedTax) || parsedTax < 0) {
      setError("El impuesto no puede ser negativo.");
      return;
    }

    onSave(
      {
        businessId,
        vendor: vendor.trim(),
        date,
        amount: parsedAmount,
        tax: parsedTax,
        category,
        employeeName: editingExpense?.employeeName ?? "Angie (Dueña)",
        isMine: editingExpense?.isMine ?? true,
        captureMethod: method,
        receiptStatus: receiptName ? "adjunto" : "faltante",
        ...(receiptName ? { receiptName } : {}),
        ...(!removedReceiptFile && editingExpense?.receiptFileId
          ? { receiptFileId: editingExpense.receiptFileId }
          : {}),
        reviewStatus: editingExpense?.reviewStatus ?? "aprobado",
        deliveryStatus: editingExpense?.deliveryStatus ?? "no_enviado",
        ...(editingExpense?.shipmentId ? { shipmentId: editingExpense.shipmentId } : {}),
        aiSuggested: method !== "manual",
        possibleDuplicate,
      },
      editingExpense?.id,
      pendingFile,
      removedReceiptFile,
    );
  }

  const hiddenFileInputs = (
    <>
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*,.pdf,application/pdf"
        onChange={handleFileChange}
        className="hidden"
        aria-label="Subir factura o recibo"
      />
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handleFileChange}
        className="hidden"
        aria-label="Tomar foto de recibo"
      />
    </>
  );

  if (step === "method") {
    return (
      <section className="space-y-4">
        {hiddenFileInputs}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Registrar gasto</h1>
            <p className="text-sm text-muted-foreground">
              Negocio activo: <span className="font-semibold text-foreground">{businessName}</span>
            </p>
          </div>
        </div>

        <div className="grid gap-3">
          {[
            { id: "foto" as const, title: "Tomar foto", desc: "Leer recibo con IA", icon: Camera },
            { id: "archivo" as const, title: "Subir recibo o factura", desc: "Imagen o PDF desde tu dispositivo", icon: FileUp },
            { id: "voz" as const, title: "Dictar gasto", desc: "Describe el gasto con tu voz", icon: Mic },
            { id: "manual" as const, title: "Registro manual", desc: "Introduce los datos directamente", icon: PenLine },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => chooseMethod(item.id)}
                className="flex items-center gap-4 rounded-xl border bg-card p-4 text-left transition-colors hover:border-primary/40 hover:bg-brand-soft/40"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-primary">
                  <Icon className="h-5 w-5" />
                </span>
                <div>
                  <div className="font-semibold text-foreground">{item.title}</div>
                  <div className="text-sm text-muted-foreground">{item.desc}</div>
                </div>
              </button>
            );
          })}
        </div>

        {error && <p className="text-xs font-medium text-destructive">{error}</p>}

        <button
          type="button"
          onClick={onCancel}
          className="w-full rounded-xl bg-brand-soft px-4 py-3 text-left transition-colors hover:bg-brand-soft/80"
        >
          <div className="font-semibold text-brand-soft-foreground">Cancelar</div>
          <div className="text-xs text-muted-foreground">Volver al inicio</div>
        </button>
      </section>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {hiddenFileInputs}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => (editingExpense ? onCancel() : setStep("method"))}
          className="flex h-9 w-9 items-center justify-center rounded-lg border bg-card hover:bg-muted"
          aria-label="Volver"
        >
          <ArrowLeft className="h-4 w-4" />
        </button>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Revisar gasto</h1>
          <p className="text-xs text-muted-foreground">
            {businessName} · {method === "manual" ? "Entrada manual" : "Sugerido por IA · editable"}
          </p>
        </div>
      </div>

      <div className="space-y-3 rounded-xl bg-brand-soft p-3.5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            {hasRealFile && activeFileType.startsWith("image/") && previewUrl ? (
              <img
                src={previewUrl}
                alt={receiptName ?? "Comprobante"}
                className="h-11 w-11 shrink-0 rounded-lg border bg-card object-cover"
              />
            ) : hasRealFile ? (
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border bg-card text-primary">
                <FileText className="h-5 w-5" />
              </span>
            ) : (
              <Paperclip className="h-4 w-4 shrink-0 text-primary" />
            )}
            <div className="min-w-0">
              <div className="text-sm font-semibold text-foreground">
                {hasRealFile
                  ? "Comprobante listo para enviar"
                  : receiptName
                    ? "Referencia sin archivo cargado"
                    : "Sin recibo adjunto"}
              </div>
              <div className="truncate text-xs text-muted-foreground">
                {receiptName
                  ? activeFileSize !== null
                    ? `${receiptName} · ${formatFileSize(activeFileSize)}`
                    : `${receiptName} · sube el PDF o foto para adjuntarlo al paquete`
                  : "Sube una foto o PDF (máx. 15 MB) para incluirlo al contador"}
              </div>
            </div>
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-1.5">
            {hasRealFile && previewUrl && (
              <a
                href={previewUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 rounded-lg border bg-card px-2.5 py-1.5 text-xs font-medium text-foreground hover:bg-muted"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                Ver
              </a>
            )}
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="rounded-lg border bg-card px-3 py-1.5 text-xs font-medium text-foreground hover:bg-muted"
            >
              {hasRealFile ? "Cambiar" : "Subir archivo"}
            </button>
            {receiptName && (
              <button
                type="button"
                onClick={handleRemoveReceipt}
                className="rounded-lg border bg-card px-2.5 py-1.5 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-destructive"
              >
                Quitar
              </button>
            )}
          </div>
        </div>
      </div>

      {possibleDuplicate && (
        <div className="flex items-start gap-3 rounded-xl border border-warning/40 bg-warning-soft p-3.5 text-sm">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-warning" />
          <div>
            <div className="font-semibold text-foreground">Posible duplicado</div>
            <div className="text-xs text-muted-foreground">
              Ya existe un gasto de {vendor} por ${numericAmount.toFixed(2)} en {businessName}. Revisa antes de confirmar.
            </div>
          </div>
        </div>
      )}

      <div className="space-y-3 rounded-xl border bg-card p-4">
        <label className="block space-y-1">
          <span className="text-xs font-medium text-muted-foreground">Proveedor</span>
          <input
            value={vendor}
            onChange={(e) => setVendor(e.target.value)}
            placeholder="Ej. Home Depot"
            className="w-full rounded-lg border bg-background px-3 py-2 text-sm outline-none focus:border-primary"
          />
        </label>

        <div className="grid grid-cols-2 gap-3">
          <label className="block space-y-1">
            <span className="text-xs font-medium text-muted-foreground">Fecha</span>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full rounded-lg border bg-background px-3 py-2 text-sm outline-none focus:border-primary"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-xs font-medium text-muted-foreground">Categoría</span>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-lg border bg-background px-3 py-2 text-sm outline-none focus:border-primary"
            >
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <label className="block space-y-1">
            <span className="text-xs font-medium text-muted-foreground">Importe ({currency})</span>
            <input
              type="number"
              step="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.00"
              className="w-full rounded-lg border bg-background px-3 py-2 text-sm outline-none focus:border-primary"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-xs font-medium text-muted-foreground">Impuesto (revisar)</span>
            <input
              type="number"
              step="0.01"
              value={tax}
              onChange={(e) => setTax(e.target.value)}
              placeholder="0.00"
              className="w-full rounded-lg border bg-background px-3 py-2 text-sm outline-none focus:border-primary"
            />
          </label>
        </div>

        {error && <p className="text-xs font-medium text-destructive">{error}</p>}
      </div>

      <button
        type="submit"
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3.5 text-sm font-semibold text-primary-foreground shadow-sm transition-opacity hover:opacity-95"
      >
        <Check className="h-4 w-4" />
        {editingExpense ? "Guardar cambios" : "Confirmar gasto"}
      </button>
    </form>
  );
}