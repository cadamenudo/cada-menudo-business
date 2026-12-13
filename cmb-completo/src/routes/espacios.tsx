import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, LogOut } from "lucide-react";
import isotipoAsset from "@/assets/cada-menudo-isotipo.png.asset.json";
import businessLogoAsset from "@/assets/cada-menudo-logo-red.png.asset.json";
import personalLogoAsset from "@/assets/cada-menudo-personal-logo.png.asset.json";
import { readRememberedSpace, readUserName, rememberSpace, type Space } from "@/lib/space";

const TITLE = "Elige tu espacio — Cada Menudo";
const DESCRIPTION = "Entra a las finanzas de tu negocio o a tus finanzas personales con la misma cuenta.";

export const Route = createFileRoute("/espacios")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: SpacesPage,
});

function SpacesPage() {
  const [name, setName] = useState("");
  const [remember, setRemember] = useState(false);

  useEffect(() => {
    setName(readUserName());
    setRemember(readRememberedSpace() !== null);
  }, []);

  function choose(space: Space) {
    rememberSpace(remember ? space : null);
  }

  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center bg-background px-4 py-12">
      <div className="absolute inset-x-0 top-0 h-1.5 bg-brand-gradient" aria-hidden="true" />

      <div className="w-full max-w-3xl">
        <div className="flex flex-col items-center text-center">
          <img src={isotipoAsset.url} alt="Cada Menudo" width={759} height={713} className="h-14 w-auto object-contain" />
          <p className="mt-5 text-sm font-medium text-muted-foreground">{name ? `Hola, ${name}` : "Hola"}</p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-foreground">¿Qué quieres gestionar hoy?</h1>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          <Link
            to="/"
            onClick={() => choose("business")}
            className="group flex flex-col rounded-2xl border-2 border-border bg-card p-6 shadow-sm transition-colors hover:border-primary focus-visible:border-primary focus-visible:outline-hidden"
          >
            <div className="flex h-28 items-center justify-center rounded-xl bg-brand-soft px-6">
              <img src={businessLogoAsset.url} alt="Cada Menudo Business" className="max-h-20 w-auto object-contain" />
            </div>
            <div className="mt-5 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <h2 className="text-xl font-bold text-foreground">Mi negocio</h2>
                <p className="mt-0.5 text-sm text-muted-foreground">Gastos, recibos y entrega al contador</p>
              </div>
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground transition-transform group-hover:translate-x-0.5">
                <ArrowRight className="h-5 w-5" />
              </span>
            </div>
          </Link>

          <Link
            to="/personal"
            onClick={() => choose("personal")}
            className="group flex flex-col rounded-2xl border-2 border-border bg-card p-6 shadow-sm transition-colors hover:border-personal focus-visible:border-personal focus-visible:outline-hidden"
          >
            <div className="flex h-28 items-center justify-center rounded-xl bg-personal-soft px-6">
              <img src={personalLogoAsset.url} alt="Cada Menudo Personal" className="max-h-20 w-auto object-contain" />
            </div>
            <div className="mt-5 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <h2 className="text-xl font-bold text-foreground">Mis finanzas personales</h2>
                <p className="mt-0.5 text-sm text-muted-foreground">Tu dinero del día a día, aparte del negocio</p>
              </div>
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-personal text-personal-foreground transition-transform group-hover:translate-x-0.5">
                <ArrowRight className="h-5 w-5" />
              </span>
            </div>
          </Link>
        </div>

        <label className="mx-auto mt-6 flex w-fit cursor-pointer items-center gap-2.5 text-sm text-foreground">
          <input
            type="checkbox"
            checked={remember}
            onChange={(e) => setRemember(e.target.checked)}
            className="h-4 w-4 accent-(--personal)"
          />
          Entrar directo a este espacio la próxima vez
        </label>

        <p className="mt-3 text-center text-xs text-muted-foreground">
          Los datos de cada espacio se mantienen separados. Puedes cambiar de espacio cuando quieras sin cerrar sesión.
        </p>

        <div className="mt-8 flex justify-center">
          <Link
            to="/bienvenida"
            className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground"
          >
            <LogOut className="h-4 w-4" />
            Cerrar sesión
          </Link>
        </div>
      </div>
    </main>
  );
}
