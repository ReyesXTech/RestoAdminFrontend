import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { WhatsAppService } from './whatsapp.service';

const API = 'http://localhost:5000/api/whatsapp';

describe('WhatsAppService', () => {
  let service: WhatsAppService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(WhatsAppService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    http.verify();
  });

  it('consulta el estado y el QR', async () => {
    const statusPromise = service.getStatus();
    http.expectOne(`${API}/status`).flush({
      state: 'none',
      connected: false,
      hasInstance: false,
      phoneNumber: null,
      qrBase64: null,
      qrCode: null,
      error: null,
    });
    await expect(statusPromise).resolves.toMatchObject({ state: 'none' });

    const qrPromise = service.getQr();
    http.expectOne(`${API}/qr`).flush({ qrBase64: 'abc', qrCode: '123' });
    await expect(qrPromise).resolves.toMatchObject({ qrBase64: 'abc' });
  });

  it('conecta normal y con fresh=true para pedir un QR nuevo', async () => {
    const first = service.connect();
    const req1 = http.expectOne(`${API}/connect`);
    expect(req1.request.method).toBe('POST');
    req1.flush({ state: 'waiting' });
    await first;

    const fresh = service.connect(true);
    const req2 = http.expectOne(`${API}/connect?fresh=true`);
    expect(req2.request.method).toBe('POST');
    req2.flush({ state: 'waiting' });
    await fresh;
  });

  it('cancela, desconecta y elimina la instancia', async () => {
    const cancel = service.cancel();
    const reqCancel = http.expectOne(`${API}/cancel`);
    expect(reqCancel.request.method).toBe('POST');
    reqCancel.flush(null);
    await cancel;

    const disconnect = service.disconnect();
    const reqDisconnect = http.expectOne(`${API}/disconnect`);
    expect(reqDisconnect.request.method).toBe('DELETE');
    reqDisconnect.flush(null);
    await disconnect;

    const deletion = service.deleteInstance();
    const reqDelete = http.expectOne(`${API}/instance`);
    expect(reqDelete.request.method).toBe('DELETE');
    reqDelete.flush({ deleted: true });
    await expect(deletion).resolves.toEqual({ deleted: true });
  });
});
