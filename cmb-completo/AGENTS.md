<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Spaces
- Shared screens (welcome, sign-in, space picker) use the combined isotype and `bg-brand-gradient`; Business screens stay on `primary`, Personal screens on the `personal` tokens. Why: each product keeps its own colour.
- Space choice and the post-sign-in landing path live in `src/lib/space.ts`. Why: one place decides where sign-in lands.
- Registration owns its page layout while login and recovery keep AuthCardShell. Why: the expanded consent and support sections should not change the other entry screens.

## AI
- Model calls go through `@lovable.dev/ai-gateway` in `src/lib/*.server.ts`, exposed by a server function that takes no free-form prompt from the browser. Why: the key stays on the server and callers cannot spend AI usage on their own prompts.
- Personal figures and their trend maths live in `src/lib/personal-finance.ts`; the panel and the AI prompt both read them. Why: the numbers shown and the numbers analysed never drift apart.

## Business receipts
- Uploaded invoice/receipt binaries live in IndexedDB (`src/lib/receipt-files.ts`) referenced by `Expense.receiptFileId`, and accountant exports package `resumen_gastos.csv` plus `comprobantes/*` via `JSZip`. Why: real PDFs/images outgrow `localStorage` and travel together with the CSV summary.

## Business date period
- One `Period` (all / month / range) lives in the Business route state and filters Inicio, Gastos and Mi contador through `src/lib/period.ts` and `PeriodPicker`. Why: the totals, the list and the accountant package always describe the same dates.

## Business navigation
- Each business concern has one home: the business picker in the sidebar/mobile header, team + accountant details + currency + approval in `BusinessTeamView` ("Mi negocio"), sending and shipment history in `AccountantView`, and `MoreView` holds only what has no other entry. Why: the owner asked to remove repeated entries for business, team and accountant.

## Shared footer and account
- `SiteFooter` renders once in `RootShell`, with only discreet legal links on the Business route and visible contact elsewhere; `MoreView` exposes Business contact through Escríbenos, sharing `ContactOptions` with the footer. Why: contact stays available without cluttering Business screens or duplicating official addresses.
- `ContactOptions` offers icon and card variants; Business uses whole-card contact links while entry footers keep the icon variant. Why: improve the contact page without changing the entry screens.
- The signed-in user's name/email come from `src/lib/space.ts`; `UserMenu` (top right) is the only home for Perfil, Suscripción and Salir. Why: one place for account actions.
