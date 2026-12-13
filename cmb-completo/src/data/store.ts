export type ReceiptStatus = "adjunto" | "faltante";
export type ReviewStatus = "pendiente" | "aprobado" | "requiere_correccion";
export type DeliveryStatus = "no_enviado" | "enviado" | "error";
export type CaptureMethod = "foto" | "archivo" | "voz" | "manual";
export type MemberRole = "dueño" | "empleado" | "contador";

export interface Expense {
  id: string;
  businessId: string;
  vendor: string;
  date: string; // YYYY-MM-DD
  amount: number;
  tax: number;
  category: string;
  employeeName: string;
  isMine: boolean;
  captureMethod: CaptureMethod;
  receiptStatus: ReceiptStatus;
  receiptName?: string;
  receiptFileId?: string;
  reviewStatus: ReviewStatus;
  deliveryStatus: DeliveryStatus;
  shipmentId?: string;
  aiSuggested?: boolean;
  possibleDuplicate?: boolean;
}

export interface TeamMember {
  id: string;
  businessId: string;
  name: string;
  email: string;
  role: MemberRole;
  status: "activo" | "invitacion_pendiente" | "revocado";
}

export interface Shipment {
  id: string;
  code: string;
  businessId: string;
  period: string;
  recipient: string;
  sentAt: string;
  expenseIds: string[];
  total: number;
  attachedFilesCount?: number;
  status: "enviado" | "correccion";
}

export interface Business {
  id: string;
  name: string;
  role: MemberRole;
  currency: string;
  accountantName: string;
  accountantEmail: string;
  requireApproval: boolean;
}

export interface AppState {
  activeBusinessId: string;
  businesses: Business[];
  expenses: Expense[];
  members: TeamMember[];
  shipments: Shipment[];
  categories: string[];
}

export const CATEGORIES = [
  "Materiales",
  "Combustible",
  "Oficina",
  "Servicios",
  "Alimentos",
  "Otros",
];

export const CURRENCIES = [
  { code: "USD", label: "USD — Dólar estadounidense ($)" },
  { code: "MXN", label: "MXN — Peso mexicano ($)" },
  { code: "COP", label: "COP — Peso colombiano ($)" },
  { code: "EUR", label: "EUR — Euro (€)" },
  { code: "DOP", label: "DOP — Peso dominicano (RD$)" },
  { code: "CRC", label: "CRC — Colón costarricense (₡)" },
  { code: "PEN", label: "PEN — Sol peruano (S/)" },
  { code: "ARS", label: "ARS — Peso argentino ($)" },
  { code: "CLP", label: "CLP — Peso chileno ($)" },
  { code: "GTQ", label: "GTQ — Quetzal guatemalteco (Q)" },
];

const STORAGE_KEY = "cadamenudo_business_v1";

export const INITIAL_STATE: AppState = {
  activeBusinessId: "biz-1",
  categories: CATEGORIES,
  businesses: [
    {
      id: "biz-1",
      name: "Angie Store",
      role: "dueño",
      currency: "USD",
      accountantName: "Lic. Carlos Méndez",
      accountantEmail: "carlos.mendez@despachocontable.com",
      requireApproval: false,
    },
    {
      id: "biz-2",
      name: "Café del Parque",
      role: "dueño",
      currency: "USD",
      accountantName: "Despacho Ruiz & Asociados",
      accountantEmail: "recepcion@ruizcontadores.com",
      requireApproval: true,
    },
  ],
  expenses: [
    { id: "EXP-104", businessId: "biz-1", vendor: "Home Depot", date: "2026-12-01", amount: 420.5, tax: 29.44, category: "Materiales", employeeName: "Angie (Dueña)", isMine: true, captureMethod: "foto", receiptStatus: "adjunto", receiptName: "recibo_homedepot_104.jpg", reviewStatus: "aprobado", deliveryStatus: "no_enviado", aiSuggested: true },
    { id: "EXP-103", businessId: "biz-1", vendor: "Shell", date: "2026-12-01", amount: 82.4, tax: 5.77, category: "Combustible", employeeName: "María", isMine: false, captureMethod: "voz", receiptStatus: "faltante", reviewStatus: "pendiente", deliveryStatus: "no_enviado" },
    { id: "EXP-102", businessId: "biz-1", vendor: "Office Depot", date: "2026-11-30", amount: 124.3, tax: 8.7, category: "Oficina", employeeName: "María", isMine: false, captureMethod: "archivo", receiptStatus: "adjunto", receiptName: "factura_officedepot_102.pdf", reviewStatus: "pendiente", deliveryStatus: "no_enviado", aiSuggested: true },
    { id: "EXP-101", businessId: "biz-1", vendor: "Costco Business", date: "2026-11-28", amount: 2653.3, tax: 185.73, category: "Materiales", employeeName: "Angie (Dueña)", isMine: true, captureMethod: "foto", receiptStatus: "adjunto", receiptName: "recibo_costco_101.jpg", reviewStatus: "aprobado", deliveryStatus: "enviado", shipmentId: "ship-1", aiSuggested: true },
    { id: "EXP-201", businessId: "biz-2", vendor: "Tostadores Locales", date: "2026-12-01", amount: 310.0, tax: 21.7, category: "Alimentos", employeeName: "Angie (Dueña)", isMine: true, captureMethod: "foto", receiptStatus: "adjunto", receiptName: "factura_cafe_201.pdf", reviewStatus: "aprobado", deliveryStatus: "no_enviado", aiSuggested: true },
  ],
  members: [
    { id: "mem-1", businessId: "biz-1", name: "Angie", email: "angie@angiestore.com", role: "dueño", status: "activo" },
    { id: "mem-2", businessId: "biz-1", name: "María", email: "maria@angiestore.com", role: "empleado", status: "activo" },
    { id: "mem-3", businessId: "biz-1", name: "Luis", email: "luis@angiestore.com", role: "empleado", status: "invitacion_pendiente" },
    { id: "mem-4", businessId: "biz-2", name: "Angie", email: "angie@angiestore.com", role: "dueño", status: "activo" },
  ],
  shipments: [
    {
      id: "ship-1",
      code: "Envío #001",
      businessId: "biz-1",
      period: "Noviembre 2026",
      recipient: "carlos.mendez@despachocontable.com",
      sentAt: "01 dic 2026",
      expenseIds: ["EXP-101"],
      total: 2653.3,
      status: "enviado",
    },
  ],
};

export function loadState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_STATE;
    const parsed = JSON.parse(raw) as Partial<AppState>;
    const businesses = (parsed.businesses ?? INITIAL_STATE.businesses).map((b) => ({
      ...b,
      currency: b.currency ?? "USD",
    }));
    return { ...INITIAL_STATE, ...parsed, businesses, categories: parsed.categories ?? CATEGORIES };
  } catch {
    return INITIAL_STATE;
  }
}

export function saveState(state: AppState) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage quota errors
  }
}

export function formatMoney(value: number, currency = "USD") {
  return new Intl.NumberFormat("es-US", {
    style: "currency",
    currency,
  }).format(value);
}

export function downloadExpensesCsv(businessName: string, period: string, items: Expense[]) {
  const header = ["ID_Gasto", "Fecha", "Proveedor", "Categoria", "Importe", "Impuesto", "Empleado", "Comprobante", "Revision", "Entrega"];
  const rows = items.map((e) => [
    e.id,
    e.date,
    `"${e.vendor.replace(/"/g, '""')}"`,
    e.category,
    e.amount.toFixed(2),
    e.tax.toFixed(2),
    `"${e.employeeName}"`,
    e.receiptName ?? "SIN_RECIBO",
    e.reviewStatus,
    e.deliveryStatus,
  ]);
  const csv = [header.join(","), ...rows.map((r) => r.join(","))].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `CadaMenudo_${businessName.replace(/\s+/g, "_")}_${period.replace(/\s+/g, "_")}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}