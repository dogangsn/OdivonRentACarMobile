/**
 * MainAPI (AhmetAkif07/OdivonMainApi, src/modules/rentacar/rentacar.types.ts) yanıt tipleri.
 * Web paneldeki api.model.ts tahmini bir sözleşmeye göre yazıldığı için burada doğrudan
 * API'nin gerçek alan adları kullanılır.
 */

export interface ApiEnvelope<T> {
  success: true;
  data: T;
  meta: { requestId: string };
}

export interface ApiErrorBody {
  success: false;
  error: { code: string; message: string; details?: unknown };
  meta?: { requestId: string };
}

export interface ListResult<T> {
  items: T[];
  total: number;
}

export interface BaseDocument {
  id: string;
  createdAt: string;
  updatedAt: string;
}

export type VehicleStatus = 'available' | 'reserved' | 'rented' | 'maintenance' | 'cleaning' | 'out_of_service' | 'inactive';
export type ReservationStatus = 'draft' | 'pending_payment' | 'confirmed' | 'cancelled' | 'no_show' | 'converted';
export type RentalStatus = 'draft' | 'checked_out' | 'overdue' | 'returned' | 'closed' | 'cancelled';

export interface Branch extends BaseDocument {
  name: string;
  code: string;
  phone: string | null;
  address: string | null;
  active: boolean;
}

export interface Vehicle extends BaseDocument {
  branchId: string;
  plate: string;
  brand: string;
  model: string;
  modelYear: number;
  segment: string;
  status: VehicleStatus;
  mileage: number;
  fuelType: string;
  dailyPrice: number;
}

export interface Customer extends BaseDocument {
  branchId: string;
  kind: 'individual' | 'company';
  firstName: string;
  lastName: string;
  companyName: string | null;
  email: string;
  phone: string;
  driverLicenseNumber: string | null;
  blacklisted: boolean;
  tags: string[];
}

export interface PriceSnapshot {
  currency: 'TRY';
  rentalDays: number;
  totalAmount: number;
}

export interface Reservation extends BaseDocument {
  branchId: string;
  returnBranchId: string;
  vehicleId: string;
  customerId: string;
  pickupAt: string;
  returnAt: string;
  status: ReservationStatus;
  note: string | null;
  price: PriceSnapshot;
  version: number;
}

export interface Rental extends BaseDocument {
  branchId: string;
  reservationId: string | null;
  contractNumber: string;
  vehicleId: string;
  customerId: string;
  pickupAt: string;
  expectedReturnAt: string;
  returnedAt: string | null;
  status: RentalStatus;
  price: PriceSnapshot;
  version: number;
}

export interface DashboardStats {
  vehicles: number;
  available: number;
  rented: number;
  maintenance: number;
  upcomingReservations: number;
  overdueRentals: number;
  todayRevenue: number;
  utilizationRate: number;
}

/** GET /identity/me */
export interface AuthProfile {
  uid: string;
  email: string;
  emailVerified: boolean | null;
  tenantId: string;
  role: string;
  modules: string[];
  permissions: Record<string, string[]>;
  branchIds: string[];
  allBranches: boolean;
  displayName?: string | null;
  tenantName?: string | null;
}

/** GET /rentacar/me */
export interface RentSession {
  tenantId: string;
  userId: string;
  role: string;
  branchIds: string[];
  allBranches: boolean;
  branches: Branch[];
}
