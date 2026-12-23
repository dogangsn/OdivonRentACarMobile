import { useQuery } from '@tanstack/react-query';

import { useSession } from '@/auth/session-store';

import { api } from './client';
import type { Customer, DashboardStats, ListResult, Rental, RentSession, Reservation, Vehicle } from './types';

/** MainAPI liste uçları en fazla 500 kayıt döndürür; sayfalama henüz yok. */
const LIST_LIMIT = 500;

function useBranchId() {
  return useSession((state) => state.branchId) ?? undefined;
}

export function useRentSession(enabled: boolean) {
  return useQuery({
    queryKey: ['rentacar', 'me'],
    queryFn: () => api.get<RentSession>('/rentacar/me'),
    enabled,
  });
}

export function useDashboard() {
  const branchId = useBranchId();
  return useQuery({
    queryKey: ['rentacar', 'dashboard', branchId],
    queryFn: () => api.get<DashboardStats>('/rentacar/dashboard', { branchId }),
  });
}

function useList<T>(resource: string, search?: string) {
  const branchId = useBranchId();
  return useQuery({
    queryKey: ['rentacar', resource, branchId, search ?? ''],
    queryFn: () => api.get<ListResult<T>>(`/rentacar/${resource}`, { branchId, search: search?.trim() || undefined, limit: LIST_LIMIT }),
  });
}

export const useReservations = (search?: string) => useList<Reservation>('reservations', search);
export const useRentals = () => useList<Rental>('rentals');
export const useVehicles = (search?: string) => useList<Vehicle>('vehicles', search);
export const useCustomers = (search?: string) => useList<Customer>('customers', search);

/** Rezervasyon ve kiralamalarda yalnız id geldiği için plaka ve müşteri adını listelerden eşler. */
export function useLookups() {
  const vehicles = useVehicles();
  const customers = useCustomers();
  const vehicleById = new Map((vehicles.data?.items ?? []).map((item) => [item.id, item]));
  const customerById = new Map((customers.data?.items ?? []).map((item) => [item.id, item]));
  return {
    vehicle: (id: string) => vehicleById.get(id),
    customer: (id: string) => customerById.get(id),
    customerName: (id: string) => {
      const c = customerById.get(id);
      if (!c) return 'Müşteri';
      return c.kind === 'company' && c.companyName ? c.companyName : `${c.firstName} ${c.lastName}`.trim();
    },
    vehicleLabel: (id: string) => {
      const v = vehicleById.get(id);
      return v ? `${v.plate} · ${v.brand} ${v.model}` : 'Araç';
    },
  };
}
