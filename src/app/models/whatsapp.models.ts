export type WhatsAppState = 'none' | 'disconnected' | 'waiting' | 'connected' | 'error';

export interface WhatsAppStatus {
  state: WhatsAppState;
  connected: boolean;
  hasInstance: boolean;
  phoneNumber: string | null;
  qrBase64: string | null;
  qrCode: string | null;
  error: string | null;
}

export interface WhatsAppQr {
  qrBase64: string | null;
  qrCode: string | null;
  pairingCode: string | null;
}

export interface DeleteInstanceResult {
  deleted: boolean;
}
