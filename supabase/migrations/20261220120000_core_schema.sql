-- =============================================================================
-- YatraGenie Core Platform Schema (Supabase / Postgres 17)
-- Covers: Auth profiles & RBAC, Media & Storage, Destinations, Packages,
--         Reviews, Fleet & Route Pricing, Boarding Points, Bookings,
--         Payment Orders, Website CMS & Static Pages.
-- =============================================================================

-- 1. Non-exposed schema for internal auth helpers & privileged functions
create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to authenticated;

-- 2. Shared updated_at trigger function (SECURITY INVOKER)
create or replace function public.set_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.updated_at := timezone('utc', now());
  return new;
end;
$$;

-- 3. Profiles (1:1 with auth.users)
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  user_name text not null default '',
  email text not null,
  wallet_balance numeric(12, 2) not null default 0 check (wallet_balance >= 0),
  loyalty_points integer not null default 0 check (loyalty_points >= 0),
  driving_license_url text,
  kyc_status text not null default 'Pending' check (kyc_status in ('Pending', 'Approved', 'Rejected')),
  contact_phone text not null default '',
  address text not null default '',
  city text not null default '',
  state text not null default '',
  postal_code text not null default '',
  travel_preferences text not null default '',
  email_notifications boolean not null default true,
  marketing_consent boolean not null default false,
  revision uuid not null default gen_random_uuid(),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- 4. Role assignments (kept separate from user-editable metadata)
create table public.user_roles (
  user_id uuid not null references auth.users (id) on delete cascade,
  role text not null check (role in ('Admin', 'Staff', 'Agent', 'Supplier', 'Customer')),
  created_at timestamptz not null default timezone('utc', now()),
  primary key (user_id, role)
);

create index idx_user_roles_role on public.user_roles (role);

-- Private role helpers (never exposed via Data API)
create or replace function private.has_role(required_role text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select (select auth.uid()) is not null and exists (
    select 1
    from public.user_roles ur
    where ur.user_id = (select auth.uid())
      and ur.role = required_role
  );
$$;

create or replace function private.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select private.has_role('Admin');
$$;

revoke all on function private.has_role(text) from public, anon;
revoke all on function private.is_admin() from public, anon;
grant execute on function private.has_role(text) to authenticated;
grant execute on function private.is_admin() to authenticated;

-- Auto-create profile and default Customer role on auth signup
create or replace function private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, email, user_name)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data ->> 'user_name', split_part(coalesce(new.email, ''), '@', 1))
  )
  on conflict (id) do nothing;

  insert into public.user_roles (user_id, role)
  values (new.id, 'Customer')
  on conflict (user_id, role) do nothing;

  return new;
end;
$$;

revoke all on function private.handle_new_user() from public, anon, authenticated;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function private.handle_new_user();

-- Prevent customers from self-modifying wallet/loyalty/KYC fields
create or replace function private.protect_profile_privileged_fields()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if current_user in ('authenticated', 'anon') and not private.is_admin() then
    new.wallet_balance := old.wallet_balance;
    new.loyalty_points := old.loyalty_points;
    new.kyc_status := old.kyc_status;
    new.email := old.email;
  end if;
  new.revision := gen_random_uuid();
  return new;
end;
$$;

create trigger trg_profiles_protect
  before update on public.profiles
  for each row execute function private.protect_profile_privileged_fields();

-- 5. Media assets
create table public.media_assets (
  id bigint generated always as identity primary key,
  file_name text not null,
  storage_path text not null default '',
  storage_url text not null,
  entity_type text not null default 'General',
  entity_id text not null default '',
  is_primary boolean not null default false,
  mime_type text,
  size_bytes bigint check (size_bytes is null or size_bytes >= 0),
  created_at timestamptz not null default timezone('utc', now())
);

create index idx_media_assets_entity on public.media_assets (entity_type, entity_id);

-- 6. Destinations
create table public.destinations (
  id bigint generated always as identity primary key,
  name text not null unique,
  description text not null default '',
  region text not null default '',
  primary_image_id bigint references public.media_assets (id) on delete set null,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index idx_destinations_primary_image on public.destinations (primary_image_id);

create trigger trg_destinations_updated_at
  before update on public.destinations
  for each row execute function public.set_updated_at();

-- 7. Travel packages
create table public.packages (
  id bigint generated always as identity primary key,
  title text not null,
  slug text unique,
  description text not null default '',
  category text not null default '',
  base_price numeric(12, 2) not null check (base_price >= 0),
  duration_days integer not null default 1 check (duration_days >= 1 and duration_days <= 365),
  max_capacity integer not null default 10 check (max_capacity >= 1 and max_capacity <= 100),
  is_available boolean not null default true,
  destination_id bigint references public.destinations (id) on delete set null,
  highlights jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index idx_packages_destination on public.packages (destination_id);
create index idx_packages_available on public.packages (is_available) where is_available = true;

create trigger trg_packages_updated_at
  before update on public.packages
  for each row execute function public.set_updated_at();

-- 8. Package reviews
create table public.package_reviews (
  id bigint generated always as identity primary key,
  package_id bigint not null references public.packages (id) on delete cascade,
  user_id uuid references auth.users (id) on delete set null,
  user_name text not null,
  rating smallint not null check (rating between 1 and 5),
  comment text not null check (char_length(comment) between 1 and 2000),
  created_at timestamptz not null default timezone('utc', now())
);

create index idx_package_reviews_package on public.package_reviews (package_id, created_at desc);
create index idx_package_reviews_user on public.package_reviews (user_id);

-- 9. Vehicle categories, vehicles & route pricing
create table public.vehicle_categories (
  id bigint generated always as identity primary key,
  name text not null unique,
  base_rate_per_km numeric(12, 2) not null default 0 check (base_rate_per_km >= 0),
  base_rate_per_day numeric(12, 2) not null default 0 check (base_rate_per_day >= 0),
  security_deposit numeric(12, 2) not null default 0 check (security_deposit >= 0),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create trigger trg_vehicle_categories_updated_at
  before update on public.vehicle_categories
  for each row execute function public.set_updated_at();

create table public.vehicles (
  id bigint generated always as identity primary key,
  category_id bigint not null references public.vehicle_categories (id) on delete restrict,
  reg_no text not null unique,
  model_name text not null,
  is_self_drive boolean not null default false,
  is_available boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index idx_vehicles_category on public.vehicles (category_id);
create index idx_vehicles_available on public.vehicles (is_available) where is_available = true;

create trigger trg_vehicles_updated_at
  before update on public.vehicles
  for each row execute function public.set_updated_at();

create table public.route_prices (
  id bigint generated always as identity primary key,
  vehicle_category_id bigint not null references public.vehicle_categories (id) on delete cascade,
  from_location text not null,
  to_location text not null,
  price numeric(12, 2) not null check (price > 0),
  created_at timestamptz not null default timezone('utc', now()),
  unique (vehicle_category_id, from_location, to_location)
);

create index idx_route_prices_category on public.route_prices (vehicle_category_id);

-- 10. Boarding points
create table public.boarding_points (
  id bigint generated always as identity primary key,
  name text not null unique,
  created_at timestamptz not null default timezone('utc', now())
);

-- 11. Bookings & passengers
create table public.bookings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete restrict,
  entity_type text not null check (entity_type in ('Vehicle', 'Package')),
  entity_id bigint not null,
  base_price numeric(12, 2) not null check (base_price >= 0),
  extras_price numeric(12, 2) not null default 0 check (extras_price >= 0),
  security_deposit numeric(12, 2) not null default 0 check (security_deposit >= 0),
  tax_amount numeric(12, 2) not null default 0 check (tax_amount >= 0),
  total_amount numeric(12, 2) not null check (total_amount >= 0),
  paid_amount numeric(12, 2) not null default 0 check (paid_amount >= 0),
  status text not null default 'Pending' check (
    status in ('Pending', 'PaymentPending', 'Partial', 'Confirmed', 'PaymentReview', 'Cancelled', 'Expired', 'Completed')
  ),
  reservation_status text not null default 'Held',
  payment_status text not null default 'Unpaid',
  travel_date date not null,
  seat_numbers jsonb not null default '[]'::jsonb,
  razorpay_order_id text,
  from_location text,
  to_location text,
  boarding_point text,
  distance numeric(10, 2),
  hold_expires_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index idx_bookings_user_created on public.bookings (user_id, created_at desc);
create index idx_bookings_entity_date on public.bookings (entity_type, entity_id, travel_date);
create index idx_bookings_active_holds on public.bookings (entity_type, entity_id, travel_date)
  where status in ('Pending', 'PaymentPending', 'Partial', 'Confirmed');
create index idx_bookings_razorpay_order on public.bookings (razorpay_order_id) where razorpay_order_id is not null;

create trigger trg_bookings_updated_at
  before update on public.bookings
  for each row execute function public.set_updated_at();

create table public.booking_passengers (
  id bigint generated always as identity primary key,
  booking_id uuid not null references public.bookings (id) on delete cascade,
  full_name text not null,
  age smallint not null check (age between 0 and 120),
  gender text not null,
  identity_number text
);

create index idx_booking_passengers_booking on public.booking_passengers (booking_id);

-- 12. Payment orders (server-authoritative Razorpay tracking)
create table public.payment_orders (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.bookings (id) on delete restrict,
  user_id uuid not null references auth.users (id) on delete restrict,
  razorpay_order_id text not null unique,
  razorpay_payment_id text unique,
  amount_paise bigint not null check (amount_paise > 0),
  currency text not null default 'INR',
  status text not null default 'Created' check (status in ('Created', 'Captured', 'Failed', 'Refunded')),
  verified_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index idx_payment_orders_booking on public.payment_orders (booking_id);
create index idx_payment_orders_user on public.payment_orders (user_id);

create trigger trg_payment_orders_updated_at
  before update on public.payment_orders
  for each row execute function public.set_updated_at();

-- 13. Website CMS versions (drives Home, Navbar, Footer)
create table public.site_versions (
  id uuid primary key default gen_random_uuid(),
  version integer not null,
  state text not null default 'Draft' check (state in ('Draft', 'Published', 'Inactive', 'Archived')),
  revision uuid not null default gen_random_uuid(),
  content jsonb not null,
  effective_from timestamptz not null default timezone('utc', now()),
  effective_to timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  published_at timestamptz,
  updated_at timestamptz not null default timezone('utc', now())
);

create unique index idx_site_versions_single_published
  on public.site_versions (state) where state = 'Published';

create trigger trg_site_versions_updated_at
  before update on public.site_versions
  for each row execute function public.set_updated_at();

-- 14. Simple static CMS pages (/pages/:slug)
create table public.cms_pages (
  slug text primary key,
  title text not null,
  content text not null default '',
  is_published boolean not null default true,
  updated_at timestamptz not null default timezone('utc', now())
);

create trigger trg_cms_pages_updated_at
  before update on public.cms_pages
  for each row execute function public.set_updated_at();

-- 15. Public aggregate availability RPC (returns NO personal data)
create or replace function public.get_booking_availability(
  p_entity_type text,
  p_entity_id bigint,
  p_travel_date date
)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_occupied jsonb := '[]'::jsonb;
  v_reserved boolean := false;
  v_capacity integer := null;
  v_remaining integer := null;
begin
  if p_entity_type not in ('Package', 'Vehicle') then
    raise exception 'Invalid entity type: %', p_entity_type;
  end if;

  if p_entity_type = 'Package' then
    select p.max_capacity into v_capacity
    from public.packages p
    where p.id = p_entity_id and p.is_available = true;

    select coalesce(jsonb_agg(distinct seat.val), '[]'::jsonb)
    into v_occupied
    from public.bookings b
    cross join lateral jsonb_array_elements_text(b.seat_numbers) as seat(val)
    where b.entity_type = 'Package'
      and b.entity_id = p_entity_id
      and b.travel_date = p_travel_date
      and (
        b.status in ('Confirmed', 'Partial')
        or (b.status in ('Pending', 'PaymentPending') and (b.hold_expires_at is null or b.hold_expires_at > now()))
      );

    if v_capacity is not null then
      v_remaining := greatest(v_capacity - jsonb_array_length(v_occupied), 0);
    end if;
  else
    select exists (
      select 1
      from public.bookings b
      where b.entity_type = 'Vehicle'
        and b.entity_id = p_entity_id
        and b.travel_date = p_travel_date
        and (
          b.status in ('Confirmed', 'Partial')
          or (b.status in ('Pending', 'PaymentPending') and (b.hold_expires_at is null or b.hold_expires_at > now()))
        )
    ) into v_reserved;
  end if;

  return jsonb_build_object(
    'occupiedSeats', v_occupied,
    'isReserved', v_reserved,
    'remaining', v_remaining
  );
end;
$$;

revoke all on function public.get_booking_availability(text, bigint, date) from public;
grant execute on function public.get_booking_availability(text, bigint, date) to anon, authenticated;

-- 16. Enable Row Level Security on every exposed table
alter table public.profiles enable row level security;
alter table public.user_roles enable row level security;
alter table public.media_assets enable row level security;
alter table public.destinations enable row level security;
alter table public.packages enable row level security;
alter table public.package_reviews enable row level security;
alter table public.vehicle_categories enable row level security;
alter table public.vehicles enable row level security;
alter table public.route_prices enable row level security;
alter table public.boarding_points enable row level security;
alter table public.bookings enable row level security;
alter table public.booking_passengers enable row level security;
alter table public.payment_orders enable row level security;
alter table public.site_versions enable row level security;
alter table public.cms_pages enable row level security;

-- 17. Explicit Data API role grants (least privilege)
revoke all on all tables in schema public from anon, authenticated;

-- Public read tables
grant select on public.media_assets to anon, authenticated;
grant select on public.destinations to anon, authenticated;
grant select on public.packages to anon, authenticated;
grant select on public.package_reviews to anon, authenticated;
grant select on public.vehicle_categories to anon, authenticated;
grant select on public.vehicles to anon, authenticated;
grant select on public.route_prices to anon, authenticated;
grant select on public.boarding_points to anon, authenticated;
grant select on public.site_versions to anon, authenticated;
grant select on public.cms_pages to anon, authenticated;

-- Authenticated user self-service & admin management grants
grant select, update on public.profiles to authenticated;
grant select on public.user_roles to authenticated;
grant insert, delete on public.package_reviews to authenticated;
grant select on public.bookings to authenticated;
grant select on public.booking_passengers to authenticated;
grant select on public.payment_orders to authenticated;

-- Admin write grants (enforced by RLS is_admin())
grant insert, update, delete on public.media_assets to authenticated;
grant insert, update, delete on public.destinations to authenticated;
grant insert, update, delete on public.packages to authenticated;
grant insert, update, delete on public.vehicle_categories to authenticated;
grant insert, update, delete on public.vehicles to authenticated;
grant insert, update, delete on public.route_prices to authenticated;
grant insert, update, delete on public.boarding_points to authenticated;
grant insert, update, delete on public.site_versions to authenticated;
grant insert, update, delete on public.cms_pages to authenticated;
grant update on public.bookings to authenticated;
grant insert, delete on public.user_roles to authenticated;

-- Note: Direct INSERT on bookings / payment_orders is intentionally withheld from
-- anon & authenticated so bookings and payment amounts are created exclusively
-- inside the server-authoritative Edge Functions using service_role.

-- 18. RLS Policies (using TO <role>, never deprecated auth.role(), never user_metadata)

-- profiles
create policy "Users can view own profile"
  on public.profiles for select
  to authenticated
  using ((select auth.uid()) = id);

create policy "Admins can view all profiles"
  on public.profiles for select
  to authenticated
  using ((select private.is_admin()));

create policy "Users can update own profile"
  on public.profiles for update
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

create policy "Admins can update all profiles"
  on public.profiles for update
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

-- user_roles
create policy "Users can read own roles"
  on public.user_roles for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "Admins can manage roles"
  on public.user_roles for all
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

-- media_assets
create policy "Public can view media assets"
  on public.media_assets for select
  to anon, authenticated
  using (true);

create policy "Admins can manage media assets"
  on public.media_assets for all
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

-- destinations
create policy "Public can view destinations"
  on public.destinations for select
  to anon, authenticated
  using (true);

create policy "Admins can manage destinations"
  on public.destinations for all
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

-- packages
create policy "Public can view available packages"
  on public.packages for select
  to anon, authenticated
  using (is_available = true);

create policy "Admins can view all packages"
  on public.packages for select
  to authenticated
  using ((select private.is_admin()));

create policy "Admins can insert packages"
  on public.packages for insert
  to authenticated
  with check ((select private.is_admin()));

create policy "Admins can update packages"
  on public.packages for update
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

create policy "Admins can delete packages"
  on public.packages for delete
  to authenticated
  using ((select private.is_admin()));

-- package_reviews
create policy "Public can view package reviews"
  on public.package_reviews for select
  to anon, authenticated
  using (true);

create policy "Authenticated users can post own reviews"
  on public.package_reviews for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users can delete own reviews"
  on public.package_reviews for delete
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "Admins can delete any review"
  on public.package_reviews for delete
  to authenticated
  using ((select private.is_admin()));

-- vehicle_categories
create policy "Public can view vehicle categories"
  on public.vehicle_categories for select
  to anon, authenticated
  using (true);

create policy "Admins can manage vehicle categories"
  on public.vehicle_categories for all
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

-- vehicles
create policy "Public can view available vehicles"
  on public.vehicles for select
  to anon, authenticated
  using (is_available = true);

create policy "Admins can view all vehicles"
  on public.vehicles for select
  to authenticated
  using ((select private.is_admin()));

create policy "Admins can insert vehicles"
  on public.vehicles for insert
  to authenticated
  with check ((select private.is_admin()));

create policy "Admins can update vehicles"
  on public.vehicles for update
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

create policy "Admins can delete vehicles"
  on public.vehicles for delete
  to authenticated
  using ((select private.is_admin()));

-- route_prices
create policy "Public can view route prices"
  on public.route_prices for select
  to anon, authenticated
  using (true);

create policy "Admins can manage route prices"
  on public.route_prices for all
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

-- boarding_points
create policy "Public can view boarding points"
  on public.boarding_points for select
  to anon, authenticated
  using (true);

create policy "Admins can manage boarding points"
  on public.boarding_points for all
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

-- bookings
create policy "Users can view own bookings"
  on public.bookings for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "Admins can view all bookings"
  on public.bookings for select
  to authenticated
  using ((select private.is_admin()));

create policy "Admins can update bookings"
  on public.bookings for update
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

-- booking_passengers
create policy "Users can view passengers of own bookings"
  on public.booking_passengers for select
  to authenticated
  using (
    exists (
      select 1 from public.bookings b
      where b.id = booking_id and b.user_id = (select auth.uid())
    )
  );

create policy "Admins can view all booking passengers"
  on public.booking_passengers for select
  to authenticated
  using ((select private.is_admin()));

-- payment_orders
create policy "Users can view own payment orders"
  on public.payment_orders for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "Admins can view all payment orders"
  on public.payment_orders for select
  to authenticated
  using ((select private.is_admin()));

-- site_versions
create policy "Public can view published site version"
  on public.site_versions for select
  to anon, authenticated
  using (state = 'Published');

create policy "Admins can manage site versions"
  on public.site_versions for all
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

-- cms_pages
create policy "Public can view published CMS pages"
  on public.cms_pages for select
  to anon, authenticated
  using (is_published = true);

create policy "Admins can manage CMS pages"
  on public.cms_pages for all
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

-- 19. Storage buckets & policies (upsert requires INSERT + SELECT + UPDATE)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('media', 'media', true, 10485760, array['image/jpeg', 'image/png', 'image/webp', 'image/gif']),
  ('kyc', 'kyc', false, 10485760, array['image/jpeg', 'image/png', 'image/webp', 'application/pdf'])
on conflict (id) do nothing;

-- Public media bucket: anyone can view, admins can upload/replace/delete
create policy "Public read access for media bucket"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'media');

create policy "Admins can upload to media bucket"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'media' and (select private.is_admin()));

create policy "Admins can update media bucket objects"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'media' and (select private.is_admin()))
  with check (bucket_id = 'media' and (select private.is_admin()));

create policy "Admins can delete media bucket objects"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'media' and (select private.is_admin()));

-- Private KYC bucket: folder prefix must match auth.uid()
create policy "Users can view own kyc documents"
  on storage.objects for select
  to authenticated
  using (bucket_id = 'kyc' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "Users can upload own kyc documents"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'kyc' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "Users can update own kyc documents"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'kyc' and (storage.foldername(name))[1] = (select auth.uid())::text)
  with check (bucket_id = 'kyc' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "Users can delete own kyc documents"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'kyc' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "Admins can view all kyc documents"
  on storage.objects for select
  to authenticated
  using (bucket_id = 'kyc' and (select private.is_admin()));
