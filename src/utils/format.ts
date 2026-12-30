import type { CurrencyCode, PlatformSettings } from '../types/domain';

const CURRENCY_LABELS: Record<CurrencyCode, string> = {
  SAR: 'ر.س',
  AED: 'د.إ',
  USD: '$',
};

export function formatMoney(
  amountSar: number,
  currency: CurrencyCode,
  settings: PlatformSettings
): string {
  const rate = settings.rates[currency] ?? 1;
  const converted = Math.round(amountSar * rate);
  const formatted = converted.toLocaleString('en-US');
  if (currency === 'USD') {
    return `$${formatted}`;
  }
  return `${formatted} ${CURRENCY_LABELS[currency]}`;
}

export function formatArabicDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString('ar-SA', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  } catch {
    return iso;
  }
}

export const SAUDI_CITIES = [
  'الرياض',
  'جدة',
  'الدمام',
  'الخبر',
  'مكة المكرمة',
  'المدينة المنورة',
  'الأحساء',
  'بريدة',
  'أبها',
  'تبوك',
  'حائل',
  'الطائف',
  'دبي (شحن دولي)',
  'أبوظبي (شحن دولي)',
  'الكويت (شحن دولي)',
];

export const ORDER_STATUS_LABELS = {
  processing: 'قيد التجهيز',
  shipped: 'تم الشحن',
  delivered: 'تم التسليم',
} as const;

export const LEAD_STATUS_LABELS = {
  new: 'طلب جديد',
  qualified: 'قيد التأهيل',
  scheduled: 'موعد محجوز',
  closed: 'مكتمل / مغلق',
} as const;

export const PAYMENT_LABELS = {
  mada: 'مدى (Mada)',
  apple_pay: 'Apple Pay',
  stripe: 'بطاقة ائتمانية (Stripe)',
} as const;
