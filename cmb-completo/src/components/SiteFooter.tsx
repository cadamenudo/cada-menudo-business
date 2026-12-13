import { useLocation } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { ContactOptions } from "@/components/ContactOptions";

export function SiteFooter() {
  const isBusiness = useLocation({ select: (location) => location.pathname === "/" });
  return (
    <footer className={`site-footer border-t border-border bg-card px-5 text-center ${isBusiness ? "pb-24 pt-4 lg:py-4" : "pb-24 pt-8 sm:pb-10"}`} aria-label={isBusiness ? "Información legal" : "Ayuda y servicio al consumidor"}>
      {!isBusiness && (
        <>
          <h2 className="text-2xl font-bold text-foreground">¿Necesitas ayuda?</h2>
          <p className="mt-2 text-base text-muted-foreground">Servicio al consumidor</p>
          <ContactOptions />
        </>
      )}
      <div className={`flex items-center justify-center gap-4 ${isBusiness ? "text-xs" : "mt-7 text-base"}`}>
        <Button variant="link" disabled title="Enlace oficial pendiente" className={`h-auto p-0 disabled:opacity-100 ${isBusiness ? "text-xs font-medium text-muted-foreground" : "text-base font-semibold text-brand-gradient"}`}>Términos</Button>
        <span aria-hidden="true" className="text-border">•</span>
        <Button variant="link" disabled title="Enlace oficial pendiente" className={`h-auto p-0 disabled:opacity-100 ${isBusiness ? "text-xs font-medium text-muted-foreground" : "text-base font-semibold text-brand-gradient"}`}>Privacidad</Button>
      </div>
    </footer>
  );
}