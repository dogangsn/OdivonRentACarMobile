const TZ = 'Europe/Istanbul';

const dateTime = new Intl.DateTimeFormat('tr-TR', { timeZone: TZ, day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
const time = new Intl.DateTimeFormat('tr-TR', { timeZone: TZ, hour: '2-digit', minute: '2-digit' });
const dayKey = new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' });
const money = new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY', maximumFractionDigits: 0 });

export const formatDateTime = (iso: string) => dateTime.format(new Date(iso));
export const formatTime = (iso: string) => time.format(new Date(iso));
export const formatMoney = (amount: number) => money.format(amount);
export const formatKm = (km: number) => `${new Intl.NumberFormat('tr-TR').format(km)} km`;

/** İstanbul saatine göre YYYY-MM-DD. */
export const istanbulDay = (value: Date | string) => dayKey.format(typeof value === 'string' ? new Date(value) : value);

export const isToday = (iso: string, now = new Date()) => istanbulDay(iso) === istanbulDay(now);

const longDate = new Intl.DateTimeFormat('tr-TR', { timeZone: TZ, day: 'numeric', month: 'long', weekday: 'long' });
export const formatLongDate = (date: Date) => longDate.format(date);
