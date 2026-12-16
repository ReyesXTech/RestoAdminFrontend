import {
  Component,
  ElementRef,
  HostListener,
  forwardRef,
  inject,
  signal,
  computed,
  viewChild,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { ControlValueAccessor, FormsModule, NG_VALUE_ACCESSOR } from '@angular/forms';
import { CountryCode, DEFAULT_PHONE_COUNTRY, PHONE_COUNTRIES, PhoneCountry } from '../../phone/phone.utils';

type CountryValue = CountryCode | null | undefined;

/**
 * Selector de país con búsqueda: al abrirlo se escribe el nombre del país o el
 * código telefónico (p. ej. "cuba", "espa", "34", "+1") y la lista se filtra.
 */
@Component({
  selector: 'app-phone-country-select',
  standalone: true,
  imports: [CommonModule, FormsModule],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => PhoneCountrySelectComponent),
      multi: true,
    },
  ],
  template: `
    <div class="country-control">
      <button
        type="button"
        class="country-trigger"
        [disabled]="disabled()"
        [attr.aria-expanded]="open()"
        aria-haspopup="listbox"
        [attr.aria-label]="'País: ' + triggerLabel()"
        (click)="toggle()"
      >
        <span class="trigger-label">{{ triggerLabel() }}</span>
        <svg
          class="chevron"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          aria-hidden="true"
        >
          <polyline points="6 9 12 15 18 9"></polyline>
        </svg>
      </button>

      @if (open()) {
        <div class="country-panel">
          <input
            #searchInput
            class="country-search"
            type="text"
            placeholder="Buscar país o código…"
            autocomplete="off"
            spellcheck="false"
            aria-label="Buscar país o código telefónico"
            [ngModel]="query()"
            (ngModelChange)="onSearchChange($event)"
            (keydown)="onSearchKeydown($event)"
          />
          <div class="country-list" role="listbox" aria-label="Países">
            @for (country of filtered(); track country.iso; let i = $index) {
              <button
                type="button"
                class="country-option"
                role="option"
                [class.selected]="country.iso === value()"
                [class.active]="i === activeIndex()"
                [attr.aria-selected]="country.iso === value()"
                (click)="select(country)"
                (mouseenter)="activeIndex.set(i)"
              >
                <span class="option-name">{{ country.name }}</span>
                <span class="option-dial">{{ country.dial }}</span>
              </button>
            } @empty {
              <div class="country-empty">Sin resultados</div>
            }
          </div>
        </div>
      }
    </div>
  `,
  styles: [
    `
      :host {
        display: block;
        flex: 0 1 220px;
        min-width: 0;
        position: relative;
      }

      .country-control {
        position: relative;
      }

      .country-trigger {
        width: 100%;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 0.5rem;
        padding: 0.875rem 0.75rem;
        border: 2px solid var(--border-color);
        border-radius: 0.75rem;
        background: var(--surface-bg);
        color: var(--text-primary);
        font: inherit;
        font-size: var(--text-base);
        font-weight: var(--weight-semibold);
        text-align: left;
        cursor: pointer;
        transition:
          border-color 150ms ease,
          box-shadow 150ms ease;
      }

      .country-trigger:hover:not(:disabled) {
        border-color: var(--brand);
      }

      .country-trigger:focus-visible {
        outline: none;
        border-color: var(--brand);
        box-shadow: 0 0 0 4px var(--focus-ring);
      }

      .country-trigger:disabled {
        opacity: 0.6;
        cursor: not-allowed;
      }

      .trigger-label {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .chevron {
        width: 1rem;
        height: 1rem;
        flex-shrink: 0;
        color: var(--text-muted);
      }

      .country-panel {
        position: absolute;
        top: calc(100% + 0.35rem);
        left: 0;
        z-index: 80;
        width: max(100%, 280px);
        max-width: min(340px, 80vw);
        background: var(--bg-raised);
        border: 1px solid var(--border);
        border-radius: 0.75rem;
        box-shadow: var(--shadow-lg);
        overflow: hidden;
      }

      .country-search {
        width: 100%;
        box-sizing: border-box;
        padding: 0.65rem 0.75rem;
        border: none;
        border-bottom: 1px solid var(--border);
        background: var(--bg-surface);
        color: var(--text-primary);
        font: inherit;
        font-size: var(--text-sm);
      }

      .country-search:focus {
        outline: none;
      }

      .country-search::placeholder {
        color: var(--text-muted);
      }

      .country-list {
        max-height: 240px;
        overflow-y: auto;
        padding: 0.25rem;
      }

      .country-option {
        width: 100%;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 0.75rem;
        padding: 0.5rem 0.6rem;
        border: none;
        border-radius: 0.5rem;
        background: transparent;
        color: var(--text-primary);
        font: inherit;
        font-size: var(--text-sm);
        text-align: left;
        cursor: pointer;
      }

      .country-option.active,
      .country-option:hover {
        background: var(--bg-subtle);
      }

      .country-option.selected {
        color: var(--brand);
        font-weight: var(--weight-semibold);
      }

      .option-name {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .option-dial {
        flex-shrink: 0;
        color: var(--text-muted);
        font-variant-numeric: tabular-nums;
      }

      .country-option.selected .option-dial {
        color: var(--brand);
      }

      .country-empty {
        padding: 0.85rem 0.75rem;
        text-align: center;
        color: var(--text-muted);
        font-size: var(--text-sm);
      }
    `,
  ],
})
export class PhoneCountrySelectComponent implements ControlValueAccessor {
  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly searchInput = viewChild<ElementRef<HTMLInputElement>>('searchInput');

  readonly countries = PHONE_COUNTRIES;
  readonly value = signal<CountryCode>(DEFAULT_PHONE_COUNTRY);
  readonly disabled = signal(false);
  readonly open = signal(false);
  readonly query = signal('');
  readonly activeIndex = signal(0);

  readonly selected = computed(
    () => this.countries.find((country) => country.iso === this.value()) ?? null,
  );

  readonly triggerLabel = computed(() => {
    const country = this.selected();
    return country ? `${country.name} (${country.dial})` : 'País';
  });

  readonly filtered = computed(() => {
    const query = this.normalize(this.query());
    if (!query) return this.countries;

    const numeric = query.replace(/[^\d]/g, '');
    if (numeric && /^[+\d\s-]+$/.test(query)) {
      const byDial = this.countries.filter((country) =>
        country.dial.replace('+', '').startsWith(numeric),
      );
      if (byDial.length > 0) return byDial;
    }

    return this.countries.filter(
      (country) => this.normalize(country.name).includes(query) || country.dial.includes(query),
    );
  });

  private onChange: (value: CountryCode) => void = () => {};
  private onTouched: () => void = () => {};

  writeValue(value: CountryValue): void {
    this.value.set(value || DEFAULT_PHONE_COUNTRY);
  }

  registerOnChange(fn: (value: CountryCode) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled.set(isDisabled);
  }

  toggle(): void {
    if (this.disabled()) return;
    if (this.open()) {
      this.close();
      return;
    }
    this.openPanel();
  }

  select(country: PhoneCountry): void {
    this.value.set(country.iso);
    this.onChange(country.iso);
    this.close();
  }

  onSearchChange(value: string): void {
    this.query.set(value);
    this.activeIndex.set(0);
  }

  onSearchKeydown(event: KeyboardEvent): void {
    const items = this.filtered();

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      this.activeIndex.update((index) => Math.min(items.length - 1, index + 1));
      this.scrollActiveIntoView();
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      this.activeIndex.update((index) => Math.max(0, index - 1));
      this.scrollActiveIntoView();
    } else if (event.key === 'Enter') {
      event.preventDefault();
      const country = items[this.activeIndex()];
      if (country) this.select(country);
    } else if (event.key === 'Escape') {
      event.preventDefault();
      this.close();
    }
  }

  @HostListener('document:pointerdown', ['$event'])
  onDocumentPointerDown(event: Event): void {
    // Se usa pointerdown porque los modales detienen la propagación del click.
    if (this.open() && !this.el.nativeElement.contains(event.target as Node)) {
      this.close();
    }
  }

  private openPanel(): void {
    this.query.set('');
    this.open.set(true);

    const selectedIndex = this.filtered().findIndex((c) => c.iso === this.value());
    this.activeIndex.set(Math.max(0, selectedIndex));

    setTimeout(() => {
      this.searchInput()?.nativeElement.focus();
      const selected = this.el.nativeElement.querySelector('.country-option.selected');
      selected?.scrollIntoView?.({ block: 'nearest' });
    }, 0);
  }

  private close(): void {
    this.open.set(false);
    this.onTouched();
  }

  private scrollActiveIntoView(): void {
    const active = this.el.nativeElement.querySelector('.country-option.active');
    active?.scrollIntoView?.({ block: 'nearest' });
  }

  private normalize(text: string): string {
    return text
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim();
  }
}
