import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { InteractionContract } from '@origostudio/core';
import {
  ButtonComponent,
  ButtonProps,
  CardComponent,
  CardProps,
  ContainerComponent,
  ContainerProps,
  DividerComponent,
  DividerProps,
  GridComponent,
  GridProps,
  StackComponent,
  StackProps,
  TagComponent,
  TagProps,
} from '@origostudio/angular-renderer';

interface ShowcaseSectionCard {
  id: string;
  route: string;
  epic: string;
  title: string;
  subtitle: string;
  primitives: string[];
}

@Component({
  selector: 'admin-overview-page',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ContainerComponent,
    GridComponent,
    StackComponent,
    CardComponent,
    ButtonComponent,
    TagComponent,
    DividerComponent,
  ],
  template: `
    <origo-container [contract]="containerContract">
      <origo-stack [contract]="pageStackContract">
        <header class="overview-hero" data-testid="overview-hero">
          <h1 class="overview-hero__title">Epics 1 &amp; 2 Living Admin Showcase</h1>
          <p class="overview-hero__subtitle">
            Interactive end-user environment exercising every Epic 1 form/layout primitive and all
            22 Epic 2 navigation, overlay, messaging, status, and interaction primitives under live
            Light/Dark themes and LTR/RTL layouts.
          </p>
          <div class="overview-hero__badges">
            <origo-tag [contract]="epic1Tag" />
            <origo-tag [contract]="epic2Tag" />
            <origo-tag [contract]="shadowDomTag" />
          </div>
        </header>

        <origo-divider [contract]="dividerContract" />

        <origo-grid [contract]="cardsGridContract">
          @for (section of sections; track section.id) {
            <origo-card [contract]="getCardContract(section)">
              <div class="section-card-body">
                <origo-tag [contract]="getEpicTagContract(section)" />
                <p class="section-card-body__primitives">
                  {{ section.primitives.join(' · ') }}
                </p>
                <div class="section-card-body__actions">
                  <origo-button
                    [contract]="getOpenButtonContract(section)"
                    (action)="navigateTo(section.route)"
                  />
                </div>
              </div>
            </origo-card>
          }
        </origo-grid>
      </origo-stack>
    </origo-container>
  `,
  styles: [
    `
      .overview-hero {
        display: flex;
        flex-direction: column;
        gap: var(--origo-space-sm);
      }

      .overview-hero__title {
        margin: 0;
        font-size: 1.75rem;
        line-height: var(--origo-line-height-tight);
      }

      .overview-hero__subtitle {
        margin: 0;
        color: var(--origo-color-text-secondary);
        max-inline-size: 68ch;
        line-height: var(--origo-line-height-normal);
      }

      .overview-hero__badges {
        display: flex;
        flex-wrap: wrap;
        gap: var(--origo-space-sm);
        margin-block-start: var(--origo-space-xs);
      }

      .section-card-body {
        display: flex;
        flex-direction: column;
        gap: var(--origo-space-sm);
      }

      .section-card-body__primitives {
        margin: 0;
        font-size: var(--origo-font-size-sm);
        color: var(--origo-color-text-secondary);
        line-height: var(--origo-line-height-normal);
      }

      .section-card-body__actions {
        margin-block-start: var(--origo-space-xs);
      }
    `,
  ],
})
export class OverviewPageComponent {
  private readonly router = inject(Router);

  readonly containerContract: InteractionContract<ContainerProps> = {
    id: 'overview-container',
    type: 'Container',
    props: { fluid: true, padding: '0' },
  };

  readonly pageStackContract: InteractionContract<StackProps> = {
    id: 'overview-stack',
    type: 'Stack',
    props: { direction: 'column', gap: 'var(--origo-space-lg)' },
  };

  readonly dividerContract: InteractionContract<DividerProps> = {
    id: 'overview-divider',
    type: 'Divider',
    props: { orientation: 'horizontal', variant: 'solid' },
  };

  readonly cardsGridContract: InteractionContract<GridProps> = {
    id: 'overview-cards-grid',
    type: 'Grid',
    props: {
      columns: 3,
      gap: 'var(--origo-space-md)',
      responsive: { sm: 1, md: 2, lg: 3 },
    },
  };

  readonly epic1Tag: InteractionContract<TagProps> = {
    id: 'overview-tag-e1',
    type: 'Tag',
    props: { value: 'Epic 1 · Forms & Layouts', severity: 'primary', rounded: true },
  };

  readonly epic2Tag: InteractionContract<TagProps> = {
    id: 'overview-tag-e2',
    type: 'Tag',
    props: { value: 'Epic 2 · 22 Primitives', severity: 'success', rounded: true },
  };

  readonly shadowDomTag: InteractionContract<TagProps> = {
    id: 'overview-tag-sd',
    type: 'Tag',
    props: {
      value: 'Shadow DOM + Light/Dark/RTL',
      severity: 'info',
      variant: 'outlined',
      rounded: true,
    },
  };

  readonly sections: ShowcaseSectionCard[] = [
    {
      id: 'login',
      route: '/auth/login',
      epic: 'Epic 1 · Auth',
      title: 'Enterprise Login Flow',
      subtitle: 'Sign-in flow exercising core inputs, actions, and idempotent loading',
      primitives: [
        'TextInput',
        'Select',
        'Checkbox',
        'Switch',
        'Button',
        'ButtonGroup',
        'IconButton',
        'Alert',
      ],
    },
    {
      id: 'register',
      route: '/auth/register',
      epic: 'Epic 1 · Auth',
      title: 'Workspace Registration',
      subtitle: 'Complete onboarding form covering pickers, uploaders, and rich text',
      primitives: [
        'InputNumber',
        'Textarea',
        'RadioGroup',
        'MultiSelect',
        'Autocomplete',
        'Combobox',
        'DatePicker',
        'TimePicker',
        'DateRangePicker',
        'FileInput',
        'Dropzone',
        'RichTextEditor',
        'Chip',
      ],
    },
    {
      id: 'navigation',
      route: '/navigation',
      epic: 'Epic 2.1',
      title: 'Navigation Controls',
      subtitle: 'Structured navigation flows with keyboard support and live paging',
      primitives: ['Breadcrumbs', 'Tabs', 'Stepper', 'Pagination'],
    },
    {
      id: 'overlays',
      route: '/overlays',
      epic: 'Epic 2.2',
      title: 'Modals & Portal Overlays',
      subtitle: 'CDK portal overlays escaping Shadow DOM & overflow:hidden containers',
      primitives: ['Dialog', 'Modal', 'Drawer', 'Popover', 'Tooltip'],
    },
    {
      id: 'feedback',
      route: '/feedback',
      epic: 'Epic 2.3',
      title: 'Messaging & Notifications',
      subtitle: 'Contextual alerts, toast stacks, snackbars, and system banners',
      primitives: ['Alert', 'Toast', 'Snackbar', 'Banner'],
    },
    {
      id: 'status',
      route: '/status',
      epic: 'Epic 2.4',
      title: 'Status & Loading',
      subtitle: 'Spinners, progress bars, skeletons, badges, tags, and BlockUI',
      primitives: ['Spinner', 'ProgressBar', 'Skeleton', 'Badge', 'Tag', 'BlockUI'],
    },
    {
      id: 'interactions',
      route: '/interactions',
      epic: 'Epic 2.5',
      title: 'Utility & Interactions',
      subtitle: 'Expandable accordions, responsive carousels, and single/range sliders',
      primitives: ['Accordion', 'Carousel', 'Slider', 'RangeSlider'],
    },
  ];

  getCardContract(section: ShowcaseSectionCard): InteractionContract<CardProps> {
    return {
      id: `overview-card-${section.id}`,
      type: 'Card',
      props: {
        title: section.title,
        subtitle: section.subtitle,
        elevation: 'sm',
        hoverable: true,
      },
    };
  }

  getEpicTagContract(section: ShowcaseSectionCard): InteractionContract<TagProps> {
    return {
      id: `overview-epic-tag-${section.id}`,
      type: 'Tag',
      props: {
        value: section.epic,
        severity: section.epic.startsWith('Epic 1') ? 'primary' : 'info',
        variant: 'outlined',
      },
    };
  }

  getOpenButtonContract(section: ShowcaseSectionCard): InteractionContract<ButtonProps> {
    return {
      id: `overview-open-${section.id}`,
      type: 'Button',
      props: {
        label: `Open ${section.title}`,
        severity: 'primary',
      },
    };
  }

  navigateTo(route: string): void {
    void this.router.navigateByUrl(route);
  }
}
