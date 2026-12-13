import { useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Eye, EyeOff } from "lucide-react";
import { entryPathAfterLogin, readRememberedSpace } from "@/lib/space";
import { saveUserEmail } from "@/lib/space";
import { AuthCardShell } from "@/components/AuthCardShell";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Iniciar sesión — Cada Menudo Business" },
      { name: "description", content: "Inicia sesión en Cada Menudo Business para llevar tus gastos en orden." },
      { property: "og:title", content: "Iniciar sesión — Cada Menudo Business" },
      { property: "og:description", content: "Inicia sesión en Cada Menudo Business para llevar tus gastos en orden." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: LoginPage,
});

function LoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = email.trim();
    if (trimmed && !trimmed.includes("@")) {
      setError("Escribe un correo válido.");
      return;
    }
    setError("");
    if (trimmed) saveUserEmail(trimmed);
    navigate({ to: entryPathAfterLogin(readRememberedSpace()) });
  }

  return (
    <AuthCardShell subtitle="Tus finanzas personales y las de tu negocio">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <label htmlFor="login-email" className="block text-sm font-medium text-foreground">
            Correo
          </label>
          <input
            id="login-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="tu@negocio.com"
            className="h-11 w-full rounded-xl border border-input bg-background px-3.5 text-sm outline-none focus:ring-2 focus:ring-ring"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="login-password" className="block text-sm font-medium text-foreground">
            Contraseña
          </label>
          <div className="relative">
            <input
              id="login-password"
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="h-11 w-full rounded-xl border border-input bg-background pl-3.5 pr-10 text-sm outline-none focus:ring-2 focus:ring-ring"
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? "Ocultar contraseña" : "Ver contraseña"}
              className="absolute inset-y-0 right-0 flex items-center px-3 text-muted-foreground hover:text-foreground"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {error && <p className="text-xs font-medium text-destructive">{error}</p>}

        <button
          type="submit"
          className="h-11 w-full rounded-xl bg-brand-gradient text-sm font-semibold text-primary-foreground shadow-sm transition-opacity hover:opacity-95"
        >
          Entrar
        </button>

        <div className="flex flex-col items-center gap-2.5 pt-1 text-sm">
          <Link to="/recuperar-contrasena" className="font-medium text-primary hover:underline">
            ¿Olvidaste tu contraseña?
          </Link>
          <Link to="/registro" className="font-medium text-primary hover:underline">
            Crear una cuenta
          </Link>
        </div>
      </form>
    </AuthCardShell>
  );
}