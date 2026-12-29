# Working in this repository

Next.js 16 (App Router) + TypeScript + Supabase. `pnpm check` and `pnpm build` must pass before anything is finished.

## Where code goes

- `src/app/[lang]/`: pages, each a Server Component that reads and hands plain data down.
- `src/server/`: everything that reads the database. Each file starts with `import 'server-only'`.
- `src/actions/`: server actions. Each checks who is asking and what they sent: an action is a public address.
- `src/components/`: pieces of this site. `'use client'` goes on the smallest part that needs it.
- `src/ui/`: buttons, fields, dialogs. No words of the site, no data.
- `src/lib/`: plain functions, tested.

## Rules

- Forms are `ActionForm` with a server action that returns a `FormState`. Never lose what was typed.
- Every word is in `src/words/en.json` and `ar.json`. Counted words take `count` and write their forms with `|`.
- Semantic colours only (`bg-surface`, `text-fg-muted`), and `start`/`end`, never left/right. Arrows get `rtl:-scale-x-100`.
- What a person typed goes in `<bdi>`.
- `type`, not `interface`. No `any`, no `!`. Handlers are `handleX`, booleans `isX` or `hasX`.
- Comments say why.

## Supabase

- The project is shared by several apps: everything of this one is in the `uplink` schema.
- Every table has Row Level Security, narrow grants and policies in the same migration. Prices, totals and limits are the database's work.
- The secret (`service_role`) key never comes near this repository.
