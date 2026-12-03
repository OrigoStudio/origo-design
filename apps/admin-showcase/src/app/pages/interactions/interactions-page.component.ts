import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { InteractionContract } from '@origostudio/core';
import {
  AccordionComponent,
  AccordionProps,
  ButtonComponent,
  ButtonProps,
  CardComponent,
  CardProps,
  CarouselComponent,
  CarouselProps,
  ContainerComponent,
  ContainerProps,
  SliderComponent,
  SliderProps,
  StackComponent,
  StackProps,
} from '@origostudio/angular-renderer';

@Component({
  selector: 'admin-interactions-page',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ContainerComponent,
    StackComponent,
    CardComponent,
    ButtonComponent,
    AccordionComponent,
    CarouselComponent,
    SliderComponent,
  ],
  template: `
    <origo-container [contract]="containerContract">
      <div class="interactions-page" data-testid="interactions-page">
        <header class="page-header">
          <h1 class="page-header__title">Utility &amp; Interactive Behaviors (Epic 2.5)</h1>
          <p class="page-header__subtitle">
            Accordion (single/multiple), Carousel (circular, autoplay, RTL swipe), and Slider /
            RangeSlider (single &amp; dual-thumb interval dragging).
          </p>
        </header>

        <origo-stack [contract]="stackContract">
          <origo-card [contract]="accordionCardContract">
            <div class="toolbar-row">
              <origo-button
                [contract]="toggleMultipleBtn()"
                (action)="accordionMultiple.set(!accordionMultiple())"
              />
            </div>
            <origo-accordion
              [contract]="accordionContract()"
              (valueChange)="expandedPanels.set($event)"
            />
          </origo-card>

          <origo-card [contract]="carouselCardContract">
            <div class="toolbar-row">
              <origo-button
                [contract]="toggleCircularBtn()"
                (action)="carouselCircular.set(!carouselCircular())"
              />
              <origo-button
                [contract]="toggleAutoplayBtn()"
                (action)="carouselAutoplay.set(!carouselAutoplay())"
              />
              <span class="readout" data-testid="carousel-page-readout">
                Active Page: {{ carouselPage() + 1 }}
              </span>
            </div>
            <origo-carousel
              [contract]="carouselContract()"
              (pageChange)="carouselPage.set($event)"
            />
          </origo-card>

          <origo-card [contract]="sliderCardContract">
            <div class="sliders-grid">
              <div class="slider-block">
                <div class="slider-block__header">
                  <strong>Single Slider (CPU Allocation %)</strong>
                  <span class="readout" data-testid="single-slider-readout"
                    >{{ singleSliderValue() }}%</span
                  >
                </div>
                <origo-slider
                  [contract]="singleSliderContract()"
                  (valueChange)="onSingleSliderChange($event)"
                />
              </div>

              <div class="slider-block">
                <div class="slider-block__header">
                  <strong>RangeSlider (Latency Threshold ms)</strong>
                  <span class="readout" data-testid="range-slider-readout">
                    {{ rangeSliderValue()[0] }} – {{ rangeSliderValue()[1] }} ms
                  </span>
                </div>
                <origo-slider
                  [contract]="rangeSliderContract()"
                  (valueChange)="onRangeSliderChange($event)"
                />
              </div>
            </div>
          </origo-card>
        </origo-stack>
      </div>
    </origo-container>
  `,
  styles: [
    `
      .interactions-page,
      .page-header {
        display: flex;
        flex-direction: column;
        gap: var(--origo-space-md);
      }

      .page-header__title {
        margin: 0;
        font-size: 1.5rem;
      }

      .page-header__subtitle {
        margin: 0;
        color: var(--origo-color-text-secondary);
      }

      .toolbar-row {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: var(--origo-space-sm);
        margin-block-end: var(--origo-space-md);
      }

      .readout {
        font-size: var(--origo-font-size-sm);
        color: var(--origo-color-text-secondary);
        font-variant-numeric: tabular-nums;
      }

      .sliders-grid {
        display: flex;
        flex-direction: column;
        gap: var(--origo-space-lg);
        padding-block: var(--origo-space-sm);
      }

      .slider-block {
        display: flex;
        flex-direction: column;
        gap: var(--origo-space-md);
      }

      .slider-block__header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: var(--origo-space-sm);
        margin-block-end: var(--origo-space-xs);
      }
    `,
  ],
})
export class InteractionsPageComponent {
  readonly accordionMultiple = signal(false);
  readonly expandedPanels = signal<string | string[]>('arch');

  readonly carouselCircular = signal(true);
  readonly carouselAutoplay = signal(false);
  readonly carouselPage = signal(0);

  readonly singleSliderValue = signal(45);
  readonly rangeSliderValue = signal<[number, number]>([20, 75]);

  readonly containerContract: InteractionContract<ContainerProps> = {
    id: 'interactions-container',
    type: 'Container',
    props: { fluid: true, padding: '0' },
  };

  readonly stackContract: InteractionContract<StackProps> = {
    id: 'interactions-stack',
    type: 'Stack',
    props: { direction: 'column', gap: 'var(--origo-space-lg)' },
  };

  readonly accordionCardContract: InteractionContract<CardProps> = {
    id: 'interactions-accordion-card',
    type: 'Card',
    props: {
      title: 'Accordion',
      subtitle: 'CSS Grid GPU height interpolation & keyboard arrows',
      elevation: 'sm',
    },
  };

  readonly carouselCardContract: InteractionContract<CardProps> = {
    id: 'interactions-carousel-card',
    type: 'Card',
    props: {
      title: 'Carousel',
      subtitle: 'Multi-item paging, circular modulo & RTL mirroring',
      elevation: 'sm',
    },
  };

  readonly sliderCardContract: InteractionContract<CardProps> = {
    id: 'interactions-slider-card',
    type: 'Card',
    props: {
      title: 'Slider & RangeSlider',
      subtitle: 'Pointer drag capture, dual-thumb z-index & RTL math',
      elevation: 'sm',
    },
  };

  readonly toggleMultipleBtn = computed<InteractionContract<ButtonProps>>(() => ({
    id: 'acc-toggle-mode-btn',
    type: 'Button',
    props: {
      label: this.accordionMultiple() ? 'Mode: Multiple Open' : 'Mode: Single Open',
      variant: 'outlined',
    },
  }));

  readonly accordionContract = computed<InteractionContract<AccordionProps>>(() => ({
    id: 'showcase-accordion',
    type: 'Accordion',
    props: {
      multiple: this.accordionMultiple(),
      value: this.expandedPanels(),
      items: [
        {
          key: 'arch',
          header: 'Shadow DOM Encapsulation & Tokens',
          badge: 'AD-6',
          content:
            'Every primitive runs with ViewEncapsulation.ShadowDom and inherits --origo-* CSS custom properties across boundaries.',
        },
        {
          key: 'overlay',
          header: 'CDK Overlay Portal Projection',
          badge: 'retro-1',
          content:
            'Floating elements project outside ShadowRoot into document.body with composedPath() outside-click detection.',
        },
        {
          key: 'rtl',
          header: 'CSS Logical Properties & RTL Support',
          badge: 'i18n',
          content:
            'Switching dir="rtl" mirrors margins, paddings, borders, drawers, carousels, and slider tracks automatically.',
        },
        {
          key: 'locked',
          header: 'Disabled Governance Policy Panel',
          disabled: true,
          content: 'Restricted section.',
        },
      ],
    },
  }));

  readonly toggleCircularBtn = computed<InteractionContract<ButtonProps>>(() => ({
    id: 'car-circular-btn',
    type: 'Button',
    props: {
      label: `Circular: ${this.carouselCircular() ? 'On' : 'Off'}`,
      variant: 'outlined',
    },
  }));

  readonly toggleAutoplayBtn = computed<InteractionContract<ButtonProps>>(() => ({
    id: 'car-autoplay-btn',
    type: 'Button',
    props: {
      label: `Autoplay: ${this.carouselAutoplay() ? 'Playing' : 'Paused'}`,
      severity: this.carouselAutoplay() ? 'primary' : 'secondary',
      variant: this.carouselAutoplay() ? 'solid' : 'outlined',
    },
  }));

  readonly carouselContract = computed<InteractionContract<CarouselProps>>(() => ({
    id: 'showcase-carousel',
    type: 'Carousel',
    props: {
      page: this.carouselPage(),
      numVisible: 2,
      numScroll: 1,
      circular: this.carouselCircular(),
      autoplay: this.carouselAutoplay(),
      interval: 2500,
      showNavigators: true,
      showIndicators: true,
      pauseOnHover: true,
      responsiveOptions: [{ breakpoint: '768px', numVisible: 1, numScroll: 1 }],
      items: [
        {
          id: 's1',
          title: 'Epic 1 · Forms & Layouts',
          content: '27 accessible standalone primitives',
        },
        {
          id: 's2',
          title: 'Epic 2.1 · Navigation',
          content: 'Breadcrumbs, Tabs, Stepper, Pagination',
        },
        {
          id: 's3',
          title: 'Epic 2.2 · Overlays',
          content: 'Dialog, Modal, Drawer, Popover, Tooltip',
        },
        { id: 's4', title: 'Epic 2.3 · Messaging', content: 'Alert, Toast, Snackbar, Banner' },
        {
          id: 's5',
          title: 'Epic 2.4 & 2.5 · Status & Utility',
          content: 'Spinner, Progress, Skeleton, Accordion, Slider',
        },
      ],
    },
  }));

  readonly singleSliderContract = computed<InteractionContract<SliderProps>>(() => ({
    id: 'showcase-single-slider',
    type: 'Slider',
    props: {
      value: this.singleSliderValue(),
      min: 0,
      max: 100,
      step: 5,
      range: false,
      tooltip: 'hover',
      tooltipPosition: 'top',
      'aria-label': 'CPU Allocation Percentage',
    },
  }));

  readonly rangeSliderContract = computed<InteractionContract<SliderProps>>(() => ({
    id: 'showcase-range-slider',
    type: 'RangeSlider',
    props: {
      value: this.rangeSliderValue(),
      min: 0,
      max: 100,
      step: 5,
      range: true,
      tooltip: 'always',
      tooltipPosition: 'top',
      'aria-label': 'Latency Threshold Range',
    },
  }));

  onSingleSliderChange(val: number | [number, number]): void {
    if (typeof val === 'number') {
      this.singleSliderValue.set(val);
    }
  }

  onRangeSliderChange(val: number | [number, number]): void {
    if (Array.isArray(val) && val.length === 2) {
      this.rangeSliderValue.set([val[0], val[1]]);
    }
  }
}
