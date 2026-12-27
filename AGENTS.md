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

## Project rules
- No WordPress/WooCommerce or external backend: `src/lib/catalog.ts` seeds the catalog; `catalog.server.ts` persists admin edits and settings atomically in the Node host's private data directory, so changes survive restarts and code updates.
- The owner admin uses a server-verified environment password and encrypted expiring cookie; protect each mutation and invalidate sessions when the password changes, because the owner does not need user accounts or profiles.
- The site must run on a plain Node.js host (`bun run build:node`, started by `app.cjs`): no Lovable-hosted asset URLs (images go in `public/images`), no connector gateway or Lovable-only services at runtime.
- Checkout sends product IDs only; `buildOrder` in `src/lib/orders.ts` prices the order from the catalog, never from the browser.
