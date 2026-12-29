# Uplink

The site and the desk of an uptime service: a pulse you can unplug, prices, searchable docs, status, what’s new, and monitors of your own.

**Live:** https://uplink-bay.vercel.app

## What it does

- A live pulse on the front page: pull the plug and see who is woken, second by second
- Prices that find the plan for how much you watch
- Docs that are searched as you type, in English and in Arabic, whichever way a letter was written
- A status page worked out from what really went wrong: bars, shares and all
- What’s new, with a real RSS feed
- Monitors of your own to add, pause, unplug and put back, with a log of what happened
- No account needed: a visitor becomes a guest, and keeps everything if they sign up later

## How it is built

- Next.js 16 (App Router): pages are Server Components, changes are server actions, and forms work before the scripts arrive
- Supabase for accounts and data, reached only from the server. The key in `.env.production` is the project's public one, made to be seen: Row Level Security is what protects the data.
- Tailwind CSS 4, Radix UI, Zod
- English and Arabic, light and dark, each language with its own addresses
- Addresses are checked and shown but never called: a sample that fetches whatever it is given would be a gift to the wrong people
- `one_open_outage` is a unique index: a thing can’t go down twice at once

## Run it

```bash
pnpm install
cp .env.example .env.local   # your Supabase project's URL and publishable key
pnpm dev
```

Run `supabase/migrations` on the project, add the `uplink` schema under **Settings → Data API → Exposed schemas**, and turn on **Authentication → Sign In / Up → Allow anonymous sign-ins**.

`pnpm check` runs the formatting, lint, type and test checks.
