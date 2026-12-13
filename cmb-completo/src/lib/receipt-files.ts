import JSZip from "jszip";
import type { Expense } from "@/data/store";

export interface StoredReceiptFile {
  id: string;
  name: string;
  type: string;
  size: number;
  blob: Blob;
}

const DB_NAME = "cadamenudo_receipt_files_v1";
const STORE_NAME = "files";
export const MAX_RECEIPT_SIZE_BYTES = 15 * 1024 * 1024; // 15 MB

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === "undefined") {
      reject(new Error("IndexedDB no está disponible en este navegador."));
      return;
    }
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: "id" });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("Error abriendo almacenamiento de recibos."));
  });
}

export async function saveReceiptFile(id: string, file: File): Promise<StoredReceiptFile> {
  const db = await openDb();
  const record: StoredReceiptFile = {
    id,
    name: file.name,
    type: file.type || "application/octet-stream",
    size: file.size,
    blob: file,
  };
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readwrite");
    tx.objectStore(STORE_NAME).put(record);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error ?? new Error("No se pudo guardar el comprobante."));
  });
  db.close();
  return record;
}

export async function getReceiptFile(id: string): Promise<StoredReceiptFile | null> {
  try {
    const db = await openDb();
    const record = await new Promise<StoredReceiptFile | null>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readonly");
      const req = tx.objectStore(STORE_NAME).get(id);
      req.onsuccess = () => resolve((req.result as StoredReceiptFile | undefined) ?? null);
      req.onerror = () => reject(req.error ?? new Error("No se pudo leer el comprobante."));
    });
    db.close();
    return record;
  } catch {
    return null;
  }
}

export async function deleteReceiptFile(id: string): Promise<void> {
  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      tx.objectStore(STORE_NAME).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error ?? new Error("No se pudo eliminar el comprobante."));
    });
    db.close();
  } catch {
    // ignore deletion errors
  }
}

export function sanitizeFileName(name: string): string {
  const cleaned = name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9._-]+/g, "_")
    .replace(/^_+|_+$/g, "");
  return cleaned || "comprobante";
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function buildExpensesCsv(
  items: Expense[],
  zipPathsByExpenseId: Record<string, string> = {},
): string {
  const header = [
    "ID_Gasto",
    "Fecha",
    "Proveedor",
    "Categoria",
    "Importe",
    "Impuesto",
    "Empleado",
    "Comprobante",
    "Archivo_Adjunto",
    "Revision",
    "Entrega",
  ];
  const rows = items.map((e) => {
    const zipPath = zipPathsByExpenseId[e.id];
    const fileCol = zipPath ?? (e.receiptName ? "SOLO_REFERENCIA" : "SIN_ARCHIVO");
    return [
      e.id,
      e.date,
      `"${e.vendor.replace(/"/g, '""')}"`,
      `"${e.category.replace(/"/g, '""')}"`,
      e.amount.toFixed(2),
      e.tax.toFixed(2),
      `"${e.employeeName.replace(/"/g, '""')}"`,
      `"${(e.receiptName ?? "SIN_RECIBO").replace(/"/g, '""')}"`,
      `"${fileCol.replace(/"/g, '""')}"`,
      e.reviewStatus,
      e.deliveryStatus,
    ];
  });
  return [header.join(","), ...rows.map((r) => r.join(","))].join("\n");
}

export async function buildAccountantPackageZip(
  businessName: string,
  period: string,
  items: Expense[],
  loadFile: (fileId: string) => Promise<StoredReceiptFile | null> = getReceiptFile,
): Promise<{ blob: Blob; filename: string; attachedCount: number; missingFileCount: number }> {
  const zip = new JSZip();
  const receiptsFolder = zip.folder("comprobantes");
  const zipPathsByExpenseId: Record<string, string> = {};
  let attachedCount = 0;

  for (const item of items) {
    if (!item.receiptFileId) continue;
    const stored = await loadFile(item.receiptFileId);
    if (!stored) continue;
    const safeName = `${sanitizeFileName(item.id)}_${sanitizeFileName(stored.name)}`;
    receiptsFolder?.file(safeName, stored.blob);
    zipPathsByExpenseId[item.id] = `comprobantes/${safeName}`;
    attachedCount += 1;
  }

  const csv = buildExpensesCsv(items, zipPathsByExpenseId);
  zip.file("resumen_gastos.csv", `\uFEFF${csv}`);

  const blob = await zip.generateAsync({ type: "blob" });
  const filename = `CadaMenudo_${sanitizeFileName(businessName)}_${sanitizeFileName(period)}.zip`;
  return {
    blob,
    filename,
    attachedCount,
    missingFileCount: items.length - attachedCount,
  };
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}