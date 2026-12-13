import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { AuthCardShell } from "@/components/AuthCardShell";

export const Route = createFileRoute("/recuperar-contrasena")({
  head: () => ({
    meta: [
      { title: "Recuperar contraseña — Cada Menudo Business" },
      { name: "description", content: "Recupera el acceso a tu cuenta de Cada Menudo Business." },
      { property: "og:title", content: "Recuperar contraseña — Cada Menudo Business" },
      { property: "og:description", content: "Recupera el acceso a tu cuenta de Cada Menudo Business." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: RecoverPasswordPage,
});

function RecoverPasswordPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim() || !email.includes("@")) {
      setError("Escribe un correo válido para enviarte el enlace.");
      return;
    }
    setError("");
    setSent(true);
  }

  return (
    <AuthCardShell subtitle="Recuperar contraseña">
      <p className="mb-4 text-sm text-muted-foreground">
        Escribe tu correo y te enviamos un enlace para elegir una contraseña nueva.
      </p>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <label htmlFor="recover-email" className="block text-sm font-medium text-foreground">
            Correo
          </label>
          <input
            id="recover-email"
            type="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (sent) setSent(false);
            }}
            placeholder="tu@negocio.com"
            className="h-11 w-full rounded-xl border border-input bg-background px-3.5 text-sm outline-none focus:ring-2 focus:ring-ring"
          />
        </div>

        {error && <p className="text-xs font-medium text-destructive">{error}</p>}
        {sent && (
          <p className="rounded-xl bg-brand-soft px-3.5 py-2.5 text-xs font-medium text-brand-soft-foreground">
            Listo: si el correo está registrado, recibirás un enlace para elegir una contraseña nueva.
          </p>
        )}

        <button
          type="submit"
          className="h-11 w-full rounded-xl bg-brand-gradient text-sm font-semibold text-primary-foreground shadow-sm transition-opacity hover:opacity-95"
        >
          Enviar enlace
        </button>

        <p className="pt-1 text-center text-sm">
          <Link to="/login" className="font-medium text-primary hover:underline">
            Volver a iniciar sesión
          </Link>
        </p>
      </form>
    </AuthCardShell>
  );
}