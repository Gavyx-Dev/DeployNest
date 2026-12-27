# DeployNest (Phase 2)
## Setup (GitHub Codespaces, works from Android)
1. Create a project at supabase.com.
2. SQL Editor: run each file in `supabase/migrations/` once, in number order.
3. `cp .env.example .env.local`. Fill in the project URL and **publishable** key (never the secret/service-role key). Set NEXT_PUBLIC_SITE_URL to the port 3000 address from the Ports tab, without a trailing slash.
4. Supabase > Authentication > URL Configuration: set Site URL to that address and add `<address>/**` to Redirect URLs.
5. `npm install && npm run dev`

Open email links in the same browser you signed up or requested the reset in.

Tests: `npm run test:db` (database isolation), `npm run build`.

## Manual check
Sign up, confirm, log in, reload (still signed in), create/rename/delete a project, log out (dashboard redirects), reset password, and confirm a second account sees none of the first account's projects.

## Domains (Phase 3 plan, nothing is live)
User sites: `<slug>.<root domain>`. The database stores only the slug, so the root domain can change.
- Cloudflare zone with a proxied `*` DNS record and a `*.<root>/*` Worker route. Free Universal SSL covers one subdomain level.
- On publish or rename, write `routes/<slug>` to R2; the Worker maps the hostname to that deployment's files.
- The dashboard may be hosted anywhere, preferably on a different domain from user sites.
- Before launch: abuse reporting, and a hold period for released names.
