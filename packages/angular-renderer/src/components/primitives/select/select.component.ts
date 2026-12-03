import {
  Component,
  input,
  model,
  ChangeDetectionStrategy,
  computed,
  ViewEncapsulation,
  inject,
  effect,
  untracked,
  signal,
  PLATFORM_ID,
  HostListener,
  ElementRef,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { InteractionContract } from '@origostudio/core';
import { OrigoAdapter } from '../../../adapters/web/adapter';
import { isEventInsideHost } from '../../../adapters/web/dom-utils';
import { WebExperienceAdapterService } from '../../../adapters/web/experience-adapter.service';
import { type NormalizedOption, normalizeOptions, filterOptions } from './selection-utils';

export type { NormalizedOption };

export interface SelectProps {
  id?: string;
  value?: unknown;
  options: Array<unknown>;
  optionLabel?: string;
  optionValue?: string;
  optionGroupLabel?: string;
  optionGroupChildren?: string;
  placeholder?: string;
  filter?: boolean;
  filterBy?: string;
  filterMatchMode?: 'contains' | 'startsWith' | 'endsWith';
  filterPlaceholder?: string;
  editable?: boolean;
  clearable?: boolean;
  appendTo?: string;
  virtualScroll?: boolean;
  itemSize?: number;
  loading?: boolean;
  disabled?: boolean;
  readonly?: boolean;
  required?: boolean;
  invalid?: boolean;
  errorText?: string;
  helpText?: string;
  variant?: 'outlined' | 'filled';
  fluid?: boolean;
  'aria-label'?: string;
  'aria-describedby'?: string;
  permissions?: Record<string, string>;
  rules?: Record<string, unknown>;
  metadata?: Record<string, unknown>;
}

@Component({
  selector: 'origo-select',
  standalone: true,
  templateUrl: './select.component.html',
  styleUrls: ['./select.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.ShadowDom,
  host: {
    '[class.origo-select]': 'true',
    '[attr.data-testid]': 'contract().id ?? ""',
    '[class.origo-select--fluid]': 'computedFluid()',
    '[class.origo-select--outlined]': 'computedVariant() === "outlined"',
    '[class.origo-select--filled]': 'computedVariant() === "filled"',
    '[class.origo-select--invalid]': 'computedInvalid()',
    '[class.origo-select--disabled]': 'computedDisabled()',
    '[class.origo-select--readonly]': 'computedReadonly()',
  },
})
export class SelectComponent implements OrigoAdapter<SelectProps> {
  static readonly contractSchema = {
    permissions: 'object',
    rules: 'object',
    metadata: 'object',
    options: 'array',
    value: 'string',
    optionLabel: 'string',
    optionValue: 'string',
    optionGroupLabel: 'string',
    optionGroupChildren: 'string',
    placeholder: 'string',
    filter: 'boolean',
    filterBy: 'string',
    filterMatchMode: 'string',
    filterPlaceholder: 'string',
    editable: 'boolean',
    clearable: 'boolean',
    appendTo: 'string',
    virtualScroll: 'boolean',
    itemSize: 'number',
    loading: 'boolean',
    disabled: 'boolean',
    readonly: 'boolean',
    required: 'boolean',
    invalid: 'boolean',
    errorText: 'string',
    helpText: 'string',
    variant: 'string',
    fluid: 'boolean',
    'aria-label': 'string',
    'aria-describedby': 'string',
  };
  static readonly strictContract = false;

  contract = input.required<InteractionContract<SelectProps>>();
  value = model<unknown>('');

  isOpen = signal<boolean>(false);
  filterQuery = signal<string>('');
  activeIndex = signal<number>(-1);

  computedNormalizedOptions = computed(() => {
    const props = this.contract().props;
    return normalizeOptions(
      props?.options,
      props?.optionLabel,
      props?.optionValue,
      props?.optionGroupLabel,
      props?.optionGroupChildren
    );
  });

  computedOptions = this.computedNormalizedOptions;

  filteredOptions = computed(() => {
    const opts = this.computedNormalizedOptions();
    if (!this.computedFilter() && !this.filterQuery()) {
      return opts;
    }
    const mode = this.contract().props?.filterMatchMode ?? 'contains';
    return filterOptions(opts, this.filterQuery(), mode);
  });

  selectedOption = computed(() => {
    const val = this.value();
    return this.computedNormalizedOptions().find(opt => opt.value === val);
  });

  selectedLabel = computed(() => {
    const opt = this.selectedOption();
    if (opt) return opt.label;
    const val = this.value();
    return val !== undefined && val !== null && val !== '' ? String(val) : '';
  });

  computedPlaceholder = computed(() => this.contract().props?.placeholder ?? '');
  computedDisabled = computed(() => !!this.contract().props?.disabled);
  computedReadonly = computed(() => !!this.contract().props?.readonly);
  computedRequired = computed(() => !!this.contract().props?.required);
  computedInvalid = computed(() => !!this.contract().props?.invalid);
  computedFilter = computed(() => !!this.contract().props?.filter);
  computedFilterPlaceholder = computed(
    () => this.contract().props?.filterPlaceholder ?? 'Search...'
  );
  computedClearable = computed(() => !!this.contract().props?.clearable);
  computedVariant = computed(() => this.contract().props?.variant ?? 'outlined');
  computedFluid = computed(() => !!this.contract().props?.fluid);
  computedErrorText = computed(() => this.contract().props?.errorText ?? '');
  computedHelpText = computed(() => this.contract().props?.helpText ?? '');

  computedAriaLabel = computed(() => {
    const label = this.contract().props?.['aria-label'];
    if (label !== undefined && label !== null && String(label).trim() !== '') {
      return String(label);
    }
    return this.computedPlaceholder() || 'Select';
  });

  computedAriaDescribedBy = computed(() => {
    const parts: string[] = [];
    const desc = this.contract().props?.['aria-describedby'];
    if (desc) parts.push(String(desc));
    if (this.computedErrorText()) parts.push(`${this.contract().id}-error`);
    if (this.computedHelpText()) parts.push(`${this.contract().id}-help`);
    return parts.length > 0 ? parts.join(' ') : undefined;
  });

  private experienceAdapter = inject(WebExperienceAdapterService);
  private platformId = inject(PLATFORM_ID);
  private elementRef = inject(ElementRef);

  constructor() {
    effect(() => {
      const contractVal = this.contract().props?.value;
      untracked(() => {
        if (contractVal !== undefined && contractVal !== this.value()) {
          this.value.set(contractVal);
        }
      });
    });
  }

  toggleOpen() {
    if (this.computedDisabled() || this.computedReadonly()) return;
    const next = !this.isOpen();
    this.isOpen.set(next);
    if (next) {
      this.filterQuery.set('');
      const currentVal = this.value();
      const currentIdx = this.filteredOptions().findIndex(o => o.value === currentVal);
      this.activeIndex.set(currentIdx >= 0 ? currentIdx : 0);
    }
  }

  selectOption(optionValue: unknown) {
    if (this.computedDisabled() || this.computedReadonly()) return;
    this.value.set(optionValue);
    this.isOpen.set(false);
    this.experienceAdapter.updateState(this.contract().id, 'value', optionValue);
  }

  clear(event?: Event) {
    if (this.computedDisabled() || this.computedReadonly()) return;
    event?.stopPropagation();
    this.value.set('');
    this.experienceAdapter.updateState(this.contract().id, 'value', '');
  }

  onFilterInput(event: Event) {
    const target = event.target as HTMLInputElement;
    this.filterQuery.set(target.value);
    this.activeIndex.set(0);
  }

  onKeydown(event: KeyboardEvent) {
    if (this.computedDisabled() || this.computedReadonly()) return;

    const opts = this.filteredOptions();
    const count = opts.length;

    switch (event.key) {
      case 'ArrowDown': {
        event.preventDefault();
        if (!this.isOpen()) {
          this.isOpen.set(true);
          this.activeIndex.set(0);
        } else if (count > 0) {
          const next = (this.activeIndex() + 1) % count;
          this.activeIndex.set(next);
        }
        break;
      }
      case 'ArrowUp': {
        event.preventDefault();
        if (!this.isOpen()) {
          this.isOpen.set(true);
          this.activeIndex.set(count - 1);
        } else if (count > 0) {
          const prev = (this.activeIndex() - 1 + count) % count;
          this.activeIndex.set(prev);
        }
        break;
      }
      case 'Enter':
      case ' ': {
        const target = event.target as HTMLElement;
        if (event.key === ' ' && target && target.tagName === 'INPUT') {
          return;
        }
        event.preventDefault();
        if (this.isOpen()) {
          const idx = this.activeIndex();
          if (idx >= 0 && idx < count && !opts[idx].disabled) {
            this.selectOption(opts[idx].value);
          }
        } else {
          this.isOpen.set(true);
        }
        break;
      }
      case 'Escape': {
        if (this.isOpen()) {
          event.preventDefault();
          this.isOpen.set(false);
        }
        break;
      }
      case 'Tab': {
        if (this.isOpen()) {
          this.isOpen.set(false);
        }
        break;
      }
      case 'Home': {
        if (this.isOpen() && count > 0) {
          event.preventDefault();
          this.activeIndex.set(0);
        }
        break;
      }
      case 'End': {
        if (this.isOpen() && count > 0) {
          event.preventDefault();
          this.activeIndex.set(count - 1);
        }
        break;
      }
    }
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent) {
    if (!isPlatformBrowser(this.platformId)) return;
    if (this.isOpen() && !isEventInsideHost(this.elementRef.nativeElement, event)) {
      this.isOpen.set(false);
    }
  }
}
