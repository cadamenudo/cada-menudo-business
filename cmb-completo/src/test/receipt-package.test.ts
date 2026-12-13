import JSZip from "jszip";
import { describe, expect, it } from "vitest";
import type { Expense } from "@/data/store";
import { buildAccountantPackageZip, type StoredReceiptFile } from "@/lib/receipt-files";

describe("accountant ZIP package", () => {
  it("bundles resumen_gastos.csv and attached invoice files under comprobantes/", async () => {
    const expenses: Expense[] = [
      {
        id: "EXP-301",
        businessId: "biz-1",
        vendor: "Proveedor Norte",
        date: "2026-12-10",
        amount: 199.5,
        tax: 14.0,
        category: "Materiales",
        employeeName: "Angie (Dueña)",
        isMine: true,
        captureMethod: "archivo",
        receiptStatus: "adjunto",
        receiptName: "factura marzo.pdf",
        receiptFileId: "file-301",
        reviewStatus: "aprobado",
        deliveryStatus: "no_enviado",
      },
      {
        id: "EXP-302",
        businessId: "biz-1",
        vendor: "Shell",
        date: "2026-12-10",
        amount: 45.0,
        tax: 3.15,
        category: "Combustible",
        employeeName: "María",
        isMine: false,
        captureMethod: "voz",
        receiptStatus: "faltante",
        reviewStatus: "pendiente",
        deliveryStatus: "no_enviado",
      },
    ];

    const fakeFiles: Record<string, StoredReceiptFile> = {
      "file-301": {
        id: "file-301",
        name: "factura marzo.pdf",
        type: "application/pdf",
        size: 16,
        blob: new Blob(["%PDF-1.4 sample!"], { type: "application/pdf" }),
      },
    };

    const pkg = await buildAccountantPackageZip(
      "Angie Store",
      "Diciembre 2026",
      expenses,
      async (id) => fakeFiles[id] ?? null,
    );

    expect(pkg.filename).toBe("CadaMenudo_Angie_Store_Diciembre_2026.zip");
    expect(pkg.attachedCount).toBe(1);
    expect(pkg.missingFileCount).toBe(1);

    const buffer = await new Promise<ArrayBuffer>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as ArrayBuffer);
      reader.onerror = () => reject(reader.error);
      reader.readAsArrayBuffer(pkg.blob);
    });
    const zip = await JSZip.loadAsync(buffer);
    const csvEntry = zip.file("resumen_gastos.csv");
    const pdfEntry = zip.file("comprobantes/EXP-301_factura_marzo.pdf");

    expect(csvEntry).not.toBeNull();
    expect(pdfEntry).not.toBeNull();

    const csvText = await csvEntry!.async("string");
    expect(csvText).toContain("EXP-301");
    expect(csvText).toContain("comprobantes/EXP-301_factura_marzo.pdf");
    expect(csvText).toContain("SIN_ARCHIVO");

    const pdfText = await pdfEntry!.async("string");
    expect(pdfText).toBe("%PDF-1.4 sample!");
  });
});