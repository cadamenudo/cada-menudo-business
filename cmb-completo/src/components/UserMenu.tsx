import { Link } from "@tanstack/react-router";
import { ChevronDown, CreditCard, LogOut, UserRound } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface Props {
  name: string;
  email: string;
  compact?: boolean;
  onOpenProfile: () => void;
  onOpenSubscription: () => void;
}

export function userInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const letters = parts.slice(0, 2).map((p) => p.charAt(0).toUpperCase());
  return letters.join("") || "U";
}

export function UserMenu({ name, email, compact = false, onOpenProfile, onOpenSubscription }: Props) {
  const shownName = name || "Mi cuenta";
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label={`Cuenta de ${shownName}`}
          className={`flex items-center gap-2 rounded-full border bg-card text-sm font-semibold text-foreground outline-hidden transition-colors hover:bg-muted focus-visible:border-primary ${
            compact ? "p-0.5" : "py-1 pl-1 pr-3"
          }`}
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
            {userInitials(name)}
          </span>
          {!compact && (
            <>
              <span className="max-w-40 truncate">{shownName}</span>
              <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground" />
            </>
          )}
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel>
          <div className="truncate text-sm font-semibold">{shownName}</div>
          {email && <div className="truncate text-xs font-normal text-muted-foreground">{email}</div>}
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={onOpenProfile}>
          <UserRound className="h-4 w-4" />
          Perfil
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={onOpenSubscription}>
          <CreditCard className="h-4 w-4" />
          Suscripción
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link to="/bienvenida" className="text-primary">
            <LogOut className="h-4 w-4" />
            Salir
          </Link>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
