-- =============================================================================
-- YatraGenie Phase 2 ERP Schema (Supabase / Postgres 17)
-- Covers: Catalog versioning & departures, Policy engine, Quotes, Finance
--         (cancellations, refunds, deadlines), Fleet & Rentals, Customer Hub
--         (travelers, wishlist, notifications), Support, CRM Inquiries &
--         Proposals, Partners & Contracts, Communications, RBAC & Audit Logs.
-- =============================================================================

-- 1. Role definitions & permission helper
create table public.role_definitions (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  description text not null default '',
  permissions jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create trigger trg_role_definitions_updated_at
  before update on public.role_definitions
  for each row execute function public.set_updated_at();

create or replace function private.my_permissions()
returns text[]
language sql
stable
security definer
set search_path = ''
as $$
  select case
    when (select auth.uid()) is null then array[]::text[]
    when exists (
      select 1 from public.user_roles ur
      where ur.user_id = (select auth.uid()) and ur.role = 'Admin'
    ) then array[
      'partners.manage', 'fleet.manage', 'reports.read', 'crm.manage',
      'support.manage', 'notifications.manage', 'bookings.manage',
      'policies.read', 'policies.write', 'policies.approve',
      'finance.read', 'finance.override', 'refunds.approve', 'refunds.execute',
      'content.manage', 'catalog.manage', 'staff.manage', 'audit.read'
    ]::text[]
    else coalesce((
      select array_agg(distinct p.val)
      from public.user_roles ur
      join public.role_definitions rd on rd.name = ur.role
      cross join lateral jsonb_array_elements_text(rd.permissions) as p(val)
      where ur.user_id = (select auth.uid())
    ), array[]::text[])
  end;
$$;

create or replace function private.has_permission(required_permission text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select required_permission = any(private.my_permissions());
$$;

revoke all on function private.my_permissions() from public, anon;
revoke all on function private.has_permission(text) from public, anon;
grant execute on function private.my_permissions() to authenticated;
grant execute on function private.has_permission(text) to authenticated;

-- Public RPC so frontend fetches resolved permissions for signed-in user
create or replace function public.get_my_permissions()
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  select jsonb_build_object(
    'permissions', to_jsonb(private.my_permissions()),
    'requiresMfaSetup', false
  );
$$;

revoke all on function public.get_my_permissions() from public, anon;
grant execute on function public.get_my_permissions() to authenticated;

-- 2. Immutable audit log
create table public.audit_events (
  id bigint generated always as identity primary key,
  actor_id uuid references auth.users (id) on delete set null,
  action text not null,
  entity_type text not null,
  entity_id text not null,
  reason text not null default '',
  evidence_json jsonb not null default '{}'::jsonb,
  correlation_id uuid not null default gen_random_uuid(),
  created_at timestamptz not null default timezone('utc', now())
);

create index idx_audit_events_entity on public.audit_events (entity_type, entity_id);
create index idx_audit_events_created on public.audit_events (created_at desc);

-- 3. Catalog studio & versioned packages
create table public.catalog_categories (
  id bigint generated always as identity primary key,
  name text not null,
  slug text not null unique,
  is_theme boolean not null default false,
  active boolean not null default true,
  display_order integer not null default 0,
  created_at timestamptz not null default timezone('utc', now())
);

create table public.package_versions (
  id uuid primary key default gen_random_uuid(),
  package_id bigint not null references public.packages (id) on delete cascade,
  version integer not null,
  state text not null default 'Draft' check (state in ('Draft', 'Published', 'Inactive', 'Archived')),
  revision uuid not null default gen_random_uuid(),
  content jsonb not null,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (package_id, version)
);

create index idx_package_versions_package on public.package_versions (package_id);

create trigger trg_package_versions_updated_at
  before update on public.package_versions
  for each row execute function public.set_updated_at();

create table public.package_departures (
  id bigint generated always as identity primary key,
  package_id bigint not null references public.packages (id) on delete cascade,
  package_version_id uuid not null references public.package_versions (id) on delete restrict,
  state text not null default 'Draft' check (state in ('Draft', 'Published', 'Cancelled', 'Archived')),
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  booking_closes_at timestamptz not null,
  origin text not null default '',
  capacity integer not null check (capacity >= 1),
  blocked_capacity integer not null default 0 check (blocked_capacity >= 0),
  minimum_travelers integer not null default 1 check (minimum_travelers >= 1),
  price_per_traveler numeric(12, 2) not null check (price_per_traveler >= 0),
  age_prices jsonb not null default '[]'::jsonb,
  reserved integer not null default 0 check (reserved >= 0),
  revision uuid not null default gen_random_uuid(),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index idx_package_departures_pkg on public.package_departures (package_id, starts_at);
create index idx_package_departures_published on public.package_departures (starts_at) where state = 'Published';

create trigger trg_package_departures_updated_at
  before update on public.package_departures
  for each row execute function public.set_updated_at();

-- 4. Policy engine (maker-checker versioning)
create table public.policy_definitions (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  kind text not null check (kind in ('Tax', 'Cancellation', 'Refund', 'Payment')),
  scope text not null check (scope in ('Global', 'Service', 'Package', 'VehicleCategory', 'Vehicle')),
  product text check (product in ('Package', 'Vehicle')),
  package_id bigint references public.packages (id) on delete set null,
  vehicle_category_id bigint references public.vehicle_categories (id) on delete set null,
  vehicle_id bigint references public.vehicles (id) on delete set null,
  is_archived boolean not null default false,
  created_at timestamptz not null default timezone('utc', now())
);

create table public.policy_versions (
  id uuid primary key default gen_random_uuid(),
  definition_id uuid not null references public.policy_definitions (id) on delete cascade,
  version integer not null,
  state text not null default 'Draft' check (state in ('Draft', 'InReview', 'Approved', 'Published', 'Inactive', 'Archived')),
  revision uuid not null default gen_random_uuid(),
  draft jsonb not null,
  created_by uuid references auth.users (id) on delete set null,
  last_edited_by uuid references auth.users (id) on delete set null,
  approved_by uuid references auth.users (id) on delete set null,
  approved_at timestamptz,
  published_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (definition_id, version)
);

create index idx_policy_versions_def on public.policy_versions (definition_id, version desc);

create trigger trg_policy_versions_updated_at
  before update on public.policy_versions
  for each row execute function public.set_updated_at();

-- 5. Quotes & Financial exceptions
create table public.quotes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  product text not null check (product in ('Package', 'Vehicle')),
  entity_id bigint not null,
  travel_date date not null,
  policy_fingerprint text not null default '',
  pricing jsonb not null,
  expires_at timestamptz not null,
  accepted_at timestamptz,
  booking_id uuid references public.bookings (id) on delete set null,
  created_at timestamptz not null default timezone('utc', now())
);

create index idx_quotes_user on public.quotes (user_id, created_at desc);

create table public.cancellations (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.bookings (id) on delete restrict,
  requested_by uuid references auth.users (id) on delete set null,
  reason text not null default '',
  state text not null default 'Requested' check (state in ('Requested', 'Approved', 'Rejected')),
  charge_amount numeric(12, 2) not null default 0,
  refund_amount numeric(12, 2) not null default 0,
  decided_by uuid references auth.users (id) on delete set null,
  decided_at timestamptz,
  revision uuid not null default gen_random_uuid(),
  created_at timestamptz not null default timezone('utc', now())
);

create index idx_cancellations_booking on public.cancellations (booking_id);

create table public.refunds (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.bookings (id) on delete restrict,
  cancellation_id uuid references public.cancellations (id) on delete set null,
  amount numeric(12, 2) not null check (amount > 0),
  state text not null default 'Pending' check (state in ('Pending', 'Approved', 'Rejected', 'Executed', 'Failed')),
  razorpay_refund_id text,
  reason text not null default '',
  decided_by uuid references auth.users (id) on delete set null,
  executed_at timestamptz,
  revision uuid not null default gen_random_uuid(),
  created_at timestamptz not null default timezone('utc', now())
);

create index idx_refunds_booking on public.refunds (booking_id);

create table public.balance_deadline_changes (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.bookings (id) on delete cascade,
  original_due_at timestamptz not null,
  proposed_due_at timestamptz not null,
  state text not null default 'Requested' check (state in ('Requested', 'Approved', 'Rejected')),
  reason text not null default '',
  requested_by uuid references auth.users (id) on delete set null,
  decided_by uuid references auth.users (id) on delete set null,
  revision uuid not null default gen_random_uuid(),
  requested_at timestamptz not null default timezone('utc', now()),
  decided_at timestamptz
);

create index idx_balance_deadlines_booking on public.balance_deadline_changes (booking_id);

-- 6. Fleet & Rentals extensions
create table public.rental_plans (
  id bigint generated always as identity primary key,
  vehicle_category_id bigint not null references public.vehicle_categories (id) on delete cascade,
  name text not null,
  pricing_basis text not null default 'PerDay',
  rate_per_day numeric(12, 2) not null default 0,
  included_km_per_day integer not null default 0,
  extra_km_rate numeric(12, 2) not null default 0,
  tolls text not null default 'PayOnActual',
  parking text not null default 'PayOnActual',
  customer_terms text not null default '',
  active boolean not null default true,
  created_at timestamptz not null default timezone('utc', now())
);

create index idx_rental_plans_category on public.rental_plans (vehicle_category_id);

create table public.fleet_drivers (
  id bigint generated always as identity primary key,
  name text not null,
  phone text not null default '',
  vehicle_category_id bigint references public.vehicle_categories (id) on delete set null,
  license_valid_until date not null,
  active boolean not null default true,
  revision uuid not null default gen_random_uuid(),
  created_at timestamptz not null default timezone('utc', now())
);

create table public.fleet_blocks (
  id uuid primary key default gen_random_uuid(),
  vehicle_id bigint references public.vehicles (id) on delete cascade,
  driver_id bigint references public.fleet_drivers (id) on delete cascade,
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  reason text not null default '',
  active boolean not null default true,
  revision uuid not null default gen_random_uuid(),
  created_at timestamptz not null default timezone('utc', now())
);

create index idx_fleet_blocks_vehicle on public.fleet_blocks (vehicle_id) where active = true;
create index idx_fleet_blocks_driver on public.fleet_blocks (driver_id) where active = true;

-- 7. Customer Hub (saved travelers, wishlist, notifications)
create table public.saved_travelers (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  full_name text not null,
  age smallint not null check (age between 0 and 120),
  gender text not null,
  revision uuid not null default gen_random_uuid(),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index idx_saved_travelers_user on public.saved_travelers (user_id);

create trigger trg_saved_travelers_updated_at
  before update on public.saved_travelers
  for each row execute function public.set_updated_at();

create table public.wishlists (
  user_id uuid not null references auth.users (id) on delete cascade,
  package_id bigint not null references public.packages (id) on delete cascade,
  saved_at timestamptz not null default timezone('utc', now()),
  primary key (user_id, package_id)
);

create index idx_wishlists_package on public.wishlists (package_id);

create table public.customer_notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null,
  message text not null,
  link text not null default '/my-bookings',
  created_at timestamptz not null default timezone('utc', now()),
  read_at timestamptz
);

create index idx_customer_notifications_user on public.customer_notifications (user_id, created_at desc);

-- 8. Customer Support
create table public.support_tickets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  subject text not null,
  state text not null default 'Open' check (state in ('Open', 'InProgress', 'AwaitingCustomer', 'Resolved', 'Closed')),
  booking_id uuid references public.bookings (id) on delete set null,
  assigned_to uuid references auth.users (id) on delete set null,
  revision uuid not null default gen_random_uuid(),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index idx_support_tickets_user on public.support_tickets (user_id, updated_at desc);

create trigger trg_support_tickets_updated_at
  before update on public.support_tickets
  for each row execute function public.set_updated_at();

create table public.support_messages (
  id bigint generated always as identity primary key,
  ticket_id uuid not null references public.support_tickets (id) on delete cascade,
  author_id uuid references auth.users (id) on delete set null,
  body text not null,
  internal boolean not null default false,
  staff_reply boolean not null default false,
  created_at timestamptz not null default timezone('utc', now())
);

create index idx_support_messages_ticket on public.support_messages (ticket_id, created_at asc);

-- 9. Travel Inquiry CRM
create table public.travel_inquiries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  origin text not null,
  preferred_destinations text not null,
  travel_date date not null,
  return_date date not null,
  budget numeric(12, 2) not null default 0,
  accommodation_preference text not null default '',
  transport_preference text not null default '',
  requirements text not null default '',
  contact_phone text not null default '',
  travelers jsonb not null default '[]'::jsonb,
  state text not null default 'New',
  assigned_to uuid references auth.users (id) on delete set null,
  converted_booking_id uuid references public.bookings (id) on delete set null,
  revision uuid not null default gen_random_uuid(),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index idx_travel_inquiries_user on public.travel_inquiries (user_id, created_at desc);

create trigger trg_travel_inquiries_updated_at
  before update on public.travel_inquiries
  for each row execute function public.set_updated_at();

create table public.inquiry_quotations (
  id uuid primary key default gen_random_uuid(),
  inquiry_id uuid not null references public.travel_inquiries (id) on delete cascade,
  version integer not null default 1,
  state text not null default 'Draft' check (state in ('Draft', 'Shared', 'Accepted', 'Rejected')),
  title text not null,
  description text not null default '',
  valid_until timestamptz not null,
  converted_booking_id uuid references public.bookings (id) on delete set null,
  original_pricing jsonb not null default '{}'::jsonb,
  revision uuid not null default gen_random_uuid(),
  created_at timestamptz not null default timezone('utc', now())
);

create index idx_inquiry_quotations_inquiry on public.inquiry_quotations (inquiry_id);

create table public.inquiry_follow_ups (
  id uuid primary key default gen_random_uuid(),
  inquiry_id uuid not null references public.travel_inquiries (id) on delete cascade,
  due_at timestamptz not null,
  note text not null,
  completed_at timestamptz,
  revision uuid not null default gen_random_uuid(),
  created_at timestamptz not null default timezone('utc', now())
);

create index idx_inquiry_follow_ups_inquiry on public.inquiry_follow_ups (inquiry_id);

-- 10. Partners & Contracts
create table public.partners (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users (id) on delete set null,
  kind text not null check (kind in ('Agent', 'Supplier')),
  business_name text not null,
  contact_email text not null,
  contact_phone text not null default '',
  state text not null default 'Pending' check (state in ('Pending', 'Approved', 'Suspended', 'Rejected')),
  details jsonb not null default '{}'::jsonb,
  revision uuid not null default gen_random_uuid(),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index idx_partners_user on public.partners (user_id);

create trigger trg_partners_updated_at
  before update on public.partners
  for each row execute function public.set_updated_at();

create table public.partner_contracts (
  id uuid primary key default gen_random_uuid(),
  partner_id uuid not null references public.partners (id) on delete cascade,
  version integer not null default 1,
  state text not null default 'Draft' check (state in ('Draft', 'Active', 'Expired', 'Archived')),
  terms text not null default '',
  commission_percent numeric(5, 2) not null default 0,
  effective_from timestamptz not null default timezone('utc', now()),
  effective_to timestamptz,
  revision uuid not null default gen_random_uuid(),
  created_at timestamptz not null default timezone('utc', now())
);

create index idx_partner_contracts_partner on public.partner_contracts (partner_id);

-- 11. Notification templates & delivery settings
create table public.notification_settings (
  id integer primary key default 1 check (id = 1),
  email_enabled boolean not null default false,
  maximum_attempts integer not null default 3,
  retry_minutes integer not null default 15,
  poll_seconds integer not null default 60,
  reminder_hours_before_departure integer not null default 24,
  revision uuid not null default gen_random_uuid(),
  updated_at timestamptz not null default timezone('utc', now())
);

insert into public.notification_settings (id) values (1) on conflict (id) do nothing;

create table public.notification_templates (
  id uuid primary key default gen_random_uuid(),
  event_code text not null,
  version integer not null default 1,
  subject text not null,
  body text not null,
  published boolean not null default false,
  revision uuid not null default gen_random_uuid(),
  created_at timestamptz not null default timezone('utc', now())
);

create table public.notification_deliveries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users (id) on delete set null,
  event_code text not null,
  state text not null default 'Queued',
  attempts integer not null default 0,
  next_attempt_at timestamptz not null default timezone('utc', now()),
  sent_at timestamptz,
  last_error text not null default '',
  revision uuid not null default gen_random_uuid(),
  created_at timestamptz not null default timezone('utc', now())
);

create index idx_notification_deliveries_state on public.notification_deliveries (state, next_attempt_at);

-- 12. Enable RLS on all Phase 2 tables
alter table public.role_definitions enable row level security;
alter table public.audit_events enable row level security;
alter table public.catalog_categories enable row level security;
alter table public.package_versions enable row level security;
alter table public.package_departures enable row level security;
alter table public.policy_definitions enable row level security;
alter table public.policy_versions enable row level security;
alter table public.quotes enable row level security;
alter table public.cancellations enable row level security;
alter table public.refunds enable row level security;
alter table public.balance_deadline_changes enable row level security;
alter table public.rental_plans enable row level security;
alter table public.fleet_drivers enable row level security;
alter table public.fleet_blocks enable row level security;
alter table public.saved_travelers enable row level security;
alter table public.wishlists enable row level security;
alter table public.customer_notifications enable row level security;
alter table public.support_tickets enable row level security;
alter table public.support_messages enable row level security;
alter table public.travel_inquiries enable row level security;
alter table public.inquiry_quotations enable row level security;
alter table public.inquiry_follow_ups enable row level security;
alter table public.partners enable row level security;
alter table public.partner_contracts enable row level security;
alter table public.notification_settings enable row level security;
alter table public.notification_templates enable row level security;
alter table public.notification_deliveries enable row level security;

-- 13. Explicit least-privilege Data API grants
grant select on public.catalog_categories to anon, authenticated;
grant select on public.package_versions to anon, authenticated;
grant select on public.package_departures to anon, authenticated;
grant select on public.rental_plans to anon, authenticated;

grant select, insert, update, delete on public.saved_travelers to authenticated;
grant select, insert, delete on public.wishlists to authenticated;
grant select, update on public.customer_notifications to authenticated;
grant select, insert, update on public.support_tickets to authenticated;
grant select, insert on public.support_messages to authenticated;
grant select, insert, update on public.travel_inquiries to authenticated;
grant select, insert, update on public.inquiry_quotations to authenticated;
grant select, insert, update on public.inquiry_follow_ups to authenticated;
grant select, insert, update on public.partners to authenticated;
grant select, insert, update on public.partner_contracts to authenticated;
grant select on public.quotes to authenticated;
grant select on public.cancellations to authenticated;
grant select on public.refunds to authenticated;
grant select on public.balance_deadline_changes to authenticated;

grant select, insert, update, delete on public.role_definitions to authenticated;
grant select, insert on public.audit_events to authenticated;
grant insert, update, delete on public.catalog_categories to authenticated;
grant insert, update, delete on public.package_versions to authenticated;
grant insert, update, delete on public.package_departures to authenticated;
grant select, insert, update, delete on public.policy_definitions to authenticated;
grant select, insert, update, delete on public.policy_versions to authenticated;
grant insert, update, delete on public.rental_plans to authenticated;
grant select, insert, update, delete on public.fleet_drivers to authenticated;
grant select, insert, update, delete on public.fleet_blocks to authenticated;
grant select, insert, update on public.notification_settings to authenticated;
grant select, insert, update, delete on public.notification_templates to authenticated;
grant select, update on public.notification_deliveries to authenticated;

-- 14. RLS Policies

-- Catalog public reads + staff management
create policy "Public read catalog categories" on public.catalog_categories for select to anon, authenticated using (active = true);
create policy "Staff manage catalog categories" on public.catalog_categories for all to authenticated
  using ((select private.has_permission('catalog.manage'))) with check ((select private.has_permission('catalog.manage')));

create policy "Public read published package versions" on public.package_versions for select to anon, authenticated using (state = 'Published');
create policy "Staff manage package versions" on public.package_versions for all to authenticated
  using ((select private.has_permission('catalog.manage'))) with check ((select private.has_permission('catalog.manage')));

create policy "Public read published departures" on public.package_departures for select to anon, authenticated using (state = 'Published');
create policy "Staff manage departures" on public.package_departures for all to authenticated
  using ((select private.has_permission('catalog.manage'))) with check ((select private.has_permission('catalog.manage')));

create policy "Public read active rental plans" on public.rental_plans for select to anon, authenticated using (active = true);
create policy "Staff manage rental plans" on public.rental_plans for all to authenticated
  using ((select private.has_permission('fleet.manage'))) with check ((select private.has_permission('fleet.manage')));

-- Fleet staff-only
create policy "Staff manage fleet drivers" on public.fleet_drivers for all to authenticated
  using ((select private.has_permission('fleet.manage'))) with check ((select private.has_permission('fleet.manage')));

create policy "Staff manage fleet blocks" on public.fleet_blocks for all to authenticated
  using ((select private.has_permission('fleet.manage'))) with check ((select private.has_permission('fleet.manage')));

-- Role definitions & audit logs
create policy "Staff manage role definitions" on public.role_definitions for all to authenticated
  using ((select private.has_permission('staff.manage'))) with check ((select private.has_permission('staff.manage')));

create policy "Staff read audit events" on public.audit_events for select to authenticated
  using ((select private.has_permission('audit.read')));

create policy "Authenticated users append own audit events" on public.audit_events for insert to authenticated
  with check ((select auth.uid()) = actor_id);

-- Policies
create policy "Policy readers view definitions" on public.policy_definitions for select to authenticated
  using ((select private.has_permission('policies.read')));
create policy "Policy writers manage definitions" on public.policy_definitions for all to authenticated
  using ((select private.has_permission('policies.write'))) with check ((select private.has_permission('policies.write')));

create policy "Policy readers view versions" on public.policy_versions for select to authenticated
  using ((select private.has_permission('policies.read')));
create policy "Policy writers manage versions" on public.policy_versions for all to authenticated
  using ((select private.has_permission('policies.write'))) with check ((select private.has_permission('policies.write')));

-- Customer Hub: owner-only
create policy "Users manage own saved travelers" on public.saved_travelers for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

create policy "Users view own wishlist" on public.wishlists for select to authenticated
  using ((select auth.uid()) = user_id);
create policy "Users add to own wishlist" on public.wishlists for insert to authenticated
  with check ((select auth.uid()) = user_id);
create policy "Users remove from own wishlist" on public.wishlists for delete to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users view own notifications" on public.customer_notifications for select to authenticated
  using ((select auth.uid()) = user_id);
create policy "Users mark own notifications read" on public.customer_notifications for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- Support tickets & messages
create policy "Users view own tickets" on public.support_tickets for select to authenticated
  using ((select auth.uid()) = user_id or (select private.has_permission('support.manage')));
create policy "Users create own tickets" on public.support_tickets for insert to authenticated
  with check ((select auth.uid()) = user_id);
create policy "Staff update tickets" on public.support_tickets for update to authenticated
  using ((select private.has_permission('support.manage'))) with check ((select private.has_permission('support.manage')));

create policy "Users view public messages on own tickets" on public.support_messages for select to authenticated
  using (
    (select private.has_permission('support.manage'))
    or (
      internal = false and exists (
        select 1 from public.support_tickets t where t.id = ticket_id and t.user_id = (select auth.uid())
      )
    )
  );
create policy "Users and staff post ticket messages" on public.support_messages for insert to authenticated
  with check (
    (select auth.uid()) = author_id and (
      (select private.has_permission('support.manage'))
      or (
        internal = false and staff_reply = false and exists (
          select 1 from public.support_tickets t where t.id = ticket_id and t.user_id = (select auth.uid())
        )
      )
    )
  );

-- Travel inquiries CRM
create policy "Users and CRM staff view inquiries" on public.travel_inquiries for select to authenticated
  using ((select auth.uid()) = user_id or (select private.has_permission('crm.manage')));
create policy "Users create own inquiries" on public.travel_inquiries for insert to authenticated
  with check ((select auth.uid()) = user_id);
create policy "CRM staff update inquiries" on public.travel_inquiries for update to authenticated
  using ((select private.has_permission('crm.manage'))) with check ((select private.has_permission('crm.manage')));

create policy "Users and CRM view quotations" on public.inquiry_quotations for select to authenticated
  using (
    (select private.has_permission('crm.manage'))
    or (
      state <> 'Draft' and exists (
        select 1 from public.travel_inquiries i where i.id = inquiry_id and i.user_id = (select auth.uid())
      )
    )
  );
create policy "CRM staff manage quotations" on public.inquiry_quotations for all to authenticated
  using ((select private.has_permission('crm.manage'))) with check ((select private.has_permission('crm.manage')));

create policy "CRM staff manage follow ups" on public.inquiry_follow_ups for all to authenticated
  using ((select private.has_permission('crm.manage'))) with check ((select private.has_permission('crm.manage')));

-- Quotes & finance read scopes
create policy "Users view own quotes" on public.quotes for select to authenticated
  using ((select auth.uid()) = user_id or (select private.has_permission('finance.read')));
create policy "Users view own cancellations" on public.cancellations for select to authenticated
  using (
    (select private.has_permission('finance.read'))
    or exists (select 1 from public.bookings b where b.id = booking_id and b.user_id = (select auth.uid()))
  );
create policy "Users view own refunds" on public.refunds for select to authenticated
  using (
    (select private.has_permission('finance.read'))
    or exists (select 1 from public.bookings b where b.id = booking_id and b.user_id = (select auth.uid()))
  );
create policy "Users view own deadline changes" on public.balance_deadline_changes for select to authenticated
  using (
    (select private.has_permission('finance.read'))
    or exists (select 1 from public.bookings b where b.id = booking_id and b.user_id = (select auth.uid()))
  );

-- Partners
create policy "Owners and staff view partners" on public.partners for select to authenticated
  using ((select auth.uid()) = user_id or (select private.has_permission('partners.manage')));
create policy "Users submit partner profile" on public.partners for insert to authenticated
  with check ((select auth.uid()) = user_id);
create policy "Staff manage partners" on public.partners for update to authenticated
  using ((select private.has_permission('partners.manage'))) with check ((select private.has_permission('partners.manage')));

create policy "Owners and staff view contracts" on public.partner_contracts for select to authenticated
  using (
    (select private.has_permission('partners.manage'))
    or exists (select 1 from public.partners p where p.id = partner_id and p.user_id = (select auth.uid()))
  );
create policy "Staff manage contracts" on public.partner_contracts for all to authenticated
  using ((select private.has_permission('partners.manage'))) with check ((select private.has_permission('partners.manage')));

-- Notification admin
create policy "Staff manage notification settings" on public.notification_settings for all to authenticated
  using ((select private.has_permission('notifications.manage'))) with check ((select private.has_permission('notifications.manage')));
create policy "Staff manage notification templates" on public.notification_templates for all to authenticated
  using ((select private.has_permission('notifications.manage'))) with check ((select private.has_permission('notifications.manage')));
create policy "Staff manage notification deliveries" on public.notification_deliveries for all to authenticated
  using ((select private.has_permission('notifications.manage'))) with check ((select private.has_permission('notifications.manage')));
