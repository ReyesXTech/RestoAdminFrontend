import { Component, inject, output, signal, computed, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormArray,
  FormBuilder,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { OrdersService } from '../../../services/orders.service';
import { ToastService } from '../../../services/toast.service';
import { MenuService } from '../../../services/menu.service';
import { TenantProfileService } from '../../../services/tenant-profile.service';
import { CreateOrderCommand, CreateOrderItemDto } from '../../../models/order.models';
import { Currency, ProductCategory } from '../../../models/common.models';
import { ProductResponse } from '../../../models/product.models';
import { DeliveryZone, TenantProfile } from '../../../models/tenant-profile.models';
import { Subscription, combineLatest, map, startWith, Observable, of } from 'rxjs';
import { TooltipDirective } from '../../directives/tooltip.directive';
import {
  CountryCode,
  DEFAULT_PHONE_COUNTRY,
  countryName,
  formatInternationalPhone,
  isValidPhone,
  phoneGroupValidator,
  toE164,
} from '../../phone/phone.utils';
import { PhoneCountrySelectComponent } from '../phone-country-select/phone-country-select.component';

@Component({
  selector: 'app-create-order-modal',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, TooltipDirective, PhoneCountrySelectComponent],
  templateUrl: './create-order-modal.component.html',
  styleUrls: ['./create-order-modal.component.scss'],
})
export class CreateOrderModalComponent implements OnInit, OnDestroy {
  private fb = inject(FormBuilder);
  private ordersService = inject(OrdersService);
  private toastService = inject(ToastService);
  private menuService = inject(MenuService);
  private profileService = inject(TenantProfileService);

  close = output<void>();
  created = output<void>();

  categories = Object.entries(ProductCategory)
    .filter(([key]) => isNaN(Number(key)))
    .map(([key, value]) => ({ name: key, value: value as number }));

  readonly availableProducts = this.menuService.products;
  readonly zones = signal<DeliveryZone[]>([]);
  readonly deliveryMode = signal('Messenger');
  readonly selectedZoneName = signal<string | null>(null);
  readonly Currency = Currency;

  readonly paymentCurrencies = [
    { value: Currency.CUP, label: 'CUP' },
    { value: Currency.USD, label: 'USD' },
    { value: Currency.EUR, label: 'EUR' },
  ];

  private searchSubscriptions: Subscription[] = [];
  filteredOptionsMap: Map<number, Observable<ProductResponse[]>> = new Map();

  // Estado para controlar qué dropdown está abierto
  openDropdownIndex: number | null = null;

  orderForm = this.fb.group(
    {
      clientName: ['', Validators.required],
      phoneCountryIso: [DEFAULT_PHONE_COUNTRY as CountryCode, Validators.required],
      phoneNationalNumber: ['', [Validators.required, Validators.pattern(/^\d+$/)]],
      city: ['', Validators.maxLength(100)],
      municipality: ['', Validators.required],
      street: ['', Validators.required],
      additionalInfo: [''],
      desiredDeliveryTimeAtLocal: ['', Validators.required],
      deliveryZoneName: [null as string | null],
      deliveryFeeOwnerOverride: [null as number | null],
      restaurantPaymentCurrency: [Currency.CUP],
      items: this.fb.array([]),
    },
    { validators: phoneGroupValidator },
  );

  constructor() {
    this.menuService.loadProducts({ isActive: true });
    this.addItem(); // Agregar un item inicial
  }

  ngOnInit(): void {
    this.initializeComboboxes();
    void this.loadDeliveryOptions();
  }

  private async loadDeliveryOptions(): Promise<void> {
    const profile: TenantProfile | null = await this.profileService.get();
    if (!profile) return;

    this.deliveryMode.set(profile.deliveryFeeMode || 'Messenger');
    const zones = this.parseZones(profile.deliveryZones);
    this.zones.set(zones);

    if (zones.length > 0) {
      this.orderForm.patchValue({ deliveryZoneName: zones[0].place });
      this.selectedZoneName.set(zones[0].place);
      this.orderForm.patchValue({
        deliveryFeeOwnerOverride: zones[0].feeOwner === 'Restaurant' ? 0 : 1,
      });
    }
  }

  private parseZones(json: string | null | undefined): DeliveryZone[] {
    if (!json) return [];
    try {
      const parsed = JSON.parse(json) as Array<Partial<DeliveryZone>>;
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

  selectedZone(): DeliveryZone | null {
    const name = this.selectedZoneName();
    return this.zones().find((zone) => zone.place === name) ?? null;
  }

  onZoneChanged(place: string | null): void {
    this.selectedZoneName.set(place);
    const zone = this.zones().find((z) => z.place === place);
    this.orderForm.patchValue({
      deliveryFeeOwnerOverride: zone
        ? zone.feeOwner === 'Restaurant'
          ? 0
          : 1
        : null,
    });
  }

  currencyLabel(currency: Currency | null | undefined): string {
    return currency ? Currency[currency] : '';
  }

  effectiveDeliveryOwner(): string {
    const mode = this.deliveryMode();
    if (mode === 'Restaurant') return 'el restaurante';
    if (mode === 'Messenger') return 'el mensajero';
    return this.selectedZone()?.feeOwner === 'Restaurant' ? 'el restaurante' : 'el mensajero';
  }

  deliveryPaymentHint(): string {
    const mode = this.deliveryMode();
    if (mode === 'Restaurant') {
      return 'El envío lo cobra el restaurante, en la moneda de la zona. Los productos mantienen el precio del restaurante.';
    }
    if (mode === 'Messenger') {
      return 'El envío se paga aparte al mensajero, en la moneda de la zona. Los productos mantienen el precio del restaurante.';
    }
    return 'En modo personalizado, el envío se cobra según la zona o el pedido. Los productos mantienen el precio del restaurante.';
  }

  ngOnDestroy(): void {
    this.searchSubscriptions.forEach((sub) => sub.unsubscribe());
  }

  private initializeComboboxes(): void {
    this.itemsArray.controls.forEach((_, index) => {
      this.setupItemCombobox(index);
    });
  }

  private setupItemCombobox(index: number): void {
    const itemGroup = this.itemsArray.at(index) as FormGroup;

    if (!itemGroup.contains('searchControl')) {
      itemGroup.addControl('searchControl', new FormControl(''));
    }

    const searchControl = itemGroup.get('searchControl') as FormControl;

    const filtered$ = searchControl.valueChanges.pipe(
      startWith(''),
      map((searchTerm) => this.filterProducts(searchTerm || '')),
    );

    this.filteredOptionsMap.set(index, filtered$);
  }

  private filterProducts(searchTerm: string): ProductResponse[] {
    const term = searchTerm.toLowerCase().trim();
    const products = this.availableProducts();
    if (!term) {
      return products.slice(0, 20);
    }

    return products
      .filter(
        (p) => p.name.toLowerCase().includes(term) || p.description?.toLowerCase().includes(term),
      )
      .slice(0, 20);
  }

  get itemsArray(): FormArray {
    return this.orderForm.get('items') as FormArray;
  }

  createItem(): FormGroup {
    const group = this.fb.group({
      productId: ['', Validators.required],
      quantity: [1, [Validators.required, Validators.min(1)]],
      searchControl: [''],
    });
    return group;
  }

  addItem(): void {
    const newGroup = this.createItem();
    this.itemsArray.push(newGroup);
    const newIndex = this.itemsArray.length - 1;
    this.setupItemCombobox(newIndex);
  }

  removeItem(index: number): void {
    this.itemsArray.removeAt(index);
    this.filteredOptionsMap.delete(index);
    // Reconstruir el mapa para los índices posteriores
    const newMap = new Map<number, Observable<ProductResponse[]>>();
    this.filteredOptionsMap.forEach((value, key) => {
      if (key < index) {
        newMap.set(key, value);
      } else if (key > index) {
        newMap.set(key - 1, value);
      }
    });
    this.filteredOptionsMap = newMap;
  }

  onComboboxFocus(index: number): void {
    this.openDropdownIndex = index;
  }

  onComboboxBlur(index: number): void {
    setTimeout(() => {
      if (this.openDropdownIndex === index) {
        this.openDropdownIndex = null;
      }
    }, 200);
  }

  isDropdownOpen(index: number): boolean {
    return this.openDropdownIndex === index;
  }

  onProductSelected(index: number, product: ProductResponse): void {
    const itemGroup = this.itemsArray.at(index) as FormGroup;
    itemGroup.patchValue({ productId: product.id });

    const searchControl = itemGroup.get('searchControl') as FormControl;
    searchControl.setValue(product.name, { emitEvent: false });
    this.openDropdownIndex = null; // Cerrar dropdown después de seleccionar
  }

  getFilteredOptions(index: number): Observable<ProductResponse[]> {
    return this.filteredOptionsMap.get(index) || of([]);
  }

  private getFullPhoneNumber(): string {
    const iso = this.orderForm.get('phoneCountryIso')?.value as CountryCode | null;
    const number = this.orderForm.get('phoneNationalNumber')?.value || '';
    return toE164(iso, number);
  }

  /** Deja solo dígitos en el número local (máx. 15, límite de E.164). */
  onPhoneInput(): void {
    const control = this.orderForm.get('phoneNationalNumber');
    const digits = String(control?.value ?? '').replace(/\D/g, '').slice(0, 15);
    if (digits !== control?.value) {
      control?.setValue(digits);
    }
  }

  phoneCountryName(): string {
    return countryName(this.orderForm.get('phoneCountryIso')?.value as CountryCode);
  }

  /** Número internacional legible; vacío si aún no es válido. */
  phoneDisplay(): string {
    const iso = this.orderForm.get('phoneCountryIso')?.value as CountryCode;
    const national = this.orderForm.get('phoneNationalNumber')?.value || '';
    if (!isValidPhone(iso, national)) return '';
    return formatInternationalPhone(iso, national);
  }

  phoneIsValid(): boolean {
    const iso = this.orderForm.get('phoneCountryIso')?.value as CountryCode;
    const national = this.orderForm.get('phoneNationalNumber')?.value || '';
    return isValidPhone(iso, national);
  }

  async onSubmit(): Promise<void> {
    if (this.orderForm.invalid) {
      this.orderForm.markAllAsTouched();
      return;
    }

    const formValue = this.orderForm.value;

    // Garantizar que items existe (TypeScript no puede inferirlo, usamos fallback)
    const items = (formValue.items ?? []) as any[];

    const command: CreateOrderCommand = {
      clientName: formValue.clientName!,
      phone: this.getFullPhoneNumber(),
      deliveryAddress: {
        city: formValue.city!,
        municipality: formValue.municipality!,
        street: formValue.street!,
        additionalInfo: formValue.additionalInfo || null,
      },
      desiredDeliveryTimeAtLocal: formValue.desiredDeliveryTimeAtLocal!,
      items: items.map((item: any) => ({
        productId: item.productId,
        quantity: item.quantity,
      })),
      deliveryZoneName: formValue.deliveryZoneName || null,
      deliveryFeeOwnerOverride: formValue.deliveryFeeOwnerOverride ?? null,
      restaurantPaymentCurrency: formValue.restaurantPaymentCurrency ?? Currency.CUP,
    };

    try {
      await this.ordersService.createOrder(command);
      this.toastService.show('Pedido creado exitosamente', 'success');
      this.created.emit();
      this.onClose();
    } catch (error) {
      this.toastService.show('Error al crear el pedido', 'error');
    }
  }

  onClose(): void {
    this.close.emit();
  }
}
