# Phase 3 setup (ek baar me ek step)
1. `npm install fflate`
2. Supabase SQL Editor me `supabase/migrations/003_phase3.sql` ek baar chalayein.
3. Cloudflare account banayein aur R2 enable karein.
4. Cloudflare > My Profile > API Tokens > "Edit Cloudflare Workers" template se token banayein.
5. Terminal: `export CLOUDFLARE_API_TOKEN=apna_token` (token kisi ko na bhejein)
6. `cd worker` phir `npx wrangler@4 r2 bucket create deploynest-sites`
7. `wrangler.toml` me SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, DASHBOARD_ORIGIN (port 3000 ka URL, aakhri / ke bina) bharein.
8. `npx wrangler@4 deploy` chalayein, mila hua workers.dev URL copy karein.
9. `npx wrangler@4 secret put SUPABASE_SECRET_KEY` (Supabase ki secret key; sirf yahin dalein)
10. Project ke `.env.local` me `NEXT_PUBLIC_SITES_URL=worker_url` jodein aur `npm run dev` restart karein.

## Domain kharidne ke baad
Cloudflare me domain jodein, proxied `*` AAAA record `100::` banayein, wrangler.toml me `routes` uncomment karke ROOT_DOMAIN bharein, deploy karein. Phir `.env.local` me NEXT_PUBLIC_ROOT_DOMAIN aur NEXT_PUBLIC_DOMAIN_ACTIVE=true.

## Limits
25 MB, 200 files, 10 MB per file. Sirf static sites. Purane deployments ki files R2 me rehti hain. Test links sirf apni sites ke liye.
