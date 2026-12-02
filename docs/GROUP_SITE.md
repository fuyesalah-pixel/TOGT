# Group (umbrella) site — togtrading.com

The apex domain `togttrading.com` is a separate Next.js app, `togt-group-web/`. It
promotes **TOGT Tour & Travel** (`travel.togttrading.com`) as the flagship division
and introduces **Guzo Ethiopia** plus the group's other businesses (import & export,
textile, agriculture, construction, logistics and technology).

The travel application (`togt-web`, `togt-api`) is **not modified** by this site
except for one additive admin tab. Nothing in the existing travel deploy path
changes: the umbrella site has its own compose file, container, domain and build.

## Architecture

```text
Browser
  │
  ├── https://togttrading.com ──► togt-group-web (Next.js, port 3000)
  │                                  │ server-side fetch (ISR, 30 s)
  │                                  ▼
  │                              togt-api /api/group-site/public
  │                                  │
  │                              SiteSetting["GROUP_SITE_CONTENT"] (JSON)
  │
  └── https://travel.togttrading.com ──► existing togt-web + togt-api (unchanged)
```

| Piece | Location | Notes |
|---|---|---|
| Public umbrella site | `togt-group-web/` | Next.js 14, App Router, Tailwind, framer-motion |
| Content model / defaults | `togt-group-web/src/lib/content.ts` | Bundled defaults merged under saved overrides |
| Public read API | `GET /api/group-site/public` | No auth, used at build/ISR time |
| Inquiry API | `POST /api/group-site/inquiries` | Honeypot-aware, rate limited by global throttler |
| Admin API | `GET/PUT /api/group-site`, `GET/PATCH /api/group-site/inquiries` | `ADMIN` / `TECH` only |
| Admin editor | `togt-web` → Dashboard → Admin → **Group Site** | Edits the same JSON document |
| Contact proxy | `togt-group-web/src/app/api/inquiry/route.ts` | Same-origin call, so no travel-API CORS change |
| Admin baseline | `togt-group-web/src/app/api/content/route.ts` | Fully merged defaults + saved overrides |
| Database | `SiteSetting` (existing) + `GroupInquiry` (new) | One migration, `20261201120000_add_group_site_inquiries` |

### Why the content lives in `SiteSetting`

The group document is a single JSON value under key `GROUP_SITE_CONTENT`. This keeps
the change additive: no existing table is altered, the travel settings keep working,
and one save is atomic. The public site deep-merges the saved document over its
bundled defaults, so an older save can never hide a newly added field.

### Why the contact form posts to the umbrella site

`travel.togttrading.com`'s API only allows its own origin (`FRONTEND_URL`) through
CORS. The umbrella form therefore posts same-origin to `/api/inquiry`, and the Next
server forwards the lead to the internal API. No CORS entry, API key or browser
token is exposed.

## Deploying to the VPS

Prerequisites:

1. DNS: proxied `A` records for `togttrading.com` and `www.togttrading.com` at the
   VPS (the same address that serves `travel.togttrading.com`).
2. Traefik is running with the `dns-letsencrypt` resolver. The apex is proxied by
   Cloudflare, so HTTP-01 cannot reach Traefik; the DNS-01 resolver is used instead.
3. The travel stack is up, so the external network exists.

From the repo root on the VPS (`/docker/togt-travel`):

```bash
git pull
sudo cp deploy/traefik/group.yml /docker/traefik/dynamic/group.yml
docker compose -f docker-compose.group.yaml up -d --build
```

Traefik watches its dynamic directory, so the route is picked up without a
restart. The group container is published only on `127.0.0.1:3002`; Traefik
proxies to it. This mirrors the travel site because this Traefik instance uses
the host network and cannot resolve container IPs directly.

That command touches **only** the umbrella site. It joins the existing external
network and talks to the existing `togt-api` container by its DNS name.

### Network name

`docker-compose.group.yaml` expects the travel compose network, normally
`togt-travel_togt-network`. If the stack directory is named differently, set:

```bash
TOGT_NETWORK=<actual-network-name> docker compose -f docker-compose.group.yaml up -d --build
```

Check the real name with `docker network ls | grep togt`.

### Migrations

The API applies Prisma migrations on boot (`npx prisma migrate deploy`), so the
`GroupInquiry` table is created by the normal API deploy. If the API was already
running before this change, restart it once after pulling:

```bash
docker compose up -d --force-recreate togt-api
```

## Verify

```bash
docker ps --format 'table {{.Names}}\t{{.Status}}'          # togt-group-web-prod Up
curl -sI https://togttrading.com | head -n 1                # 200
curl -s https://togttrading.com/api/content | head -c 200   # {"content":{...}}
curl -s https://travel.togttrading.com/api/group-site/public
```

Then open `https://togttrading.com` and check the travel links.

## Admin usage

1. Sign in to the existing dashboard at `https://travel.togttrading.com/en/dashboard`.
2. Open **Admin → Group Site** (visible to `ADMIN` and `TECH`).
3. Edit sections: Brand, Hero, Travel flagship, About & values, Businesses, Sectors &
   metrics, Contact & SEO, and Inquiries.
4. **Save changes.** The public site revalidates within ~30 seconds.

Notes:

- Images can be pasted as URLs or uploaded (stored in R2 under `group-site/`).
- Arrays are authoritative: removing every value in a list empties that list on the
  site. Other fields fall back to the bundled defaults where a saved value is absent.
- The editor loads a fully merged baseline from `https://togttrading.com/api/content`,
  so it always shows what visitors currently see.
- Inquiries from the umbrella site appear under the **Inquiries** sub-tab with a
  `NEW` / `IN PROGRESS` / `CLOSED` status.

## Environment

`togt-group-web/.env.example`:

```dotenv
GROUP_API_URL=http://togt-api:3001
NEXT_PUBLIC_SITE_URL=https://togttrading.com
```

| Variable | Where | Purpose |
|---|---|---|
| `GROUP_API_URL` | server (Docker) | Internal API base URL. Defaults to `http://localhost:3001`. |
| `NEXT_PUBLIC_SITE_URL` | build/runtime | Canonical URL for metadata, sitemap and Open Graph. |
| `NEXT_PUBLIC_GROUP_SITE_URL` | `togt-web` build | Admin editor's baseline host. Defaults to `https://togttrading.com` (dev: `http://localhost:3002`). |

Local development:

```bash
# terminal 1
cd togt-api && npm run start:dev

# terminal 2
cd togt-web && npm run dev          # existing travel site + admin

# terminal 3
cd togt-group-web && npm run dev    # umbrella site on :3002
```

The umbrella dev server is pinned to `http://localhost:3002`, which is also the admin
editor's development baseline. To use a different port, start it with
`npx next dev -p <port>` and set `NEXT_PUBLIC_GROUP_SITE_URL` in `togt-web/.env.local`.

## Troubleshooting

| Symptom | Likely cause | Fix |
|---|---|---|
| Site shows bundled defaults only | API unreachable from the container | `docker exec togt-group-web-prod wget -qO- http://togt-api:3001/api/group-site/public` |
| 404 from `/api/group-site/public` | API not redeployed with `GroupSiteModule` | Rebuild/restart `togt-api` |
| `404 page not found` from the apex | Traefik route not loaded, or port 3002 not published | Confirm `deploy/traefik/group.yml` is in `/docker/traefik/dynamic`, `docker compose -f docker-compose.group.yaml ps` shows `127.0.0.1:3002`, then `curl -sI http://127.0.0.1:3002` from the host |
| TLS certificate error | DNS-01 challenge failed or DNS not proxied | Check Traefik logs for ACME errors and `/letsencrypt/acme-dns.json` |
| Admin tab says "Could not reach the umbrella site" | `https://togttrading.com` not live yet, or `/api/content` blocked | Open `/api/content` directly; check DNS/Traefik |
| Inquiry returns 502 | API or `GroupInquiry` table missing | Check API logs and migration status |
| Changes not visible immediately | ISR window | Wait ~30 s, then hard-refresh |
| `TOGT_NETWORK` not found | Compose project directory renamed | `docker network ls`, then set `TOGT_NETWORK` |

## Rollback

The umbrella site is isolated:

```bash
docker compose -f docker-compose.group.yaml down
```

The travel stack is unaffected. Content saved under `GROUP_SITE_CONTENT` and inquiry
rows remain in PostgreSQL; remove them manually only if intended.
