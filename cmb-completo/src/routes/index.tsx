import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Home,
  ReceiptText,
  Plus,
  Building2,
  FileSpreadsheet,
  MoreHorizontal,
  ChevronDown,
  ArrowLeftRight,
  LogOut,
} from "lucide-react";
import logoAsset from "@/assets/cada-menudo-logo-red.png.asset.json";
import {
  INITIAL_STATE,
  formatMoney,
  loadState,
  saveState,
  type AppState,
  type Expense,
  type MemberRole,
} from "@/data/store";
import { RegisterExpenseFlow } from "@/components/RegisterExpenseFlow";
import { ExpensesView } from "@/components/ExpensesView";
import { BusinessTeamView } from "@/components/BusinessTeamView";
import { AccountantView } from "@/components/AccountantView";
import { PeriodPicker } from "@/components/PeriodPicker";
import { isInPeriod, monthPeriodOf, periodLabel, type Period } from "@/lib/period";
import { MoreView } from "@/components/MoreView";
import { UserMenu } from "@/components/UserMenu";
import { AccountView } from "@/components/AccountView";
import { readUserEmail, readUserName, saveUserEmail, saveUserName } from "@/lib/space";
import { deleteReceiptFile, saveReceiptFile } from "@/lib/receipt-files";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "CadaMenudo Business — Gastos y recibos para pequeños negocios" },
      {
        name: "description",
        content: "Registra gastos con IA, conserva recibos y entrega información organizada a tu contador.",
      },
      { property: "og:title", content: "CadaMenudo Business" },
      {
        property: "og:description",
        content: "Registra gastos con IA, conserva recibos y entrega información organizada a tu contador.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const ADD_BUSINESS_OPTION = "__add_business__";

type Tab = "inicio" | "gastos" | "registrar" | "negocios" | "mas" | "contador" | "perfil" | "suscripcion";

function Index() {
  const [state, setState] = useState<AppState>(INITIAL_STATE);
  const [hydrated, setHydrated] = useState(false);
  const [tab, setTab] = useState<Tab>("inicio");
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [expensesFilter, setExpensesFilter] = useState<"todos" | "por_revisar" | "sin_recibo" | "listos">("todos");
  const [preselectedShipmentIds, setPreselectedShipmentIds] = useState<string[]>([]);
  // Starts on "all" so the server and the first browser render agree; the visitor's current month is set after load.
  const [period, setPeriod] = useState<Period>({ kind: "all" });
  const [addBusinessOpen, setAddBusinessOpen] = useState(false);
  const [userName, setUserName] = useState("");
  const [userEmail, setUserEmail] = useState("");

  useEffect(() => {
    setState(loadState());
    setPeriod(monthPeriodOf(new Date()));
    setUserName(readUserName());
    setUserEmail(readUserEmail());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) saveState(state);
  }, [state, hydrated]);

  const activeBusiness =
    state.businesses.find((b) => b.id === state.activeBusinessId) ?? state.businesses[0]!;
  const allBizExpenses = state.expenses.filter((e) => e.businessId === activeBusiness.id);
  const bizExpenses = allBizExpenses.filter((e) => isInPeriod(e.date, period));
  const currentPeriodLabel = periodLabel(period);
  const bizShipments = state.shipments.filter((s) => s.businessId === activeBusiness.id);

  const monthTotal = bizExpenses.reduce((acc, e) => acc + e.amount, 0);
  const toReviewCount = bizExpenses.filter((e) => e.reviewStatus === "pendiente").length;
  const missingReceiptCount = bizExpenses.filter((e) => e.receiptStatus === "faltante").length;
  const readyCount = bizExpenses.filter((e) => e.deliveryStatus !== "enviado").length;
  const sentCount = bizExpenses.filter((e) => e.deliveryStatus === "enviado").length;

  const topCategories = Object.entries(
    bizExpenses.reduce<Record<string, number>>((acc, e) => {
      acc[e.category] = (acc[e.category] ?? 0) + e.amount;
      return acc;
    }, {}),
  )
    .sort((a, b) => b[1] - a[1])
    .slice(0, 2);
  const topCategoryMax = topCategories[0]?.[1] ?? 0;

  async function handleSaveExpense(
    data: Omit<Expense, "id">,
    existingId?: string,
    receiptFile?: File | null,
    removeReceiptFile = false,
  ) {
    const previousFileId = existingId
      ? state.expenses.find((e) => e.id === existingId)?.receiptFileId
      : undefined;
    let nextFileId = removeReceiptFile ? undefined : data.receiptFileId;

    if (receiptFile) {
      const newFileId = `rec-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      await saveReceiptFile(newFileId, receiptFile);
      nextFileId = newFileId;
      if (previousFileId) await deleteReceiptFile(previousFileId);
    } else if (removeReceiptFile && previousFileId) {
      await deleteReceiptFile(previousFileId);
    }

    const expenseToSave: Omit<Expense, "id"> = { ...data };
    if (nextFileId) {
      expenseToSave.receiptFileId = nextFileId;
    } else {
      delete expenseToSave.receiptFileId;
    }

    setState((prev) => {
      if (existingId) {
        return {
          ...prev,
          expenses: prev.expenses.map((e) => (e.id === existingId ? { ...expenseToSave, id: existingId } : e)),
        };
      }
      const nextId = `EXP-${105 + prev.expenses.length}`;
      return { ...prev, expenses: [{ ...expenseToSave, id: nextId }, ...prev.expenses] };
    });
    setEditingExpense(null);
    setTab("gastos");
  }

  function handleApproveExpense(id: string) {
    setState((prev) => ({
      ...prev,
      expenses: prev.expenses.map((e) => (e.id === id ? { ...e, reviewStatus: "aprobado" } : e)),
    }));
  }

  function handleSaveProfile(name: string, email: string) {
    saveUserName(name);
    saveUserEmail(email);
    setUserName(name);
    setUserEmail(email);
  }

  function handleBusinessSelect(value: string) {
    if (value === ADD_BUSINESS_OPTION) {
      setAddBusinessOpen(true);
      setTab("negocios");
      return;
    }
    setState((prev) => ({ ...prev, activeBusinessId: value }));
  }

  function handleAddBusiness(name: string) {
    const id = `biz-${Date.now()}`;
    setState((prev) => ({
      ...prev,
      activeBusinessId: id,
      businesses: [
        ...prev.businesses,
        { id, name, role: "dueño", currency: "USD", accountantName: "Sin asignar", accountantEmail: "contador@negocio.com", requireApproval: false },
      ],
      members: [
        ...prev.members,
        { id: `mem-${Date.now()}`, businessId: id, name: "Angie", email: "angie@negocio.com", role: "dueño", status: "activo" },
      ],
    }));
  }

  function handleInviteMember(name: string, email: string) {
    const role: MemberRole = "empleado";
    setState((prev) => ({
      ...prev,
      members: [
        ...prev.members,
        { id: `mem-${Date.now()}`, businessId: activeBusiness.id, name, email, role, status: "invitacion_pendiente" },
      ],
    }));
  }

  function handleRevokeMember(memberId: string) {
    setState((prev) => ({
      ...prev,
      members: prev.members.map((m) => (m.id === memberId ? { ...m, status: "revocado" } : m)),
    }));
  }

  function handleToggleApproval(businessId: string) {
    setState((prev) => ({
      ...prev,
      businesses: prev.businesses.map((b) =>
        b.id === businessId ? { ...b, requireApproval: !b.requireApproval } : b,
      ),
    }));
  }

  function handleUpdateAccountant(businessId: string, accountantName: string, accountantEmail: string) {
    setState((prev) => ({
      ...prev,
      businesses: prev.businesses.map((b) =>
        b.id === businessId ? { ...b, accountantName, accountantEmail } : b,
      ),
    }));
  }

  function handleUpdateCurrency(businessId: string, currency: string) {
    setState((prev) => ({
      ...prev,
      businesses: prev.businesses.map((b) => (b.id === businessId ? { ...b, currency } : b)),
    }));
  }

  function handleAddCategory(name: string) {
    setState((prev) => ({ ...prev, categories: [...prev.categories, name] }));
  }

  function handleDeleteCategory(name: string) {
    setState((prev) => ({ ...prev, categories: prev.categories.filter((c) => c !== name) }));
  }

  function handleSendToAccountant(
    period: string,
    expenseIds: string[],
    isCorrection = false,
    attachedFilesCount?: number,
  ) {
    if (expenseIds.length === 0) return;
    const included = state.expenses.filter((e) => expenseIds.includes(e.id));
    const total = included.reduce((acc, e) => acc + e.amount, 0);
    const code = `Envío #${String(state.shipments.length + 1).padStart(3, "0")}`;
    const shipId = `ship-${Date.now()}`;
    setState((prev) => ({
      ...prev,
      expenses: prev.expenses.map((e) =>
        expenseIds.includes(e.id) ? { ...e, deliveryStatus: "enviado", shipmentId: shipId } : e,
      ),
      shipments: [
        {
          id: shipId,
          code,
          businessId: activeBusiness.id,
          period,
          recipient: activeBusiness.accountantEmail,
          sentAt: "Hoy",
          expenseIds,
          total,
          ...(typeof attachedFilesCount === "number" ? { attachedFilesCount } : {}),
          status: isCorrection ? "correccion" : "enviado",
        },
        ...prev.shipments,
      ],
    }));
    setPreselectedShipmentIds([]);
  }

  return (
    <div className="min-h-screen bg-background lg:flex">
      {/* Desktop sidebar */}
      <aside className="hidden lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-72 lg:shrink-0 lg:flex-col lg:overflow-y-auto lg:border-r lg:bg-card lg:p-5">
        <img src={logoAsset.url} alt="CadaMenudo Business" className="w-full h-auto self-start object-contain" />

        <div className="relative mt-3">
          <label className="mb-1 block text-[11px] font-medium text-muted-foreground">Negocio activo</label>
          <select
            aria-label="Negocio activo escritorio"
            value={activeBusiness.id}
            onChange={(e) => handleBusinessSelect(e.target.value)}
            className="w-full appearance-none rounded-xl border bg-background py-2 pl-3 pr-8 text-sm font-semibold text-foreground outline-none focus:border-primary"
          >
            {state.businesses.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
            <option value={ADD_BUSINESS_OPTION}>+ Agregar negocio</option>
          </select>
          <ChevronDown className="pointer-events-none absolute right-2.5 top-8 h-4 w-4 text-muted-foreground" />
        </div>

        <button
          type="button"
          onClick={() => {
            setEditingExpense(null);
            setTab("registrar");
          }}
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground shadow-sm transition-opacity hover:opacity-95"
        >
          <Plus className="h-4 w-4" />
          Registrar gasto
        </button>

        <nav className="mt-5 space-y-1">
          {[
            { id: "inicio" as const, label: "Inicio", icon: Home },
            { id: "gastos" as const, label: "Gastos", icon: ReceiptText },
            { id: "contador" as const, label: "Enviar al contador", icon: FileSpreadsheet },
            { id: "negocios" as const, label: "Mi negocio", icon: Building2 },
            { id: "mas" as const, label: "Más", icon: MoreHorizontal },
          ].map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-1.5 text-sm font-semibold transition-colors ${
                  active
                    ? "bg-brand-soft text-primary"
                    : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                }`}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="mt-3 space-y-2.5">
          <div className="rounded-2xl bg-brand-soft p-3">
            <div className="text-[11px] font-medium text-brand-soft-foreground">Total · {currentPeriodLabel}</div>
            <div className="mt-0.5 text-xl font-bold tracking-tight text-foreground">
              {formatMoney(monthTotal, activeBusiness.currency)}
            </div>
            <div className="text-[11px] text-brand-soft-foreground">
              {bizExpenses.length} gastos · {activeBusiness.name}
            </div>
          </div>

          <div className="rounded-2xl border bg-background p-1.5">
            {[
              {
                label: "Por revisar",
                value: toReviewCount,
                dot: "bg-warning",
                go: () => {
                  setExpensesFilter("por_revisar");
                  setTab("gastos");
                },
              },
              {
                label: "Sin recibo",
                value: missingReceiptCount,
                dot: "bg-destructive",
                go: () => {
                  setExpensesFilter("sin_recibo");
                  setTab("gastos");
                },
              },
              {
                label: "Listos para enviar",
                value: readyCount,
                dot: "bg-success",
                go: () => setTab("contador"),
              },
            ].map((row) => (
              <button
                key={row.label}
                type="button"
                onClick={row.go}
                className="flex w-full items-center justify-between rounded-xl px-2.5 py-1.5 text-left text-xs font-medium text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground"
              >
                <span className="flex items-center gap-2">
                  <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${row.dot}`} />
                  {row.label}
                </span>
                <span className="font-bold text-foreground">{row.value}</span>
              </button>
            ))}
          </div>

          {topCategories.length > 0 && (
            <div className="rounded-2xl border bg-background p-3">
              <div className="text-[11px] font-semibold text-muted-foreground">En qué se va el dinero</div>
              <div className="mt-2 space-y-2">
                {topCategories.map(([name, total]) => (
                  <div key={name}>
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="truncate font-medium text-foreground">{name}</span>
                      <span className="ml-2 shrink-0 font-semibold text-muted-foreground">
                        {formatMoney(total, activeBusiness.currency)}
                      </span>
                    </div>
                    <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full bg-primary"
                        style={{
                          width: `${topCategoryMax ? Math.max(8, Math.round((total / topCategoryMax) * 100)) : 0}%`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="mt-auto border-t pt-3 text-xs text-muted-foreground">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0 truncate font-semibold text-foreground">{activeBusiness.name}</div>
            <Link to="/espacios" className="inline-flex shrink-0 items-center gap-1 font-semibold text-primary hover:underline">
              <ArrowLeftRight className="h-3.5 w-3.5" />
              Cambiar de espacio
            </Link>
          </div>
          <div>Moneda: {activeBusiness.currency} · Rol: Dueño</div>
        </div>
      </aside>

      <div className="flex-1">
        {/* Mobile header */}
        <header className="sticky top-0 z-20 border-b bg-card/95 backdrop-blur lg:hidden">
          <div className="mx-auto flex max-w-lg items-center gap-2 px-4 py-3">
            <img src={logoAsset.url} alt="CadaMenudo Business" className="mr-auto h-12 w-auto object-contain" />
            <div className="relative">
              <select
                aria-label="Negocio activo"
                value={activeBusiness.id}
                onChange={(e) => handleBusinessSelect(e.target.value)}
                className="appearance-none rounded-lg border bg-background py-1.5 pl-3 pr-8 text-xs font-semibold text-foreground outline-none focus:border-primary"
              >
                {state.businesses.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
                <option value={ADD_BUSINESS_OPTION}>+ Agregar negocio</option>
              </select>
              <ChevronDown className="pointer-events-none absolute right-2 top-2 h-3.5 w-3.5 text-muted-foreground" />
            </div>
            <UserMenu
              compact
              name={userName}
              email={userEmail}
              onOpenProfile={() => setTab("perfil")}
              onOpenSubscription={() => setTab("suscripcion")}
            />
          </div>
        </header>

        {/* Desktop top bar */}
        <div className="hidden items-center justify-end gap-2 border-b bg-card px-10 py-2.5 lg:flex">
          <UserMenu
            name={userName}
            email={userEmail}
            onOpenProfile={() => setTab("perfil")}
            onOpenSubscription={() => setTab("suscripcion")}
          />
          <Link
            to="/bienvenida"
            className="inline-flex items-center gap-1.5 rounded-full border px-3 py-2 text-sm font-semibold text-foreground transition-colors hover:bg-muted"
          >
            <LogOut className="h-4 w-4" />
            Salir
          </Link>
        </div>

        <main className="mx-auto max-w-lg px-4 py-5 lg:max-w-6xl lg:px-10 lg:py-8">
        {tab === "inicio" && (
          <section className="space-y-5">
            <div>
              <h1 className="text-2xl font-bold tracking-tight lg:text-3xl">Inicio</h1>
              <p className="hidden text-sm text-muted-foreground lg:block">
                Resumen de {activeBusiness.name} · {currentPeriodLabel}
              </p>
            </div>

            <PeriodPicker period={period} onChange={setPeriod} />

            <div className="grid gap-3 lg:grid-cols-3">
              <div className="rounded-2xl bg-brand-soft p-5">
                <div className="text-xs font-medium text-brand-soft-foreground">Total registrado</div>
                <div className="mt-1 text-3xl font-bold tracking-tight text-foreground">
                  {formatMoney(monthTotal, activeBusiness.currency)}
                </div>
                <div className="mt-0.5 text-xs text-brand-soft-foreground">
                  {bizExpenses.length} gastos · {activeBusiness.name}
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setExpensesFilter(toReviewCount > 0 ? "por_revisar" : "sin_recibo");
                  setTab("gastos");
                }}
                className="rounded-xl border bg-card p-4 text-left transition-colors hover:border-primary/40"
              >
                <div className="text-xs font-medium text-muted-foreground">Pendientes</div>
                <div className="mt-1 font-semibold text-foreground">
                  {toReviewCount} por revisar · {missingReceiptCount} sin recibo
                </div>
                <div className="mt-0.5 text-xs text-muted-foreground">Requieren tu atención</div>
              </button>

              <button
                type="button"
                onClick={() => setTab("contador")}
                className="rounded-xl border bg-card p-4 text-left transition-colors hover:border-primary/40"
              >
                <div className="text-xs font-medium text-muted-foreground">Entrega al contador</div>
                <div className="mt-1 font-semibold text-foreground">{readyCount} listos para enviar</div>
                <div className="mt-0.5 text-xs text-muted-foreground">{sentCount} enviados anteriormente</div>
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                setEditingExpense(null);
                setTab("registrar");
              }}
              className="w-full rounded-xl bg-primary p-4 text-left text-primary-foreground shadow-sm transition-opacity hover:opacity-95 lg:hidden"
            >
              <div className="text-base font-bold">+ Registrar gasto</div>
              <div className="text-xs opacity-90">Foto, PDF, voz o manual</div>
            </button>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-muted-foreground">Últimos gastos</h2>
                <button
                  type="button"
                  onClick={() => {
                    setExpensesFilter("todos");
                    setTab("gastos");
                  }}
                  className="text-xs font-semibold text-primary hover:underline"
                >
                  Ver todos
                </button>
              </div>
              {bizExpenses.length === 0 && (
                <div className="rounded-xl border border-dashed bg-card p-6 text-center text-sm text-muted-foreground">
                  No hay gastos en {currentPeriodLabel}.
                </div>
              )}
              {bizExpenses.slice(0, 3).map((e) => (
                <button
                  key={e.id}
                  type="button"
                  onClick={() => {
                    setEditingExpense(e);
                    setTab("registrar");
                  }}
                  className="flex w-full items-center justify-between rounded-xl border bg-card px-4 py-3 text-left hover:border-primary/30"
                >
                  <div>
                    <div className="text-sm font-semibold text-foreground">{e.vendor}</div>
                    <div className="text-xs text-muted-foreground">
                      {e.category} · {e.receiptStatus === "adjunto" ? "Con recibo" : "Sin recibo"}
                    </div>
                  </div>
                  <div className="font-bold text-foreground">{formatMoney(e.amount, activeBusiness.currency)}</div>
                </button>
              ))}
            </div>
          </section>
        )}

        {tab === "gastos" && (
          <ExpensesView
            businessName={activeBusiness.name}
            currency={activeBusiness.currency}
            categories={state.categories}
            expenses={bizExpenses}
            period={period}
            onPeriodChange={setPeriod}
            initialFilter={expensesFilter}
            onEditExpense={(e) => {
              setEditingExpense(e);
              setTab("registrar");
            }}
            onApproveExpense={handleApproveExpense}
            onPrepareShipment={(ids) => {
              setPreselectedShipmentIds(ids);
              setTab("contador");
            }}
          />
        )}

        {tab === "registrar" && (
          <RegisterExpenseFlow
            businessId={activeBusiness.id}
            businessName={activeBusiness.name}
            currency={activeBusiness.currency}
            categories={state.categories}
            existingExpenses={state.expenses}
            editingExpense={editingExpense}
            onSave={handleSaveExpense}
            onCancel={() => {
              setEditingExpense(null);
              setTab("inicio");
            }}
          />
        )}

        {tab === "negocios" && (
          <BusinessTeamView
            businesses={state.businesses}
            activeBusiness={activeBusiness}
            members={state.members}
            addBusinessOpen={addBusinessOpen}
            onAddBusinessOpenChange={setAddBusinessOpen}
            onSelectBusiness={handleBusinessSelect}
            onAddBusiness={handleAddBusiness}
            onUpdateAccountant={handleUpdateAccountant}
            onUpdateCurrency={handleUpdateCurrency}
            onToggleApproval={handleToggleApproval}
            onInviteMember={handleInviteMember}
            onRevokeMember={handleRevokeMember}
            onGoToAccountant={() => setTab("contador")}
          />
        )}

        {tab === "contador" && (
          <AccountantView
            business={activeBusiness}
            expenses={allBizExpenses}
            period={period}
            onPeriodChange={setPeriod}
            shipments={bizShipments}
            preselectedIds={preselectedShipmentIds}
            onEditAccountant={() => setTab("negocios")}
            onSendToAccountant={handleSendToAccountant}
          />
        )}

        {(tab === "perfil" || tab === "suscripcion") && (
          <AccountView
            key={`${userName}|${userEmail}`}
            section={tab}
            name={userName}
            email={userEmail}
            onSectionChange={setTab}
            onSaveProfile={handleSaveProfile}
          />
        )}

        {tab === "mas" && (
          <MoreView
            categories={state.categories}
            onAddCategory={handleAddCategory}
            onDeleteCategory={handleDeleteCategory}
            onOpenAccountant={() => setTab("contador")}
          />
        )}
        </main>
      </div>

      {/* Mobile bottom nav */}
      <nav className="fixed bottom-0 left-0 right-0 z-30 border-t bg-card/95 backdrop-blur lg:hidden">
        <div className="mx-auto grid max-w-lg grid-cols-5 items-center px-2 py-2">
          {[
            { id: "inicio" as const, label: "Inicio", icon: Home },
            { id: "gastos" as const, label: "Gastos", icon: ReceiptText },
            { id: "registrar" as const, label: "Registrar", icon: Plus, primary: true },
            { id: "negocios" as const, label: "Mi negocio", icon: Building2 },
            { id: "mas" as const, label: "Más", icon: MoreHorizontal },
          ].map((item) => {
            const Icon = item.icon;
            const active = tab === item.id || (item.id === "mas" && tab === "contador");
            if (item.primary) {
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setEditingExpense(null);
                    setTab("registrar");
                  }}
                  aria-label="Registrar gasto"
                  className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-md transition-transform active:scale-95"
                >
                  <Icon className="h-5 w-5" />
                </button>
              );
            }
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`flex flex-col items-center gap-0.5 py-1 text-[11px] font-semibold transition-colors ${
                  active ? "text-primary" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <Icon className="h-5 w-5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
