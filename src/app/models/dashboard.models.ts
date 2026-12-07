export interface CurrencyAmount {
  currency: string;
  amount: number;
  orders: number;
}

export interface TopProduct {
  productName: string;
  quantity: number;
  amount: number;
  currency: string;
}

export interface HourCount {
  hour: number;
  orders: number;
}

export interface AnalyticsSummary {
  days: number;
  totalOrders: number;
  pendingOrders: number;
  readyOrders: number;
  cancelledOrders: number;
  revenueByCurrency: CurrencyAmount[];
  averageTicketByCurrency: CurrencyAmount[];
  topProducts: TopProduct[];
  peakHours: HourCount[];
}

export interface TenantSettings {
  name: string;
  slug: string;
  status: string;
  trialEndsAtUtc?: string | null;
  currency: string;
  timeZone: string;
  paymentInstructions?: string | null;
  deliveryEstimateMinutes?: number | null;
}

export interface SessionInfo {
  id: string;
  createdAtUtc: string;
  expiresAtUtc: string;
  createdByIp?: string | null;
  isCurrent: boolean;
}
