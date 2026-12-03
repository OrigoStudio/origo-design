import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  inject,
  signal,
} from '@angular/core';
import { InteractionContract } from '@origostudio/core';
import {
  BadgeComponent,
  BadgeProps,
  BlockUIComponent,
  BlockUIProps,
  ButtonComponent,
  ButtonProps,
  CardComponent,
  CardProps,
  ContainerComponent,
  ContainerProps,
  GridComponent,
  GridProps,
  OrigoToastService,
  ProgressBarComponent,
  ProgressBarProps,
  SkeletonComponent,
  SkeletonProps,
  SpinnerComponent,
  SpinnerProps,
  StackComponent,
  StackProps,
  TagComponent,
  TagProps,
} from '@origostudio/angular-renderer';

@Component({
  selector: 'admin-status-page',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ContainerComponent,
    StackComponent,
    GridComponent,
    CardComponent,
    ButtonComponent,
    SpinnerComponent,
    ProgressBarComponent,
    SkeletonComponent,
    BadgeComponent,
    TagComponent,
    BlockUIComponent,
  ],
  template: `
    <origo-container [contract]="containerContract">
      <div class="status-page" data-testid="status-page">
        <header class="page-header">
          <h1 class="page-header__title">Status &amp; Loading Indicators (Epic 2.4)</h1>
          <p class="page-header__subtitle">
            Spinner, ProgressBar (determinate &amp; indeterminate), Skeleton shimmer/pulse, Badge
            counters, removable Tag pills, and scoped/fullscreen BlockUI.
          </p>
        </header>

        <origo-stack [contract]="stackContract">
          <origo-grid [contract]="gridContract">
            <origo-card [contract]="spinnerCard">
              <div class="inline-row">
                <origo-spinner [contract]="spinnerSmall" />
                <origo-spinner [contract]="spinnerMedium" />
                <origo-spinner [contract]="spinnerLarge" />
              </div>
            </origo-card>

            <origo-card [contract]="progressCard">
              <div class="col-stack">
                <origo-progress-bar [contract]="determinateProgress()" />
                <origo-progress-bar [contract]="indeterminateProgress" />
                <div class="inline-row">
                  <origo-button [contract]="decProgressBtn" (action)="adjustProgress(-15)" />
                  <origo-button [contract]="incProgressBtn" (action)="adjustProgress(15)" />
                </div>
              </div>
            </origo-card>

            <origo-card [contract]="skeletonCard">
              <div class="col-stack">
                <origo-button
                  [contract]="toggleSkeletonBtn()"
                  (action)="skeletonLoading.set(!skeletonLoading())"
                />
                @if (skeletonLoading()) {
                  <div class="skeleton-preview" data-testid="skeleton-placeholder">
                    <origo-skeleton [contract]="skeletonAvatar" />
                    <div class="skeleton-lines">
                      <origo-skeleton [contract]="skeletonTitle" />
                      <origo-skeleton [contract]="skeletonBody" />
                    </div>
                  </div>
                } @else {
                  <div class="loaded-preview" data-testid="skeleton-loaded">
                    <strong>Tenant Health Report Ready</strong>
                    <span>99.98% uptime · Zero WCAG 2.1 AA violations</span>
                  </div>
                }
              </div>
            </origo-card>

            <origo-card [contract]="badgeTagCard">
              <div class="col-stack">
                <div class="inline-row">
                  <origo-badge [contract]="badgeNumeric" />
                  <origo-badge [contract]="badgeOverflow" />
                  <origo-badge [contract]="badgeSuccess" />
                  <origo-badge [contract]="badgeDot" />
                </div>
                <div class="inline-row">
                  @for (tag of visibleTags(); track tag.id) {
                    <origo-tag [contract]="tag" (remove)="removeTag(tag.id)" />
                  }
                  @if (visibleTags().length < 3) {
                    <origo-button [contract]="resetTagsBtn" (action)="resetTags()" />
                  }
                </div>
              </div>
            </origo-card>
          </origo-grid>

          <origo-card [contract]="blockUiCard">
            <div class="col-stack">
              <div class="inline-row">
                <origo-button
                  [contract]="toggleScopedBlockBtn()"
                  (action)="scopedBlocked.set(!scopedBlocked())"
                />
                <origo-button
                  [contract]="triggerFullscreenBlockBtn"
                  (action)="triggerFullscreenBlock()"
                />
              </div>

              <origo-block-ui [contract]="scopedBlockContract()">
                <div class="blocked-target-panel" data-testid="scoped-block-panel">
                  <strong>Protected Audit Export Panel</strong>
                  <p>
                    Toggle "Lock Scoped Panel" above to verify BlockUI overlay masking and
                    <code>aria-busy</code> announcements inside this container.
                  </p>
                </div>
              </origo-block-ui>

              <origo-block-ui [contract]="fullscreenBlockContract()" />
            </div>
          </origo-card>
        </origo-stack>
      </div>
    </origo-container>
  `,
  styles: [
    `
      .status-page,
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

      .col-stack {
        display: flex;
        flex-direction: column;
        gap: var(--origo-space-md);
      }

      .inline-row {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: var(--origo-space-md);
      }

      .skeleton-preview {
        display: flex;
        align-items: center;
        gap: var(--origo-space-md);
      }

      .skeleton-lines {
        flex: 1 1 auto;
        display: flex;
        flex-direction: column;
        gap: var(--origo-space-xs);
      }

      .loaded-preview,
      .blocked-target-panel {
        display: flex;
        flex-direction: column;
        gap: var(--origo-space-xs);
        padding-inline: var(--origo-space-md);
        padding-block: var(--origo-space-md);
        border-radius: var(--origo-radius-sm);
        background-color: var(--origo-color-surface-secondary);
        border: var(--origo-border-width-default) solid var(--origo-color-border-subtle);
      }
    `,
  ],
})
export class StatusPageComponent {
  private readonly toastService = inject(OrigoToastService);
  private readonly destroyRef = inject(DestroyRef);

  readonly progressValue = signal(65);
  readonly skeletonLoading = signal(true);
  readonly scopedBlocked = signal(false);
  readonly fullscreenBlocked = signal(false);
  readonly removedTagIds = signal<string[]>([]);

  private fullscreenTimer?: ReturnType<typeof setTimeout>;

  constructor() {
    this.destroyRef.onDestroy(() => {
      if (this.fullscreenTimer !== undefined) {
        clearTimeout(this.fullscreenTimer);
      }
    });
  }

  readonly containerContract: InteractionContract<ContainerProps> = {
    id: 'status-container',
    type: 'Container',
    props: { fluid: true, padding: '0' },
  };

  readonly stackContract: InteractionContract<StackProps> = {
    id: 'status-stack',
    type: 'Stack',
    props: { direction: 'column', gap: 'var(--origo-space-lg)' },
  };

  readonly gridContract: InteractionContract<GridProps> = {
    id: 'status-grid',
    type: 'Grid',
    props: { columns: 2, gap: 'var(--origo-space-md)', responsive: { sm: 1, md: 2 } },
  };

  readonly spinnerCard: InteractionContract<CardProps> = {
    id: 'status-spinner-card',
    type: 'Card',
    props: { title: 'Spinner', subtitle: 'Small, medium, and large SVG spinners', elevation: 'sm' },
  };

  readonly progressCard: InteractionContract<CardProps> = {
    id: 'status-progress-card',
    type: 'Card',
    props: { title: 'ProgressBar', subtitle: 'Determinate & indeterminate modes', elevation: 'sm' },
  };

  readonly skeletonCard: InteractionContract<CardProps> = {
    id: 'status-skeleton-card',
    type: 'Card',
    props: {
      title: 'Skeleton',
      subtitle: 'Shimmer placeholders with RTL support',
      elevation: 'sm',
    },
  };

  readonly badgeTagCard: InteractionContract<CardProps> = {
    id: 'status-badge-tag-card',
    type: 'Card',
    props: {
      title: 'Badge & Tag',
      subtitle: 'Counters, overflow caps, and removable tags',
      elevation: 'sm',
    },
  };

  readonly blockUiCard: InteractionContract<CardProps> = {
    id: 'status-blockui-card',
    type: 'Card',
    props: {
      title: 'BlockUI (LoadingOverlay)',
      subtitle: 'Scoped masking and auto-releasing fullscreen overlay',
      elevation: 'sm',
    },
  };

  readonly spinnerSmall: InteractionContract<SpinnerProps> = {
    id: 'spinner-sm',
    type: 'Spinner',
    props: { size: 'small', variant: 'primary', label: 'Small loading' },
  };

  readonly spinnerMedium: InteractionContract<SpinnerProps> = {
    id: 'spinner-md',
    type: 'Spinner',
    props: { size: 'medium', variant: 'success', label: 'Medium loading' },
  };

  readonly spinnerLarge: InteractionContract<SpinnerProps> = {
    id: 'spinner-lg',
    type: 'Spinner',
    props: { size: 'large', variant: 'warn', label: 'Large loading' },
  };

  readonly determinateProgress = computed<InteractionContract<ProgressBarProps>>(() => ({
    id: 'progress-det',
    type: 'ProgressBar',
    props: {
      value: this.progressValue(),
      mode: 'determinate',
      showValue: true,
      label: 'Build Pipeline',
      severity: this.progressValue() >= 80 ? 'success' : 'primary',
    },
  }));

  readonly indeterminateProgress: InteractionContract<ProgressBarProps> = {
    id: 'progress-indet',
    type: 'ProgressBar',
    props: { mode: 'indeterminate', label: 'Indexing tokens' },
  };

  readonly decProgressBtn: InteractionContract<ButtonProps> = {
    id: 'dec-progress-btn',
    type: 'Button',
    props: { label: '-15%', variant: 'outlined' },
  };

  readonly incProgressBtn: InteractionContract<ButtonProps> = {
    id: 'inc-progress-btn',
    type: 'Button',
    props: { label: '+15%', severity: 'primary' },
  };

  readonly toggleSkeletonBtn = computed<InteractionContract<ButtonProps>>(() => ({
    id: 'toggle-skeleton-btn',
    type: 'Button',
    props: {
      label: this.skeletonLoading() ? 'Simulate Loaded State' : 'Show Skeleton Placeholder',
      variant: 'outlined',
    },
  }));

  readonly skeletonAvatar: InteractionContract<SkeletonProps> = {
    id: 'skeleton-avatar',
    type: 'Skeleton',
    props: { shape: 'circle', size: '3rem', animation: 'shimmer' },
  };

  readonly skeletonTitle: InteractionContract<SkeletonProps> = {
    id: 'skeleton-title',
    type: 'Skeleton',
    props: { shape: 'rectangle', width: '60%', height: '1rem', animation: 'shimmer' },
  };

  readonly skeletonBody: InteractionContract<SkeletonProps> = {
    id: 'skeleton-body',
    type: 'Skeleton',
    props: { shape: 'rectangle', width: '100%', height: '1rem', animation: 'shimmer' },
  };

  readonly badgeNumeric: InteractionContract<BadgeProps> = {
    id: 'badge-num',
    type: 'Badge',
    props: { value: '8', severity: 'primary' },
  };

  readonly badgeOverflow: InteractionContract<BadgeProps> = {
    id: 'badge-max',
    type: 'Badge',
    props: { value: 142, max: 99, severity: 'error' },
  };

  readonly badgeSuccess: InteractionContract<BadgeProps> = {
    id: 'badge-ok',
    type: 'Badge',
    props: { value: 'OK', severity: 'success', shape: 'rounded' },
  };

  readonly badgeDot: InteractionContract<BadgeProps> = {
    id: 'badge-dot',
    type: 'Badge',
    props: { dot: true, severity: 'warn', 'aria-label': 'Active warning status' },
  };

  private readonly allTags: InteractionContract<TagProps>[] = [
    {
      id: 'tag-shadow-dom',
      type: 'Tag',
      props: { value: 'Shadow DOM', severity: 'primary', rounded: true, removable: true },
    },
    {
      id: 'tag-rtl',
      type: 'Tag',
      props: { value: 'RTL Ready', severity: 'success', variant: 'outlined', removable: true },
    },
    {
      id: 'tag-wcag',
      type: 'Tag',
      props: { value: 'WCAG AA', severity: 'info', rounded: true, removable: true },
    },
  ];

  readonly visibleTags = computed(() =>
    this.allTags.filter(t => !this.removedTagIds().includes(t.id))
  );

  readonly resetTagsBtn: InteractionContract<ButtonProps> = {
    id: 'reset-tags-btn',
    type: 'Button',
    props: { label: 'Restore Tags', variant: 'text' },
  };

  readonly toggleScopedBlockBtn = computed<InteractionContract<ButtonProps>>(() => ({
    id: 'toggle-scoped-block-btn',
    type: 'Button',
    props: {
      label: this.scopedBlocked() ? 'Unlock Scoped Panel' : 'Lock Scoped Panel',
      variant: 'outlined',
    },
  }));

  readonly triggerFullscreenBlockBtn: InteractionContract<ButtonProps> = {
    id: 'trigger-fullscreen-block-btn',
    type: 'Button',
    props: { label: 'Fullscreen BlockUI (2s auto-release)', severity: 'primary' },
  };

  readonly scopedBlockContract = computed<InteractionContract<BlockUIProps>>(() => ({
    id: 'scoped-block-ui',
    type: 'BlockUI',
    props: {
      blocked: this.scopedBlocked(),
      fullScreen: false,
      spinner: true,
      message: 'Exporting compliance ledger...',
    },
  }));

  readonly fullscreenBlockContract = computed<InteractionContract<BlockUIProps>>(() => ({
    id: 'fullscreen-block-ui',
    type: 'BlockUI',
    props: {
      blocked: this.fullscreenBlocked(),
      fullScreen: true,
      spinner: true,
      message: 'Applying global workspace policy (auto-releasing)...',
    },
  }));

  adjustProgress(delta: number): void {
    this.progressValue.update(v => Math.max(0, Math.min(100, v + delta)));
  }

  removeTag(id: string): void {
    this.removedTagIds.update(ids => (ids.includes(id) ? ids : [...ids, id]));
  }

  resetTags(): void {
    this.removedTagIds.set([]);
  }

  triggerFullscreenBlock(): void {
    if (this.fullscreenBlocked()) return;
    this.fullscreenBlocked.set(true);
    if (this.fullscreenTimer !== undefined) {
      clearTimeout(this.fullscreenTimer);
    }
    this.fullscreenTimer = setTimeout(() => {
      this.fullscreenBlocked.set(false);
      this.toastService.success('BlockUI Released', 'Fullscreen overlay released safely.');
    }, 2000);
  }
}
