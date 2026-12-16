import { ComponentFixture, TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { WhatsAppComponent } from './whatsapp.component';
import { WhatsAppService } from '../../services/whatsapp.service';
import { ToastService } from '../../services/toast.service';
import { WhatsAppStatus } from '../../models/whatsapp.models';

const connectedStatus: WhatsAppStatus = {
  state: 'connected',
  connected: true,
  hasInstance: true,
  phoneNumber: '5359497049',
  qrBase64: null,
  qrCode: null,
  error: null,
};

const disconnectedStatus: WhatsAppStatus = {
  state: 'disconnected',
  connected: false,
  hasInstance: true,
  phoneNumber: null,
  qrBase64: null,
  qrCode: null,
  error: null,
};

const waitingStatus: WhatsAppStatus = {
  state: 'waiting',
  connected: false,
  hasInstance: true,
  phoneNumber: null,
  qrBase64: null,
  qrCode: null,
  error: null,
};

describe('WhatsAppComponent', () => {
  let fixture: ComponentFixture<WhatsAppComponent>;
  let component: WhatsAppComponent;
  let currentStatus: WhatsAppStatus;
  let showToast: ReturnType<typeof vi.fn>;

  beforeEach(async () => {
    currentStatus = connectedStatus;
    showToast = vi.fn();

    await TestBed.configureTestingModule({
      imports: [WhatsAppComponent],
      providers: [
        {
          provide: WhatsAppService,
          useValue: {
            getStatus: vi.fn(() => Promise.resolve(currentStatus)),
            getQr: vi.fn(() => Promise.resolve({ qrBase64: null, qrCode: null })),
            connect: vi.fn(),
            cancel: vi.fn(),
            cleanup: vi.fn(),
            disconnect: vi.fn(),
            deleteInstance: vi.fn(),
          },
        },
        {
          provide: ToastService,
          useValue: { show: showToast, dismiss: vi.fn(), clear: vi.fn(), toasts: () => [] },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(WhatsAppComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    fixture.destroy();
  });

  it('no muestra toast al entrar a la página si el número ya está conectado', async () => {
    await vi.waitFor(() => expect(component.status().state).toBe('connected'));

    expect(showToast).not.toHaveBeenCalled();
  });

  it('muestra "WhatsApp conectado." solo cuando el sondeo pasa de esperando a conectado', async () => {
    await vi.waitFor(() => expect(component.status().state).toBe('connected'));
    showToast.mockClear();

    component.status.set(waitingStatus);
    (component as unknown as { apply: (s: WhatsAppStatus, notify: boolean) => void }).apply(
      connectedStatus,
      true,
    );

    expect(showToast).toHaveBeenCalledWith('WhatsApp conectado.', 'success');
  });

  it('mantiene "Confirmando la conexión" si estando esperando llega un cierre transitorio', () => {
    component.status.set(waitingStatus);
    (component as unknown as { apply: (s: WhatsAppStatus, notify: boolean) => void }).apply(
      disconnectedStatus,
      true,
    );

    expect(component.status().state).toBe('waiting');
    expect(component.pairing()).toBe(true);
    expect(showToast).not.toHaveBeenCalledWith('WhatsApp conectado.', 'success');
  });
});
