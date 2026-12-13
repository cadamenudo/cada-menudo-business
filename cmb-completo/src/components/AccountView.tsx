import { useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { userInitials } from "@/components/UserMenu";

interface Props {
  section: "perfil" | "suscripcion";
  name: string;
  email: string;
  onSectionChange: (section: "perfil" | "suscripcion") => void;
  onSaveProfile: (name: string, email: string) => void;
}

const inputClass =
  "w-full rounded-lg border bg-background px-3 py-2 text-sm outline-none focus:border-primary";

export function AccountView({ section, name, email, onSectionChange, onSaveProfile }: Props) {
  const [draftName, setDraftName] = useState(name);
  const [draftEmail, setDraftEmail] = useState(email);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!draftName.trim()) {
      setError("Escribe tu nombre.");
      return;
    }
    if (draftEmail.trim() && !draftEmail.includes("@")) {
      setError("Revisa el correo electrónico.");
      return;
    }
    setError("");
    onSaveProfile(draftName.trim(), draftEmail.trim());
    setSaved(true);
  }

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold tracking-tight">Mi cuenta</h1>
        <div className="flex rounded-lg border bg-card p-1 text-xs font-semibold">
          {(
            [
              { id: "perfil", label: "Perfil" },
              { id: "suscripcion", label: "Suscripción" },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onSectionChange(item.id)}
              className={`rounded-md px-3 py-1 transition-colors ${
                section === item.id ? "bg-primary text-primary-foreground" : "text-muted-foreground"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {section === "perfil" ? (
        <form onSubmit={handleSubmit} className="max-w-xl space-y-3 rounded-xl border bg-card p-4">
          <div className="flex items-center gap-3">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary text-base font-bold text-primary-foreground">
              {userInitials(draftName)}
            </span>
            <div className="min-w-0">
              <div className="truncate font-semibold text-foreground">{name || "Mi cuenta"}</div>
              <div className="truncate text-xs text-muted-foreground">{email || "Sin correo registrado"}</div>
            </div>
          </div>
          <label className="block space-y-1">
            <span className="text-xs font-medium text-muted-foreground">Nombre</span>
            <input
              value={draftName}
              onChange={(e) => {
                setDraftName(e.target.value);
                setSaved(false);
              }}
              className={inputClass}
            />
          </label>
          <label className="block space-y-1">
            <span className="text-xs font-medium text-muted-foreground">Correo electrónico</span>
            <input
              type="email"
              value={draftEmail}
              onChange={(e) => {
                setDraftEmail(e.target.value);
                setSaved(false);
              }}
              className={inputClass}
            />
          </label>
          {error && <p className="text-xs font-medium text-destructive">{error}</p>}
          {saved && (
            <p className="flex items-center gap-1.5 text-xs font-medium text-success">
              <CheckCircle2 className="h-4 w-4" />
              Perfil guardado
            </p>
          )}
          <button type="submit" className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground">
            Guardar cambios
          </button>
        </form>
      ) : (
        <div className="max-w-xl space-y-3 rounded-xl border bg-card p-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="text-xs font-medium text-muted-foreground">Plan actual</div>
              <div className="text-lg font-bold text-foreground">Cada Menudo Business</div>
            </div>
            <span className="shrink-0 rounded-full bg-success-soft px-2.5 py-1 text-xs font-semibold text-success">
              Activa
            </span>
          </div>
          <p className="border-t pt-3 text-sm text-muted-foreground">
            Aquí aparecerán el precio de tu plan, la fecha del próximo cobro y la forma de pago.
          </p>
        </div>
      )}
    </section>
  );
}
