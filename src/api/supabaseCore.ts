import type {
  ApiResponse,
  Booking,
  BookingRequest,
  Destination,
  Review,
  RoutePrice,
  TravelPackage,
  Vehicle,
  VehicleCategory,
} from '../types';
import type { AuthRequest, AuthResponse } from './auth';
import type { BoardingPoint } from './settings';
import type { SiteVersion } from './site';
import {
  REFRESH_TOKEN_KEY,
  supabaseAuth,
  supabaseFunction,
  supabaseRest,
  supabaseRestWithCount,
  supabaseUpload,
} from './supabaseClient';

const ok = <T>(data: T, message = 'OK', statusCode = 200): ApiResponse<T> => ({
  success: true,
  message,
  data,
  statusCode,
});

// ---- Database row interfaces (snake_case from PostgREST) ----
interface DbMedia {
  id: number;
  file_name: string;
  storage_url: string;
  entity_type: string;
  entity_id: string;
  is_primary: boolean;
}

interface DbDestination {
  id: number;
  name: string;
  description: string;
  region: string;
  primary_image_id: number | null;
  primary_image?: DbMedia | null;
}

interface DbPackage {
  id: number;
  title: string;
  description: string;
  category: string;
  base_price: number;
  duration_days: number;
  max_capacity: number;
  is_available: boolean;
  destination_id: number | null;
  highlights: string[] | null;
  destination?: DbDestination | null;
}

interface DbReview {
  id: number;
  user_name: string;
  rating: number;
  comment: string;
  created_at: string;
}

interface DbVehicleCategory {
  id: number;
  name: string;
  base_rate_per_km: number;
  base_rate_per_day: number;
  security_deposit: number;
}

interface DbVehicle {
  id: number;
  category_id: number;
  reg_no: string;
  model_name: string;
  is_self_drive: boolean;
  is_available: boolean;
  category?: DbVehicleCategory | null;
}

interface DbRoutePrice {
  id: number;
  vehicle_category_id: number;
  from_location: string;
  to_location: string;
  price: number;
  vehicle_category?: DbVehicleCategory | null;
}

interface DbBooking {
  id: string;
  user_id: string;
  entity_type: 'Vehicle' | 'Package';
  entity_id: number;
  base_price: number;
  extras_price: number;
  security_deposit: number;
  tax_amount: number;
  total_amount: number;
  paid_amount: number;
  status: string;
  reservation_status: string;
  payment_status: string;
  travel_date: string;
  seat_numbers: string[] | null;
  razorpay_order_id: string | null;
  from_location: string | null;
  to_location: string | null;
  boarding_point: string | null;
  distance: number | null;
  hold_expires_at: string | null;
}

interface DbSiteVersion {
  id: string;
  version: number;
  state: SiteVersion['state'];
  revision: string;
  created_at: string;
  published_at: string | null;
  content: SiteVersion['content'];
}

// ---- Mappers ----
const mapCategory = (c: DbVehicleCategory): VehicleCategory => ({
  id: c.id,
  name: c.name,
  baseRatePerKm: Number(c.base_rate_per_km),
  baseRatePerDay: Number(c.base_rate_per_day),
  securityDeposit: Number(c.security_deposit),
});

const mapDestination = (d: DbDestination): Destination => ({
  id: d.id,
  name: d.name,
  description: d.description,
  region: d.region,
  primaryImageId: d.primary_image_id ?? 0,
  primaryImage: d.primary_image
    ? {
        id: d.primary_image.id,
        fileName: d.primary_image.file_name,
        storageUrl: d.primary_image.storage_url,
        entityType: d.primary_image.entity_type,
        entityId: d.primary_image.entity_id,
        isPrimary: d.primary_image.is_primary,
      }
    : undefined,
});

const mapPackage = (p: DbPackage): TravelPackage => ({
  id: p.id,
  title: p.title,
  description: p.description,
  category: p.category,
  basePrice: Number(p.base_price),
  durationDays: p.duration_days,
  maxCapacity: p.max_capacity,
  isAvailable: p.is_available,
  destinationId: p.destination_id ?? 0,
  destination: p.destination ? mapDestination(p.destination) : undefined,
  highlightsJson: JSON.stringify(p.highlights ?? []),
  highlights: p.highlights ?? [],
});

const mapBooking = (b: DbBooking): Booking => ({
  id: b.id,
  userId: b.user_id,
  entityType: b.entity_type,
  entityId: b.entity_id,
  basePrice: Number(b.base_price),
  extrasPrice: Number(b.extras_price),
  securityDeposit: Number(b.security_deposit),
  taxAmount: Number(b.tax_amount),
  totalAmount: Number(b.total_amount),
  paidAmount: Number(b.paid_amount),
  balanceDue: Math.max(0, Number(b.total_amount) - Number(b.paid_amount)),
  status: b.status,
  reservationStatus: b.reservation_status,
  paymentStatus: b.payment_status,
  travelDate: b.travel_date,
  seatNumbersJson: JSON.stringify(b.seat_numbers ?? []),
  razorpayOrderId: b.razorpay_order_id ?? undefined,
  fromLocation: b.from_location ?? undefined,
  toLocation: b.to_location ?? undefined,
  boardingPoint: b.boarding_point ?? undefined,
  distance: b.distance ?? undefined,
  holdExpiresAt: b.hold_expires_at ?? undefined,
});

// ---- Auth ----
export async function sbRegister(data: AuthRequest): Promise<{ message: string }> {
  await supabaseAuth('/signup', {
    method: 'POST',
    body: JSON.stringify({ email: data.email, password: data.password }),
  });
  return { message: 'Account created. Please verify your email if required, then sign in.' };
}

export async function sbLogin(data: AuthRequest): Promise<AuthResponse> {
  const session = await supabaseAuth<{
    access_token: string;
    refresh_token: string;
    user: { id: string; email: string };
  }>('/token?grant_type=password', {
    method: 'POST',
    body: JSON.stringify({ email: data.email, password: data.password }),
  });

  if (session.refresh_token) {
    localStorage.setItem(REFRESH_TOKEN_KEY, session.refresh_token);
  }

  const roleRows = await supabaseRest<{ role: string }[]>(
    `user_roles?user_id=eq.${encodeURIComponent(session.user.id)}&select=role`,
    { accessToken: session.access_token }
  ).catch(() => [] as { role: string }[]);

  return {
    token: session.access_token,
    user: {
      id: session.user.id,
      email: session.user.email,
      roles: roleRows.map((r) => r.role),
    },
  };
}

export async function sbLogout(): Promise<void> {
  await supabaseAuth('/logout', { method: 'POST' }).catch(() => undefined);
  localStorage.removeItem(REFRESH_TOKEN_KEY);
  localStorage.removeItem('yatra_has_session');
}

export async function sbRecoverPassword(email: string): Promise<void> {
  await supabaseAuth('/recover', {
    method: 'POST',
    body: JSON.stringify({ email }),
  });
}

export async function sbResendVerification(email: string): Promise<void> {
  await supabaseAuth('/resend', {
    method: 'POST',
    body: JSON.stringify({ type: 'signup', email }),
  });
}

export async function sbUpdatePassword(newPassword: string): Promise<void> {
  await supabaseAuth('/user', {
    method: 'PUT',
    body: JSON.stringify({ password: newPassword }),
  });
}

export async function sbCurrentUserId(): Promise<string> {
  const user = await supabaseAuth<{ id: string }>('/user', { method: 'GET' });
  return user.id;
}

// ---- Public Catalog & CMS ----
export async function sbGetPublicSite(): Promise<SiteVersion> {
  const rows = await supabaseRest<DbSiteVersion[]>(
    'site_versions?state=eq.Published&select=*&limit=1'
  );
  if (!rows[0]) throw new Error('No published site version found.');
  const v = rows[0];
  return {
    id: v.id,
    version: v.version,
    state: v.state,
    revision: v.revision,
    createdAt: v.created_at,
    publishedAt: v.published_at,
    content: v.content,
  };
}

export async function sbGetCmsPage(slug: string): Promise<{ title: string; content: string }> {
  const rows = await supabaseRest<{ title: string; content: string }[]>(
    `cms_pages?slug=eq.${encodeURIComponent(slug)}&select=title,content&limit=1`
  );
  if (!rows[0]) throw new Error('Page not found.');
  return rows[0];
}

export async function sbSaveCmsPage(
  slug: string,
  title: string,
  content: string
): Promise<void> {
  await supabaseRest('cms_pages?on_conflict=slug', {
    method: 'POST',
    prefer: 'resolution=merge-duplicates',
    body: JSON.stringify({ slug, title, content, is_published: true }),
  });
}

export async function sbGetDestinations(): Promise<ApiResponse<Destination[]>> {
  const rows = await supabaseRest<DbDestination[]>(
    'destinations?select=*,primary_image:media_assets(*)&order=name.asc'
  );
  return ok(rows.map(mapDestination));
}

export async function sbSaveDestination(
  destination: Partial<Destination> & { name: string }
): Promise<ApiResponse<Destination>> {
  const payload = {
    name: destination.name,
    description: destination.description ?? '',
    region: destination.region ?? '',
    primary_image_id: destination.primaryImageId || null,
  };
  const rows = destination.id
    ? await supabaseRest<DbDestination[]>(
        `destinations?id=eq.${destination.id}&select=*,primary_image:media_assets(*)`,
        {
          method: 'PATCH',
          prefer: 'return=representation',
          body: JSON.stringify(payload),
        }
      )
    : await supabaseRest<DbDestination[]>(
        'destinations?select=*,primary_image:media_assets(*)',
        {
          method: 'POST',
          prefer: 'return=representation',
          body: JSON.stringify(payload),
        }
      );
  return ok(mapDestination(rows[0]));
}

export async function sbUploadDestinationImage(
  destinationId: number,
  file: File
): Promise<ApiResponse<{ id: number; storageUrl: string }>> {
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
  const uploaded = await supabaseUpload(
    'media',
    `destinations/${destinationId}/${Date.now()}-${safeName}`,
    file
  );
  const rows = await supabaseRest<DbMedia[]>('media_assets', {
    method: 'POST',
    prefer: 'return=representation',
    body: JSON.stringify({
      file_name: file.name,
      storage_path: uploaded.path,
      storage_url: uploaded.publicUrl,
      entity_type: 'Destination',
      entity_id: String(destinationId),
      is_primary: true,
      mime_type: file.type,
      size_bytes: file.size,
    }),
  });
  return ok({ id: rows[0].id, storageUrl: rows[0].storage_url });
}

export async function sbGetPackages(): Promise<ApiResponse<TravelPackage[]>> {
  const rows = await supabaseRest<DbPackage[]>(
    'packages?select=*,destination:destinations(*,primary_image:media_assets(*))&order=id.asc'
  );
  return ok(rows.map(mapPackage));
}

export async function sbGetPackageById(id: number): Promise<ApiResponse<TravelPackage>> {
  const [pkgRows, reviewRows] = await Promise.all([
    supabaseRest<DbPackage[]>(
      `packages?id=eq.${id}&select=*,destination:destinations(*,primary_image:media_assets(*))&limit=1`
    ),
    supabaseRest<DbReview[]>(
      `package_reviews?package_id=eq.${id}&select=id,user_name,rating,comment,created_at&order=created_at.desc`
    ),
  ]);
  if (!pkgRows[0]) throw new Error('Package not found.');
  const mapped = mapPackage(pkgRows[0]);
  mapped.reviews = reviewRows.map(
    (r): Review => ({
      id: r.id,
      userName: r.user_name,
      rating: r.rating,
      comment: r.comment,
      date: r.created_at,
    })
  );
  return ok(mapped);
}

export async function sbAddPackage(data: TravelPackage): Promise<ApiResponse<TravelPackage>> {
  const payload = {
    title: data.title,
    description: data.description,
    category: data.category || '',
    base_price: data.basePrice,
    duration_days: data.durationDays,
    max_capacity: data.maxCapacity,
    is_available: data.isAvailable,
    destination_id: data.destinationId || null,
    highlights: (data.highlights || []).map((h) => h.trim()).filter(Boolean),
  };
  const rows = data.id
    ? await supabaseRest<DbPackage[]>(
        `packages?id=eq.${data.id}&select=*,destination:destinations(*,primary_image:media_assets(*))`,
        {
          method: 'PATCH',
          prefer: 'return=representation',
          body: JSON.stringify(payload),
        }
      )
    : await supabaseRest<DbPackage[]>(
        'packages?select=*,destination:destinations(*,primary_image:media_assets(*))',
        {
          method: 'POST',
          prefer: 'return=representation',
          body: JSON.stringify(payload),
        }
      );
  return ok(mapPackage(rows[0]));
}

export async function sbDeletePackage(id: number): Promise<ApiResponse<void>> {
  await supabaseRest(`packages?id=eq.${id}`, { method: 'DELETE' });
  return ok(undefined);
}

export async function sbPostPackageReview(
  packageId: number,
  review: Omit<Review, 'id' | 'date'>
): Promise<ApiResponse<Review>> {
  const userId = await sbCurrentUserId();
  const rows = await supabaseRest<DbReview[]>('package_reviews', {
    method: 'POST',
    prefer: 'return=representation',
    body: JSON.stringify({
      package_id: packageId,
      user_id: userId,
      user_name: review.userName,
      rating: review.rating,
      comment: review.comment,
    }),
  });
  const r = rows[0];
  return ok({ id: r.id, userName: r.user_name, rating: r.rating, comment: r.comment, date: r.created_at });
}

export async function sbGetVehicles(): Promise<ApiResponse<Vehicle[]>> {
  const rows = await supabaseRest<DbVehicle[]>(
    'vehicles?select=*,category:vehicle_categories(*)&order=id.asc'
  );
  return ok(
    rows.map((v) => ({
      id: v.id,
      categoryId: v.category_id,
      regNo: v.reg_no,
      modelName: v.model_name,
      isSelfDrive: v.is_self_drive,
      isAvailable: v.is_available,
      category: v.category ? mapCategory(v.category) : undefined,
    }))
  );
}

export async function sbSaveVehicle(data: Vehicle): Promise<ApiResponse<Vehicle>> {
  const payload = {
    category_id: data.categoryId,
    reg_no: data.regNo,
    model_name: data.modelName,
    is_self_drive: data.isSelfDrive,
    is_available: data.isAvailable,
  };
  const rows = data.id
    ? await supabaseRest<DbVehicle[]>(
        `vehicles?id=eq.${data.id}&select=*,category:vehicle_categories(*)`,
        { method: 'PATCH', prefer: 'return=representation', body: JSON.stringify(payload) }
      )
    : await supabaseRest<DbVehicle[]>('vehicles?select=*,category:vehicle_categories(*)', {
        method: 'POST',
        prefer: 'return=representation',
        body: JSON.stringify(payload),
      });
  const v = rows[0];
  return ok({
    id: v.id,
    categoryId: v.category_id,
    regNo: v.reg_no,
    modelName: v.model_name,
    isSelfDrive: v.is_self_drive,
    isAvailable: v.is_available,
    category: v.category ? mapCategory(v.category) : undefined,
  });
}

export async function sbGetVehicleCategories(): Promise<ApiResponse<VehicleCategory[]>> {
  const rows = await supabaseRest<DbVehicleCategory[]>('vehicle_categories?select=*&order=name.asc');
  return ok(rows.map(mapCategory));
}

export async function sbAddVehicleCategory(
  name: string
): Promise<ApiResponse<VehicleCategory>> {
  const rows = await supabaseRest<DbVehicleCategory[]>('vehicle_categories', {
    method: 'POST',
    prefer: 'return=representation',
    body: JSON.stringify({ name, base_rate_per_day: 0, base_rate_per_km: 0, security_deposit: 0 }),
  });
  return ok(mapCategory(rows[0]));
}

export async function sbUpdateVehicleCategory(
  id: number,
  data: VehicleCategory
): Promise<ApiResponse<VehicleCategory>> {
  const rows = await supabaseRest<DbVehicleCategory[]>(`vehicle_categories?id=eq.${id}`, {
    method: 'PATCH',
    prefer: 'return=representation',
    body: JSON.stringify({
      name: data.name,
      base_rate_per_day: data.baseRatePerDay,
      base_rate_per_km: data.baseRatePerKm,
      security_deposit: data.securityDeposit,
    }),
  });
  return ok(mapCategory(rows[0]));
}

export async function sbGetRoutePrices(): Promise<ApiResponse<RoutePrice[]>> {
  const rows = await supabaseRest<DbRoutePrice[]>(
    'route_prices?select=*,vehicle_category:vehicle_categories(*)&order=id.asc'
  );
  return ok(
    rows.map((r) => ({
      id: r.id,
      vehicleCategoryId: r.vehicle_category_id,
      fromLocation: r.from_location,
      toLocation: r.to_location,
      price: Number(r.price),
      vehicleCategory: r.vehicle_category ? mapCategory(r.vehicle_category) : undefined,
    }))
  );
}

export async function sbAddRoutePrice(
  data: Omit<RoutePrice, 'id' | 'vehicleCategory'>
): Promise<ApiResponse<RoutePrice>> {
  const rows = await supabaseRest<DbRoutePrice[]>(
    'route_prices?select=*,vehicle_category:vehicle_categories(*)',
    {
      method: 'POST',
      prefer: 'return=representation',
      body: JSON.stringify({
        vehicle_category_id: data.vehicleCategoryId,
        from_location: data.fromLocation,
        to_location: data.toLocation,
        price: data.price,
      }),
    }
  );
  const r = rows[0];
  return ok({
    id: r.id,
    vehicleCategoryId: r.vehicle_category_id,
    fromLocation: r.from_location,
    toLocation: r.to_location,
    price: Number(r.price),
    vehicleCategory: r.vehicle_category ? mapCategory(r.vehicle_category) : undefined,
  });
}

export async function sbDeleteRoutePrice(id: number): Promise<ApiResponse<void>> {
  await supabaseRest(`route_prices?id=eq.${id}`, { method: 'DELETE' });
  return ok(undefined);
}

export async function sbGetBoardingPoints(): Promise<ApiResponse<BoardingPoint[]>> {
  const rows = await supabaseRest<BoardingPoint[]>('boarding_points?select=id,name&order=name.asc');
  return ok(rows);
}

export async function sbAddBoardingPoint(name: string): Promise<ApiResponse<BoardingPoint>> {
  const rows = await supabaseRest<BoardingPoint[]>('boarding_points', {
    method: 'POST',
    prefer: 'return=representation',
    body: JSON.stringify({ name }),
  });
  return ok(rows[0]);
}

export async function sbDeleteBoardingPoint(id: number): Promise<void> {
  await supabaseRest(`boarding_points?id=eq.${id}`, { method: 'DELETE' });
}

// ---- Availability, Bookings & Razorpay (via Edge Functions) ----
export async function sbGetAvailability(
  entityType: 'Package' | 'Vehicle',
  entityId: number,
  travelDate: string
): Promise<{ occupiedSeats: string[]; isReserved: boolean; remaining: number | null }> {
  return supabaseRest('rpc/get_booking_availability', {
    method: 'POST',
    body: JSON.stringify({
      p_entity_type: entityType,
      p_entity_id: entityId,
      p_travel_date: travelDate,
    }),
  });
}

export async function sbCreateBooking(request: BookingRequest): Promise<ApiResponse<Booking>> {
  return supabaseFunction<ApiResponse<Booking>>('create-booking', request);
}

export async function sbGetBookingById(id: string): Promise<ApiResponse<Booking>> {
  const rows = await supabaseRest<DbBooking[]>(`bookings?id=eq.${encodeURIComponent(id)}&select=*&limit=1`);
  if (!rows[0]) throw new Error('Booking not found.');
  return ok(mapBooking(rows[0]));
}

export async function sbGetMyBookings(): Promise<ApiResponse<Booking[]>> {
  const rows = await supabaseRest<DbBooking[]>('bookings?select=*&order=created_at.desc');
  return ok(rows.map(mapBooking));
}

export async function sbGetAllBookings(
  page = 1,
  pageSize = 25
): Promise<{ items: Booking[]; total: number }> {
  const offset = (Math.max(1, page) - 1) * pageSize;
  const { items, totalCount } = await supabaseRestWithCount<DbBooking>(
    `bookings?select=*&order=created_at.desc&limit=${pageSize}&offset=${offset}`
  );
  return { items: items.map(mapBooking), total: totalCount };
}

export async function sbCreateRazorpayOrder(bookingId: string) {
  return supabaseFunction<
    ApiResponse<{ id: string; amount: number; currency: string; key: string; bookingId: string }>
  >('razorpay-create-order', { bookingId });
}

export async function sbVerifyRazorpayPayment(payload: {
  bookingId: string;
  orderId: string;
  paymentId: string;
  signature: string;
}) {
  return supabaseFunction<ApiResponse<Booking>>('razorpay-verify-payment', payload);
}
