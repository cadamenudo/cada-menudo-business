import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import logoAsset from "@/assets/cada-menudo-isotipo.png.asset.json";

type AuthCardShellProps = {
  subtitle: string;
  children: ReactNode;
};

export function AuthCardShell({ subtitle, children }: AuthCardShellProps) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-background px-4 py-10">
      <div className="w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-8">
        <div className="mb-6 flex flex-col items-center text-center">
          <Link to="/bienvenida" aria-label="Ir a la bienvenida de Cada Menudo" className="flex flex-col items-center">
            <img src={logoAsset.url} alt="" className="h-16 w-auto object-contain" />
            <span className="mt-2 text-2xl font-bold tracking-tight text-foreground">Cada Menudo</span>
          </Link>
          <p className="mt-2 text-sm text-muted-foreground">{subtitle}</p>
        </div>
        {children}
      </div>
      <Link to="/espacios" className="mt-5 text-xs font-medium text-muted-foreground hover:text-primary">
        Explorar la plataforma sin iniciar sesión
      </Link>
    </main>
  );
}