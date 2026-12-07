export interface TenantRequestResponse {
  id: string;
  createdAtUtc: string;
  restaurantName: string;
  contactName: string;
  email: string;
  phone: string;
  message?: string | null;
  status: 'Pending' | 'Approved' | 'Rejected' | string;
  reviewedAtUtc?: string | null;
  tenantId?: string | null;
  rejectionReason?: string | null;
}
