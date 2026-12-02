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

## Portfolio architecture
- Use the existing TanStack Start file routing and React/TypeScript stack, authorized by the user instead of Next.js/Cursor; this preserves compatibility with Lovable.
- Keep this delivery frontend-only, with typed content in `src/lib/portfolio.ts` and reusable presentation in `src/components/portfolio`; this allows future content storage without introducing premature authentication or backend code.
- Render the requested public portfolio as one scrolling home page and project details as top-level `/projets/$slug` routes; this preserves the requested section navigation and shareable detail URLs.
- Keep missing CV, contact destinations and unconnected message delivery explicitly unavailable; this avoids misleading visitors.

## Supabase migration policy

- **Narrow project-specific exception:** notwithstanding the Lovable-managed Database rule above, Copilot in VS Code may prepare timestamped, additive SQL migration files under `supabase/migrations/` for an explicitly requested project task. This exception permits local file preparation only; it does not authorize applying migrations to any database.
- Each migration must be limited to the approved task, preserve existing data, and leave unrelated tables, columns, and RLS policies unchanged. Do not add or edit `drizzle/`.
- Before any remote application, present the exact SQL, its effects, the target project reference, and the exact command, then wait for explicit human approval.
- Never run `supabase db reset` or destructive SQL such as `DROP`, `TRUNCATE`, or `DELETE`. Never run `supabase db push` or another remote migration command without that approval.
- Local validation must target a local development database; never target the remote project implicitly.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
