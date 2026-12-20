# YatraGenie — Supabase Backend (Core Platform)

This directory contains the local Supabase backend scaffold for YatraGenie's **Core Platform**, leaving your existing `.NET` / Azure API fully intact as the default fallback.

## What's included

| Path | Purpose |
| --- | --- |
| `config.toml` | Local Supabase dev configuration (Postgres 17, Auth, Storage, Edge Functions) |
| `migrations/20261220120000_core_schema.sql` | Full core schema, `private` RBAC helpers, explicit least-privilege `GRANT`s, RLS policies, aggregate availability RPC, and Storage buckets/policies (`media`, `kyc`) |
| `seed.sql` | Idempotent seed data (published `site_versions`, CMS pages, destinations, packages, vehicles, route prices, boarding points) |
| `functions/create-booking/` | Server-authoritative booking creation (checks availability, computes prices & tax server-side, stores passengers) |
| `functions/razorpay-create-order/` | Creates a Razorpay order from the DB booking balance due |
| `functions/razorpay-verify-payment/` | Constant-time HMAC-SHA256 signature verification and booking confirmation |
| `functions/razorpay-webhook/` | Signed webhook handler (`payment.captured`, `payment.failed`) |
| `src/api/supabaseClient.ts` | Zero-dependency frontend REST/Auth/Storage/Functions helper |
| `src/api/supabaseCore.ts` | Typed adapter returning the exact `ApiResponse<T>` shapes expected by the React app |

## Security design

- **RLS enabled on every exposed table** in `public`, with explicit `GRANT`s (no accidental `anon` writes).
- **No `user_metadata` authorization & no deprecated `auth.role()`**: every policy uses `TO anon` / `TO authenticated` plus `(select auth.uid())` ownership checks or `private.is_admin()`.
- **Separate `private` schema** (not exposed to Data API) for role helpers (`private.is_admin()`, `private.has_role()`), revoked from `PUBLIC` and `anon`.
- **Direct client `INSERT` disabled** on `bookings` and `payment_orders` so prices and payments can only be created inside Edge Functions using `service_role`.
- **Aggregate-only availability RPC**: `public.get_booking_availability` exposes occupied seat numbers and `isReserved` without exposing any traveler PII.
- **Storage buckets**:
  - `media` — public read, admin-only upload/update/delete (`INSERT` + `SELECT` + `UPDATE` for upsert).
  - `kyc` — private, owner-only scoped by `(storage.foldername(name))[1] = auth.uid()::text` plus admin read.

## Setup & deployment

### 1. Local development (Docker + Supabase CLI)
```bash
supabase start
supabase db reset        # applies migrations + seed.sql
supabase functions serve --env-file supabase/.env.local
```

### 2. Deploy to a Supabase Cloud project
```bash
supabase link --project-ref <your-project-ref>
supabase db push
psql "$SUPABASE_DB_URL" -f supabase/seed.sql   # optional sample data
```

### 3. Set Edge Function secrets
```bash
supabase secrets set \
  RAZORPAY_KEY_ID=rzp_test_xxx \
  RAZORPAY_KEY_SECRET=xxx \
  RAZORPAY_WEBHOOK_SECRET=xxx \
  DEFAULT_TAX_RATE=0.05
```

### 4. Deploy Edge Functions
```bash
supabase functions deploy create-booking
supabase functions deploy razorpay-create-order
supabase functions deploy razorpay-verify-payment
supabase functions deploy razorpay-webhook --no-verify-jwt
```

### 5. Bootstrap your first Admin user
Sign up once through Supabase Auth, then run in the SQL Editor (using the user's `id` from `auth.users`):
```sql
insert into public.user_roles (user_id, role)
values ('<auth-user-uuid>', 'Admin')
on conflict (user_id, role) do nothing;
```

### 6. Verify with Supabase Advisors
Run `supabase db advisors` (or MCP `get_advisors`) after pushing migrations to confirm zero RLS or security lints.

## Connecting the frontend

In `.env.local` (leave `VITE_BACKEND_MODE=dotnet` to keep using the existing `.NET` API):
```env
VITE_BACKEND_MODE=supabase
VITE_SUPABASE_URL=https://<your-project-ref>.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=<your-publishable-or-anon-key>
```

> **Note:** Never put `service_role` or any secret key into `VITE_*` variables.

If you later want to switch `src/api/supabaseClient.ts` to the official SDK, install a pinned version (`pnpm add @supabase/supabase-js`) and swap the fetch wrappers directly.

## Phase 2 roadmap (Enterprise ERP modules)
When ready to migrate the remaining modules in `src/api/`:
1. **Catalog & Discovery** — `package_versions`, `package_departures`, `package_addons`, `catalog_categories`.
2. **Policies & Quotes** — versioned tax/cancellation/refund/payment policy tables with maker-checker approvals and quote snapshots.
3. **Finance** — cancellations, refunds, balance deadline extensions, and PDF invoice Edge Function.
4. **Fleet & Rentals** — rental plans, vehicle trips, odometer/fuel logs, maintenance.
5. **CRM, Support & Partners** — inquiries, proposals, follow-ups, support tickets/messages, wishlists, partner contracts.
6. **Notifications, Reports & Audit** — immutable audit log trigger, notification queue, email Edge Function (Resend/SMTP), report views with `security_invoker = true`.
