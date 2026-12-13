import { useState } from "react";
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
import type { DateRange } from "react-day-picker";
import { es } from "react-day-picker/locale";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  fromIsoDate,
  periodLabel,
  rangePeriod,
  shiftMonth,
  toIsoDate,
  type Period,
} from "@/lib/period";

interface Props {
  period: Period;
  onChange: (period: Period) => void;
}

export function PeriodPicker({ period, onChange }: Props) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<DateRange | undefined>(undefined);

  function handleOpenChange(next: boolean) {
    if (next) {
      setDraft(
        period.kind === "range"
          ? { from: fromIsoDate(period.from), to: fromIsoDate(period.to) }
          : undefined,
      );
    }
    setOpen(next);
  }

  function applyDraft() {
    if (!draft?.from) return;
    const from = toIsoDate(draft.from);
    onChange(rangePeriod(from, draft.to ? toIsoDate(draft.to) : from));
    setOpen(false);
  }

  const defaultMonth =
    period.kind === "month"
      ? new Date(period.year, period.month - 1, 1)
      : period.kind === "range"
        ? fromIsoDate(period.from)
        : new Date();

  return (
    <div className="flex flex-wrap items-center gap-2" data-testid="period-picker">
      <div className="flex min-w-0 flex-1 basis-full items-center justify-between rounded-lg border bg-card sm:basis-0">
        <button
          type="button"
          aria-label="Mes anterior"
          onClick={() => onChange(shiftMonth(period, -1))}
          className="shrink-0 rounded-l-lg p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        <span className="min-w-0 truncate px-1 text-sm font-semibold text-foreground" data-testid="period-label">
          {periodLabel(period)}
        </span>
        <button
          type="button"
          aria-label="Mes siguiente"
          onClick={() => onChange(shiftMonth(period, 1))}
          className="shrink-0 rounded-r-lg p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      <Popover open={open} onOpenChange={handleOpenChange}>
        <PopoverTrigger asChild>
          <button
            type="button"
            className={`flex shrink-0 items-center gap-1.5 rounded-lg border px-3 py-2 text-sm font-semibold transition-colors ${
              period.kind === "range"
                ? "border-primary bg-brand-soft text-brand-soft-foreground"
                : "bg-card text-foreground hover:bg-muted"
            }`}
          >
            <CalendarDays className="h-4 w-4" />
            Fechas
          </button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="end">
          <Calendar
            mode="range"
            locale={es}
            defaultMonth={defaultMonth}
            selected={draft}
            onSelect={setDraft}
            className="pointer-events-auto p-3"
          />
          <div className="flex items-center justify-between gap-2 border-t p-3">
            <span className="text-xs text-muted-foreground">Elige el día inicial y el final</span>
            <button
              type="button"
              disabled={!draft?.from}
              onClick={applyDraft}
              className="rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground disabled:opacity-50"
            >
              Aplicar
            </button>
          </div>
        </PopoverContent>
      </Popover>

      <button
        type="button"
        onClick={() => onChange({ kind: "all" })}
        className={`shrink-0 rounded-lg border px-3 py-2 text-sm font-semibold transition-colors ${
          period.kind === "all"
            ? "border-primary bg-brand-soft text-brand-soft-foreground"
            : "bg-card text-foreground hover:bg-muted"
        }`}
      >
        Todo
      </button>
    </div>
  );
}
