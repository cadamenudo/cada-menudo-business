import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { ContactOptions } from "@/components/ContactOptions";
import {
  Tag,
  Send,
  HelpCircle,
  MessageCircle,
  ChevronRight,
  ArrowLeft,
  Plus,
  Trash2,
  ArrowLeftRight,
} from "lucide-react";

interface Props {
  categories: string[];
  onAddCategory: (name: string) => void;
  onDeleteCategory: (name: string) => void;
  onOpenAccountant: () => void;
}

export function MoreView({
  categories,
  onAddCategory,
  onDeleteCategory,
  onOpenAccountant,
}: Props) {
  const [subview, setSubview] = useState<"menu" | "categorias" | "ayuda" | "contacto">("menu");
  const [newCategory, setNewCategory] = useState("");

  function handleAddCategory(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = newCategory.trim();
    if (!trimmed || categories.some((c) => c.toLowerCase() === trimmed.toLowerCase())) return;
    onAddCategory(trimmed);
    setNewCategory("");
  }

  if (subview === "categorias") {
    return (
      <section className="space-y-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setSubview("menu")}
            className="flex h-9 w-9 items-center justify-center rounded-lg border bg-card hover:bg-muted"
            aria-label="Volver a Más"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <h1 className="text-2xl font-bold tracking-tight">Categorías</h1>
        </div>

        <form onSubmit={handleAddCategory} className="flex gap-2">
          <input
            value={newCategory}
            onChange={(e) => setNewCategory(e.target.value)}
            placeholder="Nueva categoría (ej. Publicidad)"
            className="flex-1 rounded-xl border bg-card px-3.5 py-2.5 text-sm outline-none focus:border-primary"
          />
          <button
            type="submit"
            className="flex items-center gap-1 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground"
          >
            <Plus className="h-4 w-4" />
            Agregar
          </button>
        </form>

        <div className="divide-y rounded-xl border bg-card">
          {categories.map((cat) => (
            <div key={cat} className="flex items-center justify-between px-4 py-3 text-sm">
              <span className="font-medium text-foreground">{cat}</span>
              {categories.length > 1 && (
                <button
                  type="button"
                  onClick={() => onDeleteCategory(cat)}
                  className="text-muted-foreground hover:text-destructive"
                  aria-label={`Eliminar ${cat}`}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              )}
            </div>
          ))}
        </div>
      </section>
    );
  }

  if (subview === "contacto") {
    return (
      <section className="mx-auto w-full max-w-3xl space-y-8">
        <div className="flex items-center gap-3">
          <button type="button" onClick={() => setSubview("menu")} className="flex h-9 w-9 items-center justify-center rounded-lg border bg-card hover:bg-muted" aria-label="Volver a Más">
            <ArrowLeft className="h-4 w-4" />
          </button>
          <h1 className="text-2xl font-bold tracking-tight">Escríbenos</h1>
        </div>
        <div className="space-y-7 sm:pt-6">
          <div className="text-center">
            <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Servicio al consumidor</p>
            <h2 className="mt-3 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">Estamos para ayudarte</h2>
            <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted-foreground">Elige cómo prefieres contactarnos para resolver tus dudas sobre Cada Menudo Business.</p>
          </div>
          <ContactOptions variant="cards" />
        </div>
      </section>
    );
  }

  if (subview === "ayuda") {
    return (
      <section className="space-y-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setSubview("menu")}
            className="flex h-9 w-9 items-center justify-center rounded-lg border bg-card hover:bg-muted"
            aria-label="Volver a Más"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <h1 className="text-2xl font-bold tracking-tight">Ayuda</h1>
        </div>

        <div className="space-y-3 rounded-xl border bg-card p-4 text-sm text-muted-foreground">
          <p className="font-semibold text-foreground">Flujo recomendado en CadaMenudo Business</p>
          <p>1. Registra cada gasto con foto, PDF, voz o manual usando el botón rojo +.</p>
          <p>2. Confirma o corrige los datos sugeridos por la IA antes de guardar.</p>
          <p>3. Cuando cierre el mes, entra a Enviar al contador y descarga o envía el paquete ordenado.</p>
        </div>
      </section>
    );
  }

  return (
    <section className="space-y-4">
      <h1 className="text-2xl font-bold tracking-tight">Más</h1>

      <div className="divide-y rounded-xl border bg-card">
        <button
          type="button"
          onClick={() => setSubview("categorias")}
          className="flex w-full items-center justify-between px-4 py-3.5 text-left text-sm font-medium hover:bg-muted/40"
        >
          <span className="flex items-center gap-3">
            <Tag className="h-4 w-4 text-muted-foreground" />
            Categorías
          </span>
          <ChevronRight className="h-4 w-4 text-muted-foreground" />
        </button>
        <button
          type="button"
          onClick={() => setSubview("ayuda")}
          className="flex w-full items-center justify-between px-4 py-3.5 text-left text-sm font-medium hover:bg-muted/40"
        >
          <span className="flex items-center gap-3">
            <HelpCircle className="h-4 w-4 text-muted-foreground" />
            Ayuda
          </span>
          <ChevronRight className="h-4 w-4 text-muted-foreground" />
        </button>
        <button
          type="button"
          onClick={() => setSubview("contacto")}
          className="flex w-full items-center justify-between px-4 py-3.5 text-left text-sm font-medium hover:bg-muted/40"
        >
          <span className="flex items-center gap-3">
            <MessageCircle className="h-4 w-4 text-muted-foreground" />
            Escríbenos
          </span>
          <ChevronRight className="h-4 w-4 text-muted-foreground" />
        </button>
        <button
          type="button"
          onClick={onOpenAccountant}
          className="flex w-full items-center justify-between px-4 py-3.5 text-left text-sm font-medium hover:bg-muted/40 lg:hidden"
        >
          <span className="flex items-center gap-3">
            <Send className="h-4 w-4 text-muted-foreground" />
            Enviar al contador
          </span>
          <ChevronRight className="h-4 w-4 text-muted-foreground" />
        </button>
      </div>

      <Link
        to="/espacios"
        className="flex w-full items-center justify-between rounded-xl border bg-card px-4 py-3.5 text-sm font-medium transition-colors hover:bg-muted/40"
      >
        <span className="flex items-center gap-3">
          <ArrowLeftRight className="h-4 w-4 text-muted-foreground" />
          Cambiar de espacio
        </span>
        <ChevronRight className="h-4 w-4 text-muted-foreground" />
      </Link>
    </section>
  );
}