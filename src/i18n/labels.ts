import type { RentalStatus, ReservationStatus, VehicleStatus } from '@/api/types';
import type { Tone } from '@/ui/theme';

export type { Tone };

export const vehicleStatus: Record<VehicleStatus, { label: string; tone: Tone }> = {
  available: { label: 'Müsait', tone: 'success' },
  reserved: { label: 'Rezerve', tone: 'info' },
  rented: { label: 'Kirada', tone: 'primary' },
  maintenance: { label: 'Bakımda', tone: 'warning' },
  cleaning: { label: 'Temizlikte', tone: 'purple' },
  out_of_service: { label: 'Hizmet dışı', tone: 'danger' },
  inactive: { label: 'Pasif', tone: 'neutral' },
};

export const reservationStatus: Record<ReservationStatus, { label: string; tone: Tone }> = {
  draft: { label: 'Taslak', tone: 'neutral' },
  pending_payment: { label: 'Ödeme bekliyor', tone: 'warning' },
  confirmed: { label: 'Onaylı', tone: 'success' },
  cancelled: { label: 'İptal', tone: 'danger' },
  no_show: { label: 'Gelmedi', tone: 'danger' },
  converted: { label: 'Kiralandı', tone: 'primary' },
};

export const rentalStatus: Record<RentalStatus, { label: string; tone: Tone }> = {
  draft: { label: 'Taslak', tone: 'neutral' },
  checked_out: { label: 'Kirada', tone: 'primary' },
  overdue: { label: 'Gecikmede', tone: 'danger' },
  returned: { label: 'İade alındı', tone: 'success' },
  closed: { label: 'Kapandı', tone: 'neutral' },
  cancelled: { label: 'İptal', tone: 'danger' },
};

export const roleLabel: Record<string, string> = {
  owner: 'Firma sahibi',
  admin: 'Yönetici',
  manager: 'Şube yöneticisi',
  staff: 'Personel',
};
