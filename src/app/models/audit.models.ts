export interface AuthAuditLog {
  id: string;
  createdAtUtc: string;
  eventName: string;
  success: boolean;
  email?: string | null;
  userId?: string | null;
  ipAddress?: string | null;
  userAgent?: string | null;
}
