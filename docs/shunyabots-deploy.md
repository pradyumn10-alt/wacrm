# Deploy Shunya Bots CRM on Render + Supabase (free tier)

Shunya Bots CRM (`https://crm.shunyabots.com`) runs as a free Docker web
service on Render and stores data in a free Supabase project. The app
image is the repo `Dockerfile` (Next.js standalone). Render injects
`PORT` and the process listens on `0.0.0.0`.

`NEXT_PUBLIC_*` variables are inlined into the client bundle **at
Docker build time**. Set them on the Render service before the first
build. Changing any of them later requires a new deploy so Render
rebuilds the image. Server secrets (`SUPABASE_SERVICE_ROLE_KEY`,
`ENCRYPTION_KEY`, `META_APP_SECRET`, `AUTOMATION_CRON_SECRET`) are read
at runtime and are not build args.

## 1. Supabase

1. Create a project on the [Supabase](https://supabase.com) free plan.
   Free projects pause after about a week without database activity and
   have a small storage and egress allowance. The cron in step 4 keeps
   the project awake.
2. In **Project Settings → API**, copy:
   - Project URL → `NEXT_PUBLIC_SUPABASE_URL`
   - `anon` `public` key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `service_role` key → `SUPABASE_SERVICE_ROLE_KEY` (server only)
3. Apply every file in `supabase/migrations/` in filename order. With
   the [Supabase CLI](https://supabase.com/docs/guides/cli), from this
   repo:

   ```bash
   supabase login
   supabase link --project-ref <project-ref>
   supabase db push
   ```

   Or paste each migration into the dashboard **SQL Editor** and run
   them from `001_initial_schema.sql` through the highest number.
   There is no `050` file; skip nothing else.
4. **Authentication → URL Configuration**:
   - Site URL: `https://crm.shunyabots.com`
   - Redirect URLs: `https://crm.shunyabots.com/**`

   The `/**` wildcard is required. Sign-up and password-reset emails
   return to `/auth/callback?next=…`. A bare origin does not match that
   URL, and Supabase then falls back to the Site URL (often
   `http://localhost:3000`). Details: [auth-emails.md](./auth-emails.md).
5. Generate `ENCRYPTION_KEY` (64 hex characters):

   ```bash
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```

## 2. Render

1. Push this fork to GitHub. In the Render Dashboard, **New → Blueprint**
   and select the repo. Render reads [`render.yaml`](../render.yaml):
   a free-plan Docker web service named `shunya-bots-crm`, region
   Oregon, health check `GET /api/health`.
2. When prompted, fill the `sync: false` variables:

   | Key | Value |
   | --- | --- |
   | `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
   | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon key |
   | `SUPABASE_SERVICE_ROLE_KEY` | Supabase service role key |
   | `ENCRYPTION_KEY` | 64-char hex from step 1 |
   | `META_APP_SECRET` | Meta app secret (step 3); any placeholder until then, then set the real one and redeploy |
   | `AUTOMATION_CRON_SECRET` | long random string (`openssl rand -hex 32`) |
   | `NEXT_PUBLIC_SITE_URL` | `https://crm.shunyabots.com` |
   | `NEXT_PUBLIC_APP_LOCALE` | `en` (already set in the Blueprint) |

   Do not put the service role key or `ENCRYPTION_KEY` in a Docker
   `ARG`. The Dockerfile only declares build args for `NEXT_PUBLIC_*`.
   Render passes service env vars through as build args automatically;
   anything not declared as `ARG` stays runtime-only.
3. Deploy. Render builds the Dockerfile and routes public HTTP to
   `$PORT`. `GET /api/health` returns **200** when the process is up.
   The JSON body is `"status": "ok"` when Supabase answers and
   `"degraded"` when it does not. A paused free Supabase project does
   not fail the Render health check.
4. Custom domain: add `crm.shunyabots.com` on the service, then a CNAME
   at the DNS host to the `*.onrender.com` hostname Render shows.
   Render provisions TLS. Wait until the domain is verified before
   sending auth emails.
5. Free web services sleep after 15 minutes without traffic, have 512 MB
   RAM, and share 750 free instance hours per workspace per month. A
   keep-awake ping uses most of that allowance. The filesystem is
   ephemeral; attachments live in Supabase Storage.

Local Docker is unchanged: [docker.md](./docker.md).

## 3. WhatsApp (Meta Cloud API)

1. In [Meta for Developers](https://developers.facebook.com), open the
   app → **WhatsApp → Configuration**.
2. Callback URL: `https://crm.shunyabots.com/api/whatsapp/webhook`
3. Verify token: the same string you will save in the app. Subscribe
   to the **messages** field.
4. Copy the app secret from **App settings → Basic** into
   `META_APP_SECRET` on Render and redeploy if it was a placeholder.
   The webhook rejects unsigned posts without it.
5. In the CRM, sign up, then **Settings → WhatsApp**. Enter the Phone
   number ID, WhatsApp Business Account ID, access token, verify token,
   and (for a production number) the two-step PIN. Save. Inbound events
   are matched on `phone_number_id`.
6. One phone number can be connected to one account on this instance.
   Several numbers under one Meta app share this callback URL; see
   [multi-waba.md](./multi-waba.md).

## 4. Cron (automation waits + stay awake)

Nothing inside the container runs on a schedule. Wait steps and flow
timeouts need an external ping. A free [cron-job.org](https://cron-job.org)
job is enough.

Create three jobs against `https://crm.shunyabots.com`:

| Schedule | Request | Header |
| --- | --- | --- |
| Every 10 minutes | `GET /api/health` | none |
| Every 5 minutes | `GET /api/automations/cron` | `x-cron-secret: <AUTOMATION_CRON_SECRET>` |
| Every 5 minutes | `GET /api/flows/cron` | `x-cron-secret: <AUTOMATION_CRON_SECRET>` |

- The health ping wakes a sleeping free Render service (idle spin-down
  is 15 minutes) and touches Supabase so the free project is less
  likely to pause.
- The two cron routes return 401 without the header and 503 until
  `AUTOMATION_CRON_SECRET` is set. They drain due automation waits and
  time out abandoned flows.
- Expect the first request after a sleep to take about a minute while
  Render starts the instance.

## Upstream

This fork keeps the MIT [LICENSE](../LICENSE) (Copyright 2026 Arnas
Donauskas). Product name, favicon, and the `wacrm.tech` marketing URL
are replaced with Shunya Bots (`https://shunyabots.com`,
`hello@shunyabots.com`, operated by Trust Gem, Pune).
