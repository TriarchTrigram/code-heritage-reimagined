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
- Game code under src/game is ported as-is from NPC Arena; change it in place, never rewrite it. Why: large hand-tuned engine.
- Fighter-specific defensive timing uses the engine's REACT_SPEED multiplier in react (exported for deterministic combat tests); unspecified fighters default to 1. Why: tune one fighter without changing everyone else's reactions.
- New secret god definitions, moves, phases, and canvas art live in their own browser-safe module and register with the existing engine and riddle unlock flow. Why: preserve the ported engine and keep new gods distinct from Story bosses.
- `~/*` aliases `./src/*` (as well as `@/*`). Why: the ported game imports with `~/`.
- tsconfig relaxes noUncheckedIndexedAccess, exactOptionalPropertyTypes, noPropertyAccessFromIndexSignature and noImplicitReturns to match the original project. Why: the ported code was written for those settings.
- Game APIs are raw server routes under src/routes/api (progress-code, dev-mode, own-power) because the game's client code fetches those URLs.
- progress_saves is service-role only (RLS on, no policies); only /api/progress-code touches it, storing a SHA-256 hash of the code.

- Secret gods use `secret:${boss}` roster IDs matching their design key across selection and results. Why: avoid resolving a saved god to the default fighter.
- Keep stable form chains in forms.ts and health-threshold escalation in the existing engine; boss chains retain their original thresholds. Why: roster and combat must share identities without tactical triggers or changes to bosses.
- Keep main-fighter canvas ornaments and palette profiles in a browser-safe form-design module consumed by forms.ts and the engine. Why: share distinct form designs without introducing SSR browser globals.
