import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { TenantProfileService } from '../../services/tenant-profile.service';
import { TenantSettingsService } from '../../services/tenant-settings.service';
import { DayHours, DeliveryZone, TenantProfile, UpdateTenantProfileRequest } from '../../models';
import { TooltipDirective } from '../../shared/directives/tooltip.directive';

interface ProfileForm {
  name: string;
  description: string;
  cuisine: string;
  priceRange: string;
  addressStreet: string;
  addressMunicipality: string;
  addressCity: string;
  addressReference: string;
  addressCountry: string;
  postalCode: string;
  latitude: number | null;
  longitude: number | null;
  publicPhone: string;
  whatsApp: string;
  publicEmail: string;
  website: string;
  instagram: string;
  facebook: string;
  logoUrl: string;
  coverUrl: string;
  paymentInstructions: string;
  zones: DeliveryZone[];
  deliveryFeeMode: string;
  courierEnabled: boolean;
}

const DAYS = [
  { key: 'mon', label: 'Lunes' },
  { key: 'tue', label: 'Martes' },
  { key: 'wed', label: 'Miércoles' },
  { key: 'thu', label: 'Jueves' },
  { key: 'fri', label: 'Viernes' },
  { key: 'sat', label: 'Sábado' },
  { key: 'sun', label: 'Domingo' },
];

function defaultHours(): DayHours[] {
  return DAYS.map((day) => ({
    day: day.key,
    label: day.label,
    closed: false,
    open: '09:00',
    close: '22:00',
  }));
}

function emptyForm(): ProfileForm {
  return {
    name: '',
    description: '',
    cuisine: '',
    priceRange: '',
    addressStreet: '',
    addressMunicipality: '',
    addressCity: '',
    addressReference: '',
    addressCountry: 'Cuba',
    postalCode: '',
    latitude: null,
    longitude: null,
    publicPhone: '',
    whatsApp: '',
    publicEmail: '',
    website: '',
    instagram: '',
    facebook: '',
    logoUrl: '',
    coverUrl: '',
    paymentInstructions: '',
    zones: [],
    deliveryFeeMode: 'Messenger',
    courierEnabled: false,
  };
}

@Component({
  selector: 'app-restaurante',
  standalone: true,
  imports: [CommonModule, FormsModule, TooltipDirective],
  templateUrl: './restaurante.component.html',
  styleUrls: ['./restaurante.component.scss'],
})
export class RestauranteComponent implements OnInit {
  private profileService = inject(TenantProfileService);
  private tenantSettings = inject(TenantSettingsService);
  private sanitizer = inject(DomSanitizer);

  readonly profile = signal<TenantProfile | null>(null);
  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly saved = signal(false);
  readonly error = signal('');
  readonly mapPreview = signal<SafeResourceUrl | null>(null);

  form: ProfileForm = emptyForm();
  hours: DayHours[] = defaultHours();

  ngOnInit(): void {
    void this.load();
  }

  async load(): Promise<void> {
    this.loading.set(true);
    this.error.set('');

    const profile = await this.profileService.get();
    if (!profile) {
      this.error.set('No se pudo cargar el perfil. Revisa tu sesión y vuelve a intentar.');
      this.loading.set(false);
      return;
    }

    this.profile.set(profile);
    this.form = {
      name: profile.name,
      description: profile.description ?? '',
      cuisine: profile.cuisine ?? '',
      priceRange: profile.priceRange ?? '',
      addressStreet: profile.addressStreet ?? '',
      addressMunicipality: profile.addressMunicipality ?? '',
      addressCity: profile.addressCity ?? '',
      addressReference: profile.addressReference ?? '',
      addressCountry: profile.addressCountry ?? 'Cuba',
      postalCode: profile.postalCode ?? '',
      latitude: profile.latitude ?? null,
      longitude: profile.longitude ?? null,
      publicPhone: profile.publicPhone ?? '',
      whatsApp: profile.whatsApp ?? '',
      publicEmail: profile.publicEmail ?? '',
      website: profile.website ?? '',
      instagram: profile.instagram ?? '',
      facebook: profile.facebook ?? '',
      logoUrl: profile.logoUrl ?? '',
      coverUrl: profile.coverUrl ?? '',
      paymentInstructions: profile.paymentInstructions ?? '',
      zones: this.parseZones(profile.deliveryZones),
      deliveryFeeMode: profile.deliveryFeeMode || 'Messenger',
      courierEnabled: profile.courierEnabled,
    };

    this.hours = this.parseHours(profile.openingHoursJson);
    this.updateMap();
    this.loading.set(false);
  }

  async save(): Promise<void> {
    this.error.set('');
    this.saved.set(false);

    if (!this.form.name.trim()) {
      this.error.set('El nombre del restaurante es obligatorio.');
      return;
    }

    const latitude = this.numberOrNull(this.form.latitude);
    const longitude = this.numberOrNull(this.form.longitude);

    if ((latitude === null) !== (longitude === null)) {
      this.error.set('Completa latitud y longitud juntas, o deja ambas vacías.');
      return;
    }
    if (latitude !== null && (latitude < -90 || latitude > 90)) {
      this.error.set('La latitud debe estar entre -90 y 90.');
      return;
    }
    if (longitude !== null && (longitude < -180 || longitude > 180)) {
      this.error.set('La longitud debe estar entre -180 y 180.');
      return;
    }

    const zones = this.form.zones.map((zone) => ({
      place: zone.place.trim(),
      fee: this.numberOrNull(zone.fee),
      etaMinutes: this.numberOrNull(zone.etaMinutes),
      minimumOrder: this.numberOrNull(zone.minimumOrder),
      feeOwner: zone.feeOwner,
      feeCurrency: zone.feeCurrency,
    }));

    if (zones.some((zone) => !zone.place)) {
      this.error.set('Cada zona de entrega necesita un lugar.');
      return;
    }
    if (zones.some((zone) => zone.fee === null || zone.fee < 0)) {
      this.error.set('Cada zona de entrega necesita un costo de envío válido.');
      return;
    }
    if (zones.some((zone) => zone.etaMinutes !== null && (zone.etaMinutes < 0 || zone.etaMinutes > 240))) {
      this.error.set('El tiempo de entrega de cada zona debe estar entre 0 y 240 minutos.');
      return;
    }
    if (zones.some((zone) => zone.minimumOrder !== null && zone.minimumOrder < 0)) {
      this.error.set('El pedido mínimo de cada zona no puede ser negativo.');
      return;
    }

    const payload: UpdateTenantProfileRequest = {
      name: this.form.name.trim(),
      description: this.clean(this.form.description),
      cuisine: this.clean(this.form.cuisine),
      priceRange: this.clean(this.form.priceRange),
      addressStreet: this.clean(this.form.addressStreet),
      addressMunicipality: this.clean(this.form.addressMunicipality),
      addressCity: this.clean(this.form.addressCity),
      addressReference: this.clean(this.form.addressReference),
      addressCountry: this.clean(this.form.addressCountry),
      postalCode: this.clean(this.form.postalCode),
      latitude,
      longitude,
      publicPhone: this.clean(this.form.publicPhone),
      whatsApp: this.clean(this.form.whatsApp),
      publicEmail: this.clean(this.form.publicEmail),
      website: this.clean(this.form.website),
      instagram: this.clean(this.form.instagram),
      facebook: this.clean(this.form.facebook),
      logoUrl: this.clean(this.form.logoUrl),
      coverUrl: this.clean(this.form.coverUrl),
      paymentInstructions: this.clean(this.form.paymentInstructions),
      deliveryEstimateMinutes: null,
      deliveryFee: null,
      minimumOrder: null,
      deliveryZones: zones.length ? JSON.stringify(zones) : null,
      deliveryFeeMode: this.form.deliveryFeeMode,
      courierEnabled: this.form.courierEnabled,
      openingHoursJson: JSON.stringify(
        this.hours.map((hour) => ({
          day: hour.day,
          closed: hour.closed,
          open: hour.closed ? null : hour.open,
          close: hour.closed ? null : hour.close,
        })),
      ),
    };

    this.saving.set(true);
    const ok = await this.profileService.save(payload);
    this.saving.set(false);

    if (!ok) {
      this.error.set('No se pudo guardar. Revisa los datos e intenta de nuevo.');
      return;
    }

    this.saved.set(true);
    this.tenantSettings.load();
    await this.load();
    setTimeout(() => this.saved.set(false), 3500);
  }

  useMyLocation(): void {
    if (!navigator.geolocation) {
      this.error.set('Este navegador no permite obtener la ubicación. Escribe las coordenadas.');
      return;
    }

    this.error.set('');
    navigator.geolocation.getCurrentPosition(
      (position) => {
        this.form.latitude = Number(position.coords.latitude.toFixed(6));
        this.form.longitude = Number(position.coords.longitude.toFixed(6));
        this.updateMap();
      },
      () => this.error.set('No se pudo obtener la ubicación. Escribe las coordenadas o revisa los permisos.'),
      { enableHighAccuracy: true, timeout: 10000 },
    );
  }

  updateMap(): void {
    const latitude = this.numberOrNull(this.form.latitude);
    const longitude = this.numberOrNull(this.form.longitude);

    if (latitude === null || longitude === null) {
      this.mapPreview.set(null);
      return;
    }

    const delta = 0.006;
    const bbox = `${longitude - delta},${latitude - delta},${longitude + delta},${latitude + delta}`;
    const url = `https://www.openstreetmap.org/export/embed.html?bbox=${encodeURIComponent(bbox)}&layer=mapnik&marker=${latitude},${longitude}`;
    this.mapPreview.set(this.sanitizer.bypassSecurityTrustResourceUrl(url));
  }

  get mapLink(): string | null {
    const latitude = this.numberOrNull(this.form.latitude);
    const longitude = this.numberOrNull(this.form.longitude);
    if (latitude === null || longitude === null) return null;

    return `https://www.openstreetmap.org/?mlat=${latitude}&mlon=${longitude}#map=17/${latitude}/${longitude}`;
  }

  addZone(): void {
    this.form.zones.push({
      place: '',
      fee: null,
      etaMinutes: null,
      minimumOrder: null,
      feeOwner: 'Messenger',
      feeCurrency: 'CUP',
    });
  }

  removeZone(index: number): void {
    this.form.zones.splice(index, 1);
  }

  private parseZones(json: string | null | undefined): DeliveryZone[] {
    if (!json) return [];

    try {
      const parsed = JSON.parse(json) as Array<{
        place?: string;
        fee?: number;
        etaMinutes?: number | null;
        minimumOrder?: number | null;
        feeOwner?: string;
        feeCurrency?: string;
      }>;

      if (!Array.isArray(parsed)) return [];

      return parsed.map((zone) => ({
        place: zone.place ?? '',
        fee: typeof zone.fee === 'number' ? zone.fee : null,
        etaMinutes: typeof zone.etaMinutes === 'number' ? zone.etaMinutes : null,
        minimumOrder: typeof zone.minimumOrder === 'number' ? zone.minimumOrder : null,
        feeOwner: zone.feeOwner === 'Restaurant' ? 'Restaurant' : 'Messenger',
        feeCurrency:
          zone.feeCurrency === 'USD' || zone.feeCurrency === 'EUR'
            ? zone.feeCurrency
            : 'CUP',
      }));
    } catch {
      return [];
    }
  }

  private parseHours(json: string | null | undefined): DayHours[] {
    if (!json) return defaultHours();

    try {
      const parsed = JSON.parse(json) as Array<{
        day?: string;
        closed?: boolean;
        open?: string | null;
        close?: string | null;
      }>;

      return DAYS.map((day) => {
        const found = parsed.find((item) => item.day === day.key);
        return {
          day: day.key,
          label: day.label,
          closed: found?.closed ?? false,
          open: found?.open || '09:00',
          close: found?.close || '22:00',
        };
      });
    } catch {
      return defaultHours();
    }
  }

  private numberOrNull(value: unknown): number | null {
    if (value === null || value === undefined || value === '') return null;
    const parsed = typeof value === 'number' ? value : Number(value);
    return Number.isFinite(parsed) ? parsed : null;
  }

  private clean(value: string): string | null {
    const trimmed = value.trim();
    return trimmed.length > 0 ? trimmed : null;
  }
}
