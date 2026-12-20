-- =============================================================================
-- YatraGenie Core Seed Data (safe for local dev / fresh projects)
-- Uses existing frontend images from public/images/*.webp
-- =============================================================================

-- Media assets (referencing bundled public images)
insert into public.media_assets (file_name, storage_path, storage_url, entity_type, entity_id, is_primary, mime_type)
select v.file_name, v.storage_path, v.storage_url, v.entity_type, v.entity_id, v.is_primary, 'image/webp'
from (values
  ('mountain-escape.webp', 'seed/mountain-escape.webp', '/images/mountain-escape.webp', 'Destination', '1', true),
  ('coastal-escape.webp', 'seed/coastal-escape.webp', '/images/coastal-escape.webp', 'Destination', '2', true),
  ('nature-escape.webp', 'seed/nature-escape.webp', '/images/nature-escape.webp', 'Destination', '3', true),
  ('open-road.webp', 'seed/open-road.webp', '/images/open-road.webp', 'Fleet', 'hero', true)
) as v(file_name, storage_path, storage_url, entity_type, entity_id, is_primary)
where not exists (
  select 1 from public.media_assets m where m.storage_path = v.storage_path
);

-- Destinations
insert into public.destinations (name, description, region, primary_image_id)
values
  ('Himachal Heights', 'Alpine passes, pine valleys, and calm mountain retreats.', 'North India', (select id from public.media_assets where file_name = 'mountain-escape.webp' limit 1)),
  ('Goa Coast', 'Sunlit beaches, heritage quarters, and relaxed coastal roads.', 'West India', (select id from public.media_assets where file_name = 'coastal-escape.webp' limit 1)),
  ('Kerala Backwaters', 'Slow lagoons, tea hills, and lush green waterways.', 'South India', (select id from public.media_assets where file_name = 'nature-escape.webp' limit 1))
on conflict (name) do nothing;

-- Travel packages
insert into public.packages (title, slug, description, category, base_price, duration_days, max_capacity, is_available, destination_id, highlights)
values
  (
    'Manali & Solang Escape',
    'manali-solang-escape',
    'Four serene days in the Kullu Valley with mountain drives, local stays, and guided day hikes.',
    'Mountains',
    14999.00,
    4,
    18,
    true,
    (select id from public.destinations where name = 'Himachal Heights' limit 1),
    '["Scenic valley transfers", "Boutique hillside stay", "Solang viewpoint excursion", "Daily breakfast"]'::jsonb
  ),
  (
    'Goa Coastal Unwind',
    'goa-coastal-unwind',
    'A balanced beach and heritage getaway covering North Goa coves and Fontainhas walks.',
    'Beach',
    12499.00,
    3,
    20,
    true,
    (select id from public.destinations where name = 'Goa Coast' limit 1),
    '["Beachfront hotel stay", "Old Goa heritage walk", "Private airport pickup", "Sunset cruise option"]'::jsonb
  ),
  (
    'Munnar & Alleppey Circuit',
    'munnar-alleppey-circuit',
    'Mist-covered tea plantations paired with an overnight houseboat through tranquil backwaters.',
    'Nature',
    18999.00,
    5,
    16,
    true,
    (select id from public.destinations where name = 'Kerala Backwaters' limit 1),
    '["Tea estate guided tour", "Houseboat overnight stay", "All backwater meals", "Private AC transfers"]'::jsonb
  )
on conflict (slug) do nothing;

-- Vehicle categories
insert into public.vehicle_categories (name, base_rate_per_km, base_rate_per_day, security_deposit)
values
  ('Sedan', 13.00, 2600.00, 2000.00),
  ('SUV', 18.00, 3800.00, 3500.00),
  ('Tempo Traveller', 26.00, 5800.00, 5000.00)
on conflict (name) do nothing;

-- Vehicles
insert into public.vehicles (category_id, reg_no, model_name, is_self_drive, is_available)
values
  ((select id from public.vehicle_categories where name = 'Sedan' limit 1), 'DL-01-YG-1001', 'Toyota Etios / Dzire', false, true),
  ((select id from public.vehicle_categories where name = 'SUV' limit 1), 'DL-01-YG-2002', 'Toyota Innova Crysta', false, true),
  ((select id from public.vehicle_categories where name = 'SUV' limit 1), 'MH-02-YG-3003', 'Mahindra XUV700', true, true),
  ((select id from public.vehicle_categories where name = 'Tempo Traveller' limit 1), 'DL-01-YG-4004', 'Force Urbania 12-Seater', false, true)
on conflict (reg_no) do nothing;

-- Route prices
insert into public.route_prices (vehicle_category_id, from_location, to_location, price)
values
  ((select id from public.vehicle_categories where name = 'Sedan' limit 1), 'Delhi', 'Jaipur', 3800.00),
  ((select id from public.vehicle_categories where name = 'SUV' limit 1), 'Delhi', 'Manali', 11500.00),
  ((select id from public.vehicle_categories where name = 'SUV' limit 1), 'Mumbai', 'Goa', 12900.00),
  ((select id from public.vehicle_categories where name = 'Tempo Traveller' limit 1), 'Delhi', 'Rishikesh', 9500.00)
on conflict (vehicle_category_id, from_location, to_location) do nothing;

-- Boarding points
insert into public.boarding_points (name)
values
  ('New Delhi Railway Station'),
  ('IGI Airport Terminal 3'),
  ('ISBT Kashmere Gate'),
  ('Chandigarh Sector 43'),
  ('Mumbai Airport T2')
on conflict (name) do nothing;

-- Static CMS pages
insert into public.cms_pages (slug, title, content, is_published)
values
  ('about', 'About YatraGenie', E'YatraGenie brings curated holiday packages and reliable vehicle rentals together with transparent pricing and dedicated trip support.\n\nWhether you are planning a weekend escape or a multi-day family circuit, every fare and policy is clearly shown before you confirm your reservation.', true),
  ('contact', 'Contact our travel team', E'Have questions about a package, departure date, or custom itinerary?\n\nEmail: hello@yatragenie.example\nPhone: +91 00000 00000\nHours: Mon–Sat, 9:00 AM – 7:00 PM IST', true),
  ('privacy', 'Privacy policy', E'We collect only the traveler and contact details required to manage your reservations, issue invoices, and provide trip support.\n\nAll access is protected by row-level security and encrypted transport.', true),
  ('terms', 'Terms and conditions', E'Standard fares shown on listing pages are per traveler and exclude optional add-ons or applicable taxes until reviewed in your quote.\n\nCancellation and refund eligibility depend on the policy accepted at booking time.', true)
on conflict (slug) do nothing;

-- Published website CMS version (matches SiteDraft in src/api/site.ts)
insert into public.site_versions (version, state, content, published_at)
select
  1,
  'Published',
  '{
    "brandName": "YatraGenie",
    "tagline": "A little further. A little freer.",
    "logoUrl": "",
    "footerDescription": "Curated holiday packages and reliable vehicle rentals designed for calm, transparent travel.",
    "footerCaption": "Crafted for smooth journeys across India.",
    "contactHeadline": "Planning something custom?",
    "contactLabel": "Help & support",
    "contactUrl": "/pages/contact",
    "contactEmail": "hello@yatragenie.example",
    "contactPhone": "",
    "pageTitle": "YatraGenie — A little further. A little freer.",
    "pageDescription": "Discover travel packages and vehicle rentals with YatraGenie.",
    "canonicalBaseUrl": "",
    "allowIndexing": false,
    "effectiveFrom": "2026-01-01T00:00:00.000Z",
    "effectiveTo": null,
    "navigation": [
      { "key": "home", "parentKey": null, "area": "Header", "label": "Home", "url": "/", "displayOrder": 1, "enabled": true },
      { "key": "packages", "parentKey": null, "area": "Header", "label": "Packages", "url": "/packages", "displayOrder": 2, "enabled": true },
      { "key": "rentals", "parentKey": null, "area": "Header", "label": "Rentals", "url": "/#fleet", "displayOrder": 3, "enabled": true },
      { "key": "bookings", "parentKey": null, "area": "Header", "label": "My trips", "url": "/my-bookings", "displayOrder": 4, "enabled": true },
      { "key": "explore-packages", "parentKey": null, "area": "FooterExplore", "label": "Holiday packages", "url": "/packages", "displayOrder": 1, "enabled": true },
      { "key": "explore-fleet", "parentKey": null, "area": "FooterExplore", "label": "Vehicle rentals", "url": "/#fleet", "displayOrder": 2, "enabled": true },
      { "key": "company-about", "parentKey": null, "area": "FooterCompany", "label": "About us", "url": "/pages/about", "displayOrder": 1, "enabled": true },
      { "key": "company-privacy", "parentKey": null, "area": "FooterCompany", "label": "Privacy policy", "url": "/pages/privacy", "displayOrder": 2, "enabled": true },
      { "key": "company-terms", "parentKey": null, "area": "FooterCompany", "label": "Terms & conditions", "url": "/pages/terms", "displayOrder": 3, "enabled": true }
    ],
    "sections": [
      {
        "key": "hero",
        "kind": "Hero",
        "displayOrder": 1,
        "enabled": true,
        "title": "A little further.",
        "emphasis": "A little freer.",
        "kicker": "CURATED TRAVEL & FLEET",
        "description": "Thoughtfully planned holiday packages and dependable vehicle rentals — with clear pricing before you book.",
        "imageUrl": "/images/mountain-escape.webp",
        "linkLabel": "Explore packages",
        "linkUrl": "/packages",
        "publishFrom": null,
        "publishUntil": null,
        "items": []
      },
      {
        "key": "search",
        "kind": "SearchPanel",
        "displayOrder": 2,
        "enabled": true,
        "title": "Where next?",
        "emphasis": "",
        "kicker": "",
        "description": "",
        "imageUrl": "",
        "linkLabel": "",
        "linkUrl": "",
        "publishFrom": null,
        "publishUntil": null,
        "items": []
      },
      {
        "key": "packages",
        "kind": "PackageGrid",
        "displayOrder": 3,
        "enabled": true,
        "title": "Journeys worth",
        "emphasis": "taking",
        "kicker": "HANDPICKED PACKAGES",
        "description": "Clear itineraries with upfront fares.",
        "imageUrl": "",
        "linkLabel": "View all",
        "linkUrl": "/packages",
        "publishFrom": null,
        "publishUntil": null,
        "items": []
      },
      {
        "key": "inspiration",
        "kind": "Inspiration",
        "displayOrder": 4,
        "enabled": true,
        "title": "Find your",
        "emphasis": "pace",
        "kicker": "TRAVEL MOODS",
        "description": "Pick a landscape and start exploring.",
        "imageUrl": "",
        "linkLabel": "Browse all",
        "linkUrl": "/packages",
        "publishFrom": null,
        "publishUntil": null,
        "items": [
          { "displayOrder": 1, "title": "Mountains", "body": "Quiet alpine mornings", "imageUrl": "/images/mountain-escape.webp", "linkUrl": "/packages?q=Manali", "icon": "Mountain", "packageId": null },
          { "displayOrder": 2, "title": "Coast", "body": "Salt air & slow sunsets", "imageUrl": "/images/coastal-escape.webp", "linkUrl": "/packages?q=Goa", "icon": "Waves", "packageId": null },
          { "displayOrder": 3, "title": "Nature", "body": "Tea hills & backwaters", "imageUrl": "/images/nature-escape.webp", "linkUrl": "/packages?q=Kerala", "icon": "Trees", "packageId": null }
        ]
      },
      {
        "key": "fleet",
        "kind": "Fleet",
        "displayOrder": 5,
        "enabled": true,
        "title": "Take the",
        "emphasis": "open road",
        "kicker": "VEHICLE RENTALS",
        "description": "Self-drive and chauffeured vehicles maintained for highway comfort and transparent route fares.",
        "imageUrl": "/images/open-road.webp",
        "linkLabel": "View all vehicles",
        "linkUrl": "/#fleet",
        "publishFrom": null,
        "publishUntil": null,
        "items": [
          { "displayOrder": 1, "title": "Verified, sanitized vehicles", "body": "", "imageUrl": "", "linkUrl": "", "icon": "ShieldCheck", "packageId": null },
          { "displayOrder": 2, "title": "Self-drive or experienced chauffeur", "body": "", "imageUrl": "", "linkUrl": "", "icon": "Car", "packageId": null },
          { "displayOrder": 3, "title": "Upfront route fares with Razorpay", "body": "", "imageUrl": "", "linkUrl": "", "icon": "MapPin", "packageId": null }
        ]
      },
      {
        "key": "values",
        "kind": "ValueProps",
        "displayOrder": 6,
        "enabled": true,
        "title": "Travel made",
        "emphasis": "simple",
        "kicker": "WHY YATRAGENIE",
        "description": "No hidden steps — just clear plans and reliable support.",
        "imageUrl": "",
        "linkLabel": "",
        "linkUrl": "",
        "publishFrom": null,
        "publishUntil": null,
        "items": [
          { "displayOrder": 1, "title": "Transparent pricing", "body": "See base fare, taxes, and policies clearly before paying.", "imageUrl": "", "linkUrl": "", "icon": "ShieldCheck", "packageId": null },
          { "displayOrder": 2, "title": "Real human support", "body": "Reach our travel desk whenever plans shift.", "imageUrl": "", "linkUrl": "", "icon": "Headphones", "packageId": null },
          { "displayOrder": 3, "title": "Flexible journeys", "body": "Choose curated packages or build a custom trip.", "imageUrl": "", "linkUrl": "", "icon": "Heart", "packageId": null }
        ]
      },
      {
        "key": "cta",
        "kind": "CallToAction",
        "displayOrder": 7,
        "enabled": true,
        "title": "Need a custom",
        "emphasis": "itinerary?",
        "kicker": "TALK TO US",
        "description": "Tell us where you want to go and our team will prepare a tailored plan.",
        "imageUrl": "",
        "linkLabel": "Contact our team",
        "linkUrl": "/pages/contact",
        "publishFrom": null,
        "publishUntil": null,
        "items": []
      }
    ]
  }'::jsonb,
  timezone('utc', now())
where not exists (
  select 1 from public.site_versions where state = 'Published'
);
