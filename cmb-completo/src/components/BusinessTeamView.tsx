import { useState } from "react";
import { Check, Plus, Send, UserPlus } from "lucide-react";
import { CURRENCIES, type Business, type TeamMember } from "@/data/store";

interface Props {
  businesses: Business[];
  activeBusiness: Business;
  members: TeamMember[];
  addBusinessOpen: boolean;
  onAddBusinessOpenChange: (open: boolean) => void;
  onSelectBusiness: (id: string) => void;
  onAddBusiness: (name: string) => void;
  onUpdateAccountant: (businessId: string, name: string, email: string) => void;
  onUpdateCurrency: (businessId: string, currency: string) => void;
  onToggleApproval: (businessId: string) => void;
  onInviteMember: (name: string, email: string) => void;
  onRevokeMember: (memberId: string) => void;
  onGoToAccountant: () => void;
}

const inputClass =
  "w-full rounded-lg border bg-background px-3 py-2 text-sm outline-none focus:border-primary";

export function BusinessTeamView({
  businesses,
  activeBusiness,
  members,
  addBusinessOpen,
  onAddBusinessOpenChange,
  onSelectBusiness,
  onAddBusiness,
  onUpdateAccountant,
  onUpdateCurrency,
  onToggleApproval,
  onInviteMember,
  onRevokeMember,
  onGoToAccountant,
}: Props) {
  const [newBizName, setNewBizName] = useState("");
  const [showInvite, setShowInvite] = useState(false);
  const [invName, setInvName] = useState("");
  const [invEmail, setInvEmail] = useState("");
  const [editingAccountant, setEditingAccountant] = useState(false);
  const [accName, setAccName] = useState(activeBusiness.accountantName);
  const [accEmail, setAccEmail] = useState(activeBusiness.accountantEmail);

  const bizMembers = members.filter((m) => m.businessId === activeBusiness.id);

  function handleAddBiz(e: React.FormEvent) {
    e.preventDefault();
    if (!newBizName.trim()) return;
    onAddBusiness(newBizName.trim());
    setNewBizName("");
    setEditingAccountant(false);
    onAddBusinessOpenChange(false);
  }

  function handleInvite(e: React.FormEvent) {
    e.preventDefault();
    if (!invName.trim() || !invEmail.trim()) return;
    onInviteMember(invName.trim(), invEmail.trim());
    setInvName("");
    setInvEmail("");
    setShowInvite(false);
  }

  function handleSaveAccountant(e: React.FormEvent) {
    e.preventDefault();
    if (!accName.trim() || !accEmail.trim()) return;
    onUpdateAccountant(activeBusiness.id, accName.trim(), accEmail.trim());
    setEditingAccountant(false);
  }

  return (
    <section className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Mi negocio</h1>
        <p className="text-sm text-muted-foreground">
          Equipo, contador y ajustes de {activeBusiness.name}
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-2 lg:items-start">
        {/* Negocios */}
        <div className="space-y-2.5 rounded-xl border bg-card p-4">
          <h2 className="text-sm font-semibold text-foreground">Mis negocios</h2>
          {businesses.map((biz) => {
            const isActive = biz.id === activeBusiness.id;
            return (
              <button
                key={biz.id}
                type="button"
                onClick={() => {
                  setEditingAccountant(false);
                  onSelectBusiness(biz.id);
                }}
                className={`flex w-full items-center justify-between rounded-lg border px-3 py-2.5 text-left transition-colors ${
                  isActive ? "border-primary/30 bg-brand-soft" : "bg-background hover:bg-muted/50"
                }`}
              >
                <div className="min-w-0">
                  <div className="truncate text-sm font-semibold text-foreground">{biz.name}</div>
                  <div className="text-xs text-muted-foreground">
                    {isActive ? "Negocio activo" : "Tocar para cambiar"}
                  </div>
                </div>
                {isActive && <Check className="h-4 w-4 shrink-0 text-primary" />}
              </button>
            );
          })}

          {addBusinessOpen ? (
            <form onSubmit={handleAddBiz} className="space-y-2 pt-1">
              <input
                autoFocus
                value={newBizName}
                onChange={(e) => setNewBizName(e.target.value)}
                placeholder="Nombre del nuevo negocio"
                aria-label="Nombre del nuevo negocio"
                className={inputClass}
              />
              <div className="flex gap-2">
                <button type="submit" className="flex-1 rounded-lg bg-primary py-2 text-xs font-semibold text-primary-foreground">
                  Crear negocio
                </button>
                <button
                  type="button"
                  onClick={() => onAddBusinessOpenChange(false)}
                  className="rounded-lg border px-3 py-2 text-xs font-medium"
                >
                  Cancelar
                </button>
              </div>
            </form>
          ) : (
            <button
              type="button"
              onClick={() => onAddBusinessOpenChange(true)}
              className="flex w-full items-center justify-center gap-2 rounded-lg border border-dashed px-3 py-2.5 text-sm font-semibold text-primary hover:bg-brand-soft"
            >
              <Plus className="h-4 w-4" />
              Agregar otro negocio
            </button>
          )}
        </div>

        {/* Contador */}
        <div className="space-y-2.5 rounded-xl border bg-card p-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-foreground">Contador</h2>
            {!editingAccountant && (
              <button
                type="button"
                onClick={() => {
                  setAccName(activeBusiness.accountantName);
                  setAccEmail(activeBusiness.accountantEmail);
                  setEditingAccountant(true);
                }}
                className="text-xs font-semibold text-primary hover:underline"
              >
                Editar
              </button>
            )}
          </div>
          {editingAccountant ? (
            <form onSubmit={handleSaveAccountant} className="space-y-2">
              <input
                value={accName}
                onChange={(e) => setAccName(e.target.value)}
                placeholder="Nombre del contador o despacho"
                aria-label="Nombre del contador o despacho"
                className={inputClass}
              />
              <input
                type="email"
                value={accEmail}
                onChange={(e) => setAccEmail(e.target.value)}
                placeholder="Correo del contador"
                aria-label="Correo del contador"
                className={inputClass}
              />
              <div className="flex gap-2">
                <button type="submit" className="flex-1 rounded-lg bg-primary py-2 text-xs font-semibold text-primary-foreground">
                  Guardar
                </button>
                <button
                  type="button"
                  onClick={() => setEditingAccountant(false)}
                  className="rounded-lg border px-3 py-2 text-xs font-medium"
                >
                  Cancelar
                </button>
              </div>
            </form>
          ) : (
            <div>
              <div className="font-semibold text-foreground">{activeBusiness.accountantName}</div>
              <div className="text-xs text-muted-foreground">{activeBusiness.accountantEmail}</div>
            </div>
          )}
          <button
            type="button"
            onClick={onGoToAccountant}
            className="flex w-full items-center justify-center gap-2 rounded-lg border px-3 py-2.5 text-sm font-semibold text-foreground hover:bg-muted"
          >
            <Send className="h-4 w-4" />
            Enviar gastos al contador
          </button>
        </div>

        {/* Equipo */}
        <div className="space-y-2.5 rounded-xl border bg-card p-4">
          <h2 className="text-sm font-semibold text-foreground">
            Equipo ({bizMembers.filter((m) => m.status !== "revocado").length})
          </h2>
          {bizMembers.map((member) => (
            <div key={member.id} className="flex items-center justify-between gap-2 rounded-lg border bg-background px-3 py-2.5">
              <div className="min-w-0">
                <div className="truncate text-sm font-semibold text-foreground">
                  {member.name} · <span className="capitalize">{member.role}</span>
                </div>
                <div className="truncate text-xs text-muted-foreground">
                  {member.status === "activo"
                    ? member.role === "dueño"
                      ? "Administra gastos y accesos"
                      : "Registra y consulta sus gastos"
                    : member.status === "invitacion_pendiente"
                      ? `Invitación pendiente (${member.email})`
                      : "Acceso revocado"}
                </div>
              </div>
              {member.role !== "dueño" && member.status !== "revocado" && (
                <button
                  type="button"
                  onClick={() => onRevokeMember(member.id)}
                  className="shrink-0 text-xs font-semibold text-destructive hover:underline"
                >
                  Revocar
                </button>
              )}
            </div>
          ))}

          {showInvite ? (
            <form onSubmit={handleInvite} className="space-y-2 pt-1">
              <input
                value={invName}
                onChange={(e) => setInvName(e.target.value)}
                placeholder="Nombre"
                aria-label="Nombre del empleado"
                className={inputClass}
              />
              <input
                type="email"
                value={invEmail}
                onChange={(e) => setInvEmail(e.target.value)}
                placeholder="Correo electrónico"
                aria-label="Correo del empleado"
                className={inputClass}
              />
              <div className="flex gap-2">
                <button type="submit" className="flex-1 rounded-lg bg-primary py-2 text-xs font-semibold text-primary-foreground">
                  Enviar invitación
                </button>
                <button type="button" onClick={() => setShowInvite(false)} className="rounded-lg border px-3 py-2 text-xs font-medium">
                  Cancelar
                </button>
              </div>
            </form>
          ) : (
            <button
              type="button"
              onClick={() => setShowInvite(true)}
              className="flex w-full items-center justify-center gap-2 rounded-lg border border-dashed px-3 py-2.5 text-sm font-semibold text-primary hover:bg-brand-soft"
            >
              <UserPlus className="h-4 w-4" />
              Invitar empleado
            </button>
          )}
        </div>

        {/* Ajustes */}
        <div className="space-y-3 rounded-xl border bg-card p-4">
          <h2 className="text-sm font-semibold text-foreground">Ajustes del negocio</h2>
          <label className="block space-y-1">
            <span className="text-xs font-medium text-muted-foreground">Moneda</span>
            <select
              value={activeBusiness.currency}
              onChange={(e) => onUpdateCurrency(activeBusiness.id, e.target.value)}
              className={inputClass}
            >
              {CURRENCIES.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.label}
                </option>
              ))}
            </select>
          </label>

          <div className="flex items-center justify-between gap-3 border-t pt-3">
            <div>
              <div className="text-sm font-semibold text-foreground">Aprobación de gastos</div>
              <div className="text-xs text-muted-foreground">
                {activeBusiness.requireApproval
                  ? "El dueño revisa cada gasto antes de enviarlo"
                  : "Opcional · desactivada"}
              </div>
            </div>
            <button
              type="button"
              onClick={() => onToggleApproval(activeBusiness.id)}
              className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                activeBusiness.requireApproval
                  ? "bg-primary text-primary-foreground"
                  : "border bg-background text-foreground"
              }`}
            >
              {activeBusiness.requireApproval ? "Activa" : "Activar"}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
