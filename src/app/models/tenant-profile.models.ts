export interface TenantProfile {
  name: string;
  slug: string;
  currency: string;
  timeZone: string;
  description?: string | null;
  cuisine?: string | null;
  priceRange?: string | null;
  addressCity?: string | null;
  addressMunicipality?: string | null;
  addressStreet?: string | null;
  addressReference?: string | null;
  addressCountry?: string | null;
  postalCode?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  publicPhone?: string | null;
  whatsApp?: string | null;
  publicEmail?: string | null;
  website?: string | null;
  instagram?: string | null;
  facebook?: string | null;
  openingHoursJson?: string | null;
  logoUrl?: string | null;
  coverUrl?: string | null;
  deliveryFee?: number | null;
  minimumOrder?: number | null;
  deliveryZones?: string | null;
  deliveryFeeMode: string;
  courierEnabled: boolean;
  paymentInstructions?: string | null;
  deliveryEstimateMinutes?: number | null;
  isComplete: boolean;
  missingFields: string[];
}

export type UpdateTenantProfileRequest = Omit<
  TenantProfile,
  'slug' | 'currency' | 'timeZone' | 'isComplete' | 'missingFields'
>;

export interface DayHours {
  day: string;
  label: string;
  closed: boolean;
  open: string;
  close: string;
}

export type DeliveryFeeOwnerCode = 'Restaurant' | 'Messenger';
export type DeliveryFeeCurrencyCode = 'CUP' | 'USD' | 'EUR';

export interface DeliveryZone {
  place: string;
  fee: number | null;
  etaMinutes: number | null;
  minimumOrder: number | null;
  feeOwner: DeliveryFeeOwnerCode;
  feeCurrency: DeliveryFeeCurrencyCode;
}
