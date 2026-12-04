import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { InteractionContract } from '@origostudio/core';
import {
  BreadcrumbItem,
  BreadcrumbsComponent,
  BreadcrumbsProps,
  ButtonComponent,
  ButtonProps,
  CardComponent,
  CardProps,
  ContainerComponent,
  ContainerProps,
  OrigoToastService,
  PaginationComponent,
  PaginationProps,
  StackComponent,
  StackProps,
  StepperComponent,
  StepperProps,
  TabsComponent,
  TabsProps,
} from '@origostudio/angular-renderer';

@Component({
  selector: 'admin-navigation-page',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ContainerComponent,
    StackComponent,
    CardComponent,
    BreadcrumbsComponent,
    TabsComponent,
    StepperComponent,
    PaginationComponent,
    ButtonComponent,
  ],
  template: `
    <origo-container [contract]="containerContract">
      <div class="nav-page" data-testid="navigation-page">
        <header class="page-header">
          <h1 class="page-header__title">Navigation Primitives (Epic 2.1)</h1>
          <p class="page-header__subtitle">
            Interactive Breadcrumbs, Tabs (horizontal/vertical &amp; closable), Stepper (linear
            wizard), and Pagination driving a live sliced dataset.
          </p>
        </header>

        <origo-stack [contract]="stackContract">
          <origo-card [contract]="breadcrumbsCardContract">
            <origo-breadcrumbs
              [contract]="breadcrumbsContract()"
              (itemClick)="onBreadcrumbSelect($event)"
            />
            <p class="hint-line">Last breadcrumb selected: {{ lastBreadcrumb() }}</p>
          </origo-card>

          <origo-card [contract]="tabsCardContract">
            <div class="toolbar-row">
              <origo-button
                [contract]="toggleOrientationBtnContract()"
                (action)="toggleTabsOrientation()"
              />
              <origo-button [contract]="resetTabsBtnContract" (action)="resetTabs()" />
            </div>

            <origo-tabs
              [contract]="tabsContract()"
              (tabChange)="activeTab.set($event.key)"
              (tabClose)="closeTab($event)"
            >
              <div class="tab-panel-box" data-testid="nav-active-tab-panel">
                Active Tab Key: <strong>{{ activeTab() }}</strong> — Verify keyboard Arrow
                navigation, Home/End, and RTL logical alignment.
              </div>
            </origo-tabs>
          </origo-card>

          <origo-card [contract]="stepperCardContract">
            <origo-stepper
              [contract]="stepperContract()"
              (stepChange)="onStepChange($event)"
              (complete)="onStepperComplete()"
            >
              <div class="stepper-panel-box" data-testid="nav-stepper-panel">
                <p class="stepper-panel-box__title">
                  {{ activeStepDetails() }}
                </p>
                <p class="stepper-panel-box__meta">
                  Current Step: <strong>{{ activeStep() }}</strong> · Completed:
                  {{ completedSteps().join(', ') || 'None' }}
                </p>
                <div class="stepper-panel-box__actions">
                  <origo-button [contract]="prevStepBtnContract()" (action)="goPreviousStep()" />
                  <origo-button [contract]="nextStepBtnContract()" (action)="goNextStep()" />
                  <origo-button [contract]="resetStepBtnContract" (action)="resetStepper()" />
                </div>
              </div>
            </origo-stepper>
          </origo-card>

          <origo-card [contract]="paginationCardContract">
            <ul class="paged-list" data-testid="paged-records-list">
              @for (item of pagedRecords(); track item) {
                <li class="paged-list__item">{{ item }}</li>
              }
            </ul>
            <origo-pagination
              [contract]="paginationContract()"
              (pageChange)="onPageChange($event)"
              (rowsChange)="onRowsChange($event)"
            />
          </origo-card>
        </origo-stack>
      </div>
    </origo-container>
  `,
  styles: [
    `
      .nav-page,
      .page-header {
        display: flex;
        flex-direction: column;
        gap: var(--origo-space-md);
      }

      .page-header__title {
        margin: 0;
        font-size: 1.5rem;
      }

      .page-header__subtitle,
      .hint-line {
        margin: 0;
        color: var(--origo-color-text-secondary);
        font-size: var(--origo-font-size-sm);
      }

      .toolbar-row {
        display: flex;
        flex-wrap: wrap;
        gap: var(--origo-space-sm);
        margin-block-end: var(--origo-space-md);
      }

      .tab-panel-box,
      .stepper-panel-box {
        padding-inline: var(--origo-space-md);
        padding-block: var(--origo-space-md);
        border-radius: var(--origo-radius-sm);
        background-color: var(--origo-color-surface-secondary);
      }

      .stepper-panel-box {
        display: flex;
        flex-direction: column;
        gap: var(--origo-space-sm);
      }

      .stepper-panel-box__title,
      .stepper-panel-box__meta {
        margin: 0;
      }

      .stepper-panel-box__meta {
        font-size: var(--origo-font-size-sm);
        color: var(--origo-color-text-secondary);
      }

      .stepper-panel-box__actions {
        display: flex;
        flex-wrap: wrap;
        gap: var(--origo-space-sm);
        margin-block-start: var(--origo-space-xs);
      }

      .paged-list {
        list-style: none;
        margin: 0 0 var(--origo-space-md) 0;
        padding: 0;
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(12rem, 1fr));
        gap: var(--origo-space-sm);
      }

      .paged-list__item {
        padding-inline: var(--origo-space-sm);
        padding-block: var(--origo-space-sm);
        border-radius: var(--origo-radius-sm);
        border: var(--origo-border-width-default) solid var(--origo-color-border-subtle);
        background-color: var(--origo-color-surface-secondary);
        font-size: var(--origo-font-size-sm);
      }
    `,
  ],
})
export class NavigationPageComponent {
  private readonly toastService = inject(OrigoToastService);

  readonly lastBreadcrumb = signal('Role Matrix');
  readonly tabOrientation = signal<'horizontal' | 'vertical'>('horizontal');
  readonly activeTab = signal('overview');
  readonly tabsList = signal([
    { key: 'overview', label: 'Overview', badge: 'New' },
    { key: 'security', label: 'Permissions', closable: true },
    { key: 'audit', label: 'Audit Trail', closable: true },
    { key: 'disabled', label: 'Archived', disabled: true },
  ]);

  readonly activeStep = signal('domain');
  readonly completedSteps = signal<string[]>([]);

  readonly firstIndex = signal(0);
  readonly pageSize = signal(6);
  readonly allRecords = Array.from({ length: 28 }, (_, i) => `Tenant Record #${i + 1}`);

  readonly containerContract: InteractionContract<ContainerProps> = {
    id: 'nav-container',
    type: 'Container',
    props: { fluid: true, padding: '0' },
  };

  readonly stackContract: InteractionContract<StackProps> = {
    id: 'nav-stack',
    type: 'Stack',
    props: { direction: 'column', gap: 'var(--origo-space-lg)' },
  };

  readonly breadcrumbsCardContract: InteractionContract<CardProps> = {
    id: 'nav-breadcrumbs-card',
    type: 'Card',
    props: {
      title: 'Breadcrumbs',
      subtitle: 'Interactive trail with state updates',
      elevation: 'sm',
    },
  };

  readonly tabsCardContract: InteractionContract<CardProps> = {
    id: 'nav-tabs-card',
    type: 'Card',
    props: {
      title: 'Tabs',
      subtitle: 'Horizontal/vertical orientation & closable tabs',
      elevation: 'sm',
    },
  };

  readonly stepperCardContract: InteractionContract<CardProps> = {
    id: 'nav-stepper-card',
    type: 'Card',
    props: {
      title: 'Stepper',
      subtitle: 'Linear multi-step workflow progression',
      elevation: 'sm',
    },
  };

  readonly paginationCardContract: InteractionContract<CardProps> = {
    id: 'nav-pagination-card',
    type: 'Card',
    props: {
      title: 'Pagination (Paginator)',
      subtitle: 'Live dataset slicing & page size selector',
      elevation: 'sm',
    },
  };

  readonly breadcrumbsContract = computed<InteractionContract<BreadcrumbsProps>>(() => ({
    id: 'nav-demo-breadcrumbs',
    type: 'Breadcrumbs',
    props: {
      home: { label: 'Console', outcomeRef: 'console' },
      items: [
        { label: 'Administration', outcomeRef: 'admin' },
        { label: 'Access Control', outcomeRef: 'access' },
        { label: this.lastBreadcrumb(), outcomeRef: 'matrix' },
      ],
      routerMode: 'state',
    },
  }));

  readonly toggleOrientationBtnContract = computed<InteractionContract<ButtonProps>>(() => ({
    id: 'nav-tabs-orient-btn',
    type: 'Button',
    props: {
      label: `Switch to ${this.tabOrientation() === 'horizontal' ? 'Vertical' : 'Horizontal'}`,
      variant: 'outlined',
    },
  }));

  readonly resetTabsBtnContract: InteractionContract<ButtonProps> = {
    id: 'nav-tabs-reset-btn',
    type: 'Button',
    props: { label: 'Restore Tabs', variant: 'text' },
  };

  readonly tabsContract = computed<InteractionContract<TabsProps>>(() => ({
    id: 'nav-demo-tabs',
    type: 'Tabs',
    props: {
      tabs: this.tabsList(),
      activeTab: this.activeTab(),
      orientation: this.tabOrientation(),
      scrollable: true,
    },
  }));

  readonly stepperOrder = ['domain', 'rules', 'publish'] as const;

  readonly activeStepDetails = computed(() => {
    switch (this.activeStep()) {
      case 'rules':
        return 'Step 2 · Attach validation rules, role permissions, and SLA guardrails.';
      case 'publish':
        return 'Step 3 · Verify metadata schema compliance and publish release bundle.';
      case 'domain':
      default:
        return 'Step 1 · Define BADL domain entities, fields, and component contracts.';
    }
  });

  readonly prevStepBtnContract = computed<InteractionContract<ButtonProps>>(() => ({
    id: 'nav-stepper-prev-btn',
    type: 'Button',
    props: {
      label: 'Previous',
      variant: 'outlined',
      severity: 'secondary',
      disabled: this.activeStep() === 'domain',
    },
  }));

  readonly nextStepBtnContract = computed<InteractionContract<ButtonProps>>(() => {
    const isFinal = this.activeStep() === 'publish';
    return {
      id: 'nav-stepper-next-btn',
      type: 'Button',
      props: {
        label: isFinal ? 'Complete Workflow' : 'Next Step',
        severity: isFinal ? 'success' : 'primary',
      },
    };
  });

  readonly resetStepBtnContract: InteractionContract<ButtonProps> = {
    id: 'nav-stepper-reset-btn',
    type: 'Button',
    props: { label: 'Reset', variant: 'text' },
  };

  readonly stepperContract = computed<InteractionContract<StepperProps>>(() => ({
    id: 'nav-demo-stepper',
    type: 'Stepper',
    props: {
      value: this.activeStep(),
      linear: true,
      completedSteps: this.completedSteps(),
      steps: [
        { key: 'domain', label: 'Domain Schema', description: 'Define BADL entities' },
        { key: 'rules', label: 'Business Rules', description: 'Attach constraints' },
        { key: 'publish', label: 'Publish Release', description: 'Verify & deploy' },
      ],
    },
  }));

  readonly pagedRecords = computed(() =>
    this.allRecords.slice(this.firstIndex(), this.firstIndex() + this.pageSize())
  );

  readonly paginationContract = computed<InteractionContract<PaginationProps>>(() => ({
    id: 'nav-demo-pagination',
    type: 'Pagination',
    props: {
      first: this.firstIndex(),
      rows: this.pageSize(),
      totalRecords: this.allRecords.length,
      rowsPerPageOptions: [6, 12, 24],
      showFirstLastIcon: true,
      showPageLinks: true,
    },
  }));

  onBreadcrumbSelect(item: BreadcrumbItem): void {
    if (item?.label) {
      this.lastBreadcrumb.set(item.label);
    }
  }

  toggleTabsOrientation(): void {
    this.tabOrientation.update(o => (o === 'horizontal' ? 'vertical' : 'horizontal'));
  }

  closeTab(key: string): void {
    this.tabsList.update(list => list.filter(t => t.key !== key));
    if (this.activeTab() === key) {
      this.activeTab.set(this.tabsList().find(t => !t.disabled)?.key ?? '');
    }
  }

  resetTabs(): void {
    this.tabsList.set([
      { key: 'overview', label: 'Overview', badge: 'New' },
      { key: 'security', label: 'Permissions', closable: true },
      { key: 'audit', label: 'Audit Trail', closable: true },
      { key: 'disabled', label: 'Archived', disabled: true },
    ]);
    this.activeTab.set('overview');
  }

  onStepChange(event: { activeStep: string; previousStep?: string }): void {
    const activeIdx = this.stepperOrder.indexOf(
      event.activeStep as (typeof this.stepperOrder)[number]
    );
    const prevIdx = event.previousStep
      ? this.stepperOrder.indexOf(event.previousStep as (typeof this.stepperOrder)[number])
      : -1;
    if (
      event.previousStep &&
      activeIdx > prevIdx &&
      prevIdx >= 0 &&
      !this.completedSteps().includes(event.previousStep)
    ) {
      this.completedSteps.update(steps => [...steps, event.previousStep as string]);
    }
    this.activeStep.set(event.activeStep);
  }

  goPreviousStep(): void {
    const idx = this.stepperOrder.indexOf(this.activeStep() as (typeof this.stepperOrder)[number]);
    if (idx > 0) {
      this.activeStep.set(this.stepperOrder[idx - 1]);
    }
  }

  goNextStep(): void {
    const curr = this.activeStep();
    const idx = this.stepperOrder.indexOf(curr as (typeof this.stepperOrder)[number]);
    if (idx >= 0 && idx < this.stepperOrder.length - 1) {
      if (!this.completedSteps().includes(curr)) {
        this.completedSteps.update(steps => [...steps, curr]);
      }
      this.activeStep.set(this.stepperOrder[idx + 1]);
    } else {
      this.onStepperComplete();
    }
  }

  resetStepper(): void {
    this.activeStep.set('domain');
    this.completedSteps.set([]);
  }

  onStepperComplete(): void {
    this.completedSteps.set(['domain', 'rules', 'publish']);
    this.toastService.success('Workflow Complete', 'All stepper phases completed.');
  }

  onPageChange(event: { first: number; rows: number }): void {
    this.firstIndex.set(event.first);
    this.pageSize.set(event.rows);
  }

  onRowsChange(event: { first: number; rows: number }): void {
    this.firstIndex.set(event.first);
    this.pageSize.set(event.rows);
  }
}
