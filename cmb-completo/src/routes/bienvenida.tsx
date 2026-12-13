import { createFileRoute, Link } from "@tanstack/react-router";
import isotipoAsset from "@/assets/cada-menudo-isotipo.png.asset.json";

const TITLE = "Cada Menudo — Tus finanzas personales y las de tu negocio";
const DESCRIPTION = "Una cuenta y dos espacios separados: las finanzas de tu negocio y tus finanzas personales.";

export const Route = createFileRoute("/bienvenida")({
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
  component: WelcomePage,
});

function WelcomePage() {
  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-background px-6 py-12">
      <div className="absolute inset-x-0 top-0 h-1.5 bg-brand-gradient" aria-hidden="true" />

      <div className="flex w-full max-w-sm flex-col items-center text-center">
        <img
          src={isotipoAsset.url}
          alt=""
          width={759}
          height={713}
          fetchPriority="high"
          className="h-32 w-auto object-contain sm:h-36"
        />
        <h1 className="mt-6 text-4xl font-bold tracking-tight text-foreground">Cada Menudo</h1>
        <p className="mt-3 text-lg leading-snug text-foreground">
          Tus finanzas personales y las de tu negocio
        </p>

        <div className="mt-5 flex items-center gap-2 text-sm font-semibold">
          <span className="rounded-full bg-brand-soft px-3 py-1 text-primary">business</span>
          <span className="text-muted-foreground">+</span>
          <span className="rounded-full bg-personal-soft px-3 py-1 text-personal">personal</span>
        </div>
        <p className="mt-3 text-sm text-muted-foreground">Una cuenta. Dos espacios separados.</p>

        <div className="mt-9 flex w-full flex-col gap-3">
          <Link
            to="/registro"
            className="flex h-12 w-full items-center justify-center rounded-xl bg-brand-gradient text-base font-semibold text-primary-foreground shadow-sm transition-opacity hover:opacity-95"
          >
            Crear cuenta
          </Link>
          <Link
            to="/login"
            className="flex h-12 w-full items-center justify-center rounded-xl border border-border bg-card text-base font-semibold text-foreground transition-colors hover:bg-muted/50"
          >
            Ingresar
          </Link>
        </div>
      </div>
    </main>
  );
}
