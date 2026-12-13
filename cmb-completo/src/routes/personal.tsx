import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowLeftRight,
  ExternalLink,
  BarChart3,
  Coins,
  Home,
  List,
  PieChart,
  PiggyBank,
  ShoppingBag,
  SquarePlay,
  TrendingUp,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import personalLogoAsset from "@/assets/cada-menudo-personal-logo.png.asset.json";
import { PersonalInsightsPanel } from "@/components/PersonalInsightsPanel";
import { PERSONAL_APP_URL, readUserName } from "@/lib/space";

const TITLE = "Mis finanzas personales — Cada Menudo Personal";
const DESCRIPTION = "Tu espacio de finanzas personales en Cada Menudo, separado de las finanzas de tu negocio.";

export const Route = createFileRoute("/personal")({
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
  component: PersonalPage,
});

// Sample figures, taken from the Personal app screenshot, until the real app is connected.
const SUMMARY: { label: string; amount: string; icon: LucideIcon }[] = [
  { label: "Ingresos", amount: "$50,780.29", icon: TrendingUp },
  { label: "Gastos", amount: "$36,404.38", icon: ShoppingBag },
  { label: "Ahorros", amount: "$5,000.00", icon: PiggyBank },
];

const SECTIONS: { label: string; hint?: string; icon: LucideIcon }[] = [
  { label: "Registrar", hint: "nueva transacción", icon: Wallet },
  { label: "Transacciones", icon: List },
  { label: "Gráficos", icon: PieChart },
  { label: "Metas", icon: BarChart3 },
  { label: "Videos", icon: SquarePlay },
  { label: "Categorías", icon: Coins },
];

const BOTTOM_NAV: { label: string; icon: LucideIcon }[] = [
  { label: "Inicio", icon: Home },
  { label: "Transacciones", icon: List },
  { label: "Registrar", icon: Wallet },
  { label: "Metas", icon: BarChart3 },
  { label: "Gráficos", icon: PieChart },
];

function PersonalPage() {
  const [name, setName] = useState("");

  useEffect(() => {
    setName(readUserName());
  }, []);

  const firstName = name.split(" ")[0] ?? "";

  return (
    <div className="min-h-screen bg-background pb-6">
      <header className="bg-personal pb-12 text-personal-foreground">
        <div className="mx-auto grid max-w-3xl grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-4 py-4">
          <div className="flex min-w-0 items-center gap-3">
            <span className="shrink-0 rounded-xl bg-card px-2.5 py-1.5">
              <img
                src={personalLogoAsset.url}
                alt="Cada Menudo Personal"
                width={1012}
                height={483}
                className="h-9 w-auto object-contain"
              />
            </span>
            {name && (
              <span className="flex min-w-0 items-center gap-2">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-success text-sm font-bold text-personal-foreground">
                  {name.charAt(0).toUpperCase()}
                </span>
                <span className="hidden truncate text-sm font-medium sm:block">{name}</span>
              </span>
            )}
          </div>
          <Link
            to="/espacios"
            className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-card px-3.5 py-2 text-sm font-semibold text-personal transition-opacity hover:opacity-90"
          >
            <ArrowLeftRight className="h-4 w-4" />
            Cambiar de espacio
          </Link>
        </div>
      </header>

      <main className="mx-auto -mt-9 max-w-3xl px-4">
        <div className="grid grid-cols-3 gap-2 rounded-2xl border bg-card p-3 shadow-sm sm:p-4">
          {SUMMARY.map(({ label, amount, icon: Icon }) => (
            <div key={label} className="flex min-w-0 flex-col gap-1 sm:flex-row sm:items-center sm:gap-3">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-personal-soft text-personal">
                <Icon className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <div className="text-xs text-muted-foreground">{label}</div>
                <div className="truncate text-sm font-semibold text-foreground sm:text-base">{amount}</div>
              </div>
            </div>
          ))}
        </div>

        <h1 className="mt-7 text-3xl font-bold tracking-tight text-foreground">
          {firstName ? `¡Hola, ${firstName}!` : "¡Hola!"}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">¿A dónde quieres ir hoy?</p>

        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
          {SECTIONS.map(({ label, hint, icon: Icon }) => (
            <a
              key={label}
              href={PERSONAL_APP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="flex aspect-[5/4] flex-col items-center justify-center rounded-2xl border bg-card p-4 text-center text-personal shadow-sm transition-colors hover:bg-personal-soft"
            >
              <Icon className="h-12 w-12" strokeWidth={1.75} />
              <span className="mt-3 text-lg font-bold leading-tight">{label}</span>
              {hint && <span className="text-xs font-semibold">{hint}</span>}
            </a>
          ))}
        </div>

        <PersonalInsightsPanel />

        <div className="mt-6 rounded-xl bg-personal-soft px-4 py-4 text-center">
          <a
            href={PERSONAL_APP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-xl bg-personal px-4 py-2.5 text-sm font-semibold text-personal-foreground transition-opacity hover:opacity-90"
          >
            Abrir Cada Menudo Personal
            <ExternalLink className="h-4 w-4" />
          </a>
          <p className="mt-2 text-xs text-foreground">
            Las secciones abren cadamenudo.com en otra pestaña. Las cifras de esta pantalla son de ejemplo.
          </p>
        </div>
      </main>

      <nav
        aria-label="Navegación de Personal"
        className="fixed inset-x-0 bottom-0 z-20 flex items-center justify-around bg-personal py-3 text-personal-foreground sm:hidden"
      >
        {BOTTOM_NAV.map(({ label, icon: Icon }) => (
          <a
            key={label}
            href={PERSONAL_APP_URL}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={label}
            className="flex h-10 w-10 items-center justify-center"
          >
            <Icon className="h-6 w-6" />
          </a>
        ))}
      </nav>
    </div>
  );
}
