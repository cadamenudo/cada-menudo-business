import { ArrowUpRight, Mail, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

const CONTACTS = [
  {
    label: "Mensaje",
    title: "Ayuda por WhatsApp",
    icon: MessageCircle,
    href: "https://api.whatsapp.com/send/?phone=17862027191&text=Hola+necesito+ayuda+con+Cada+Menudo&type=phone_number&app_absent=0",
  },
  {
    label: "Email",
    title: "tech@cadamenudo.com",
    icon: Mail,
    href: "mailto:tech@cadamenudo.com",
  },
];

export function ContactOptions({ variant = "icons" }: { variant?: "icons" | "cards" }) {
  if (variant === "cards") {
    return (
      <div className="grid gap-4 sm:grid-cols-2">
        {CONTACTS.map(({ label, title, icon: Icon, href }) => (
          <a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={label} title={title} className="group flex min-w-0 flex-col items-start rounded-2xl border bg-card p-6 text-left shadow-xs transition-colors hover:border-primary/40 hover:bg-brand-soft/30 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary">
            <div className="flex w-full items-center justify-between">
              <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-brand-gradient text-primary-foreground">
                <Icon className="h-7 w-7" strokeWidth={1.75} />
              </span>
              <ArrowUpRight className="h-5 w-5 text-muted-foreground transition-colors group-hover:text-primary" />
            </div>
            <span className="mt-5 text-lg font-bold text-foreground">{label}</span>
            <span className="mt-1 break-all text-sm text-muted-foreground">{label === "Mensaje" ? "Conversemos por WhatsApp" : title}</span>
            <span className="mt-6 text-sm font-semibold text-primary">{label === "Mensaje" ? "Abrir WhatsApp" : "Escribir un email"}</span>
          </a>
        ))}
      </div>
    );
  }
  return (
    <div className="mx-auto mt-6 grid max-w-64 grid-cols-2 gap-8">
      {CONTACTS.map(({ label, title, icon: Icon, href }) => (
        <div key={label} className="flex flex-col items-center gap-3">
          <Button asChild size="icon" className="h-20 w-20 rounded-full bg-brand-gradient text-primary-foreground shadow-sm transition-opacity hover:opacity-90 [&_svg]:size-8">
            <a href={href} target="_blank" rel="noopener noreferrer" aria-label={label} title={title}>
              <Icon strokeWidth={1.75} />
            </a>
          </Button>
          <span className="text-base font-semibold text-muted-foreground">{label}</span>
        </div>
      ))}
    </div>
  );
}