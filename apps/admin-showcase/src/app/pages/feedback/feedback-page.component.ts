import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { InteractionContract } from '@origostudio/core';
import {
  AlertComponent,
  AlertProps,
  BannerComponent,
  BannerProps,
  ButtonComponent,
  ButtonProps,
  CardComponent,
  CardProps,
  ContainerComponent,
  ContainerProps,
  OrigoToastService,
  SnackbarComponent,
  SnackbarProps,
  StackComponent,
  StackProps,
} from '@origostudio/angular-renderer';

@Component({
  selector: 'admin-feedback-page',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ContainerComponent,
    StackComponent,
    CardComponent,
    AlertComponent,
    SnackbarComponent,
    BannerComponent,
    ButtonComponent,
  ],
  template: `
    <origo-container [contract]="containerContract">
      <div class="feedback-page" data-testid="feedback-page">
        <header class="page-header">
          <h1 class="page-header__title">Messaging &amp; Notifications (Epic 2.3)</h1>
          <p class="page-header__subtitle">
            Alert severities and variants, global OrigoToastService notifications, Snackbar with
            action callback, and inline Banner controls.
          </p>
        </header>

        <origo-stack [contract]="stackContract">
          <origo-card [contract]="alertsCardContract">
            <div class="alert-list">
              <origo-alert [contract]="infoAlert" />
              <origo-alert [contract]="successAlert" />
              <origo-alert [contract]="warnAlert" />
              @if (errorAlertVisible()) {
                <origo-alert
                  [contract]="errorAlert()"
                  (close)="errorAlertVisible.set(false)"
                  (action)="onAlertAction($event)"
                />
              }
              @if (!errorAlertVisible()) {
                <origo-button [contract]="restoreAlertBtn" (action)="errorAlertVisible.set(true)" />
              }
            </div>
          </origo-card>

          <origo-card [contract]="toastCardContract">
            <div class="btn-row">
              <origo-button [contract]="toastInfoBtn" (action)="triggerToast('info')" />
              <origo-button [contract]="toastSuccessBtn" (action)="triggerToast('success')" />
              <origo-button [contract]="toastWarnBtn" (action)="triggerToast('warn')" />
              <origo-button [contract]="toastErrorBtn" (action)="triggerToast('error')" />
              <origo-button [contract]="toastClearBtn" (action)="clearToasts()" />
            </div>
          </origo-card>

          <origo-card [contract]="snackbarCardContract">
            <div class="btn-row">
              <origo-button [contract]="openSnackbarBtn" (action)="snackbarVisible.set(true)" />
            </div>
            <origo-snackbar
              [contract]="snackbarContract()"
              (visibleChange)="snackbarVisible.set($event)"
              (actionClick)="onSnackbarAction()"
            />
          </origo-card>

          <origo-card [contract]="bannerCardContract">
            @if (inlineBannerVisible()) {
              <origo-banner
                [contract]="inlineBannerContract()"
                (visibleChange)="inlineBannerVisible.set($event)"
                (action)="onBannerAction($event)"
              />
            } @else {
              <origo-button
                [contract]="restoreBannerBtn"
                (action)="inlineBannerVisible.set(true)"
              />
            }
          </origo-card>
        </origo-stack>
      </div>
    </origo-container>
  `,
  styles: [
    `
      .feedback-page,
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

      .alert-list {
        display: flex;
        flex-direction: column;
        gap: var(--origo-space-sm);
      }

      .btn-row {
        display: flex;
        flex-wrap: wrap;
        gap: var(--origo-space-sm);
      }
    `,
  ],
})
export class FeedbackPageComponent {
  private readonly toastService = inject(OrigoToastService);

  readonly errorAlertVisible = signal(true);
  readonly snackbarVisible = signal(false);
  readonly inlineBannerVisible = signal(true);

  readonly containerContract: InteractionContract<ContainerProps> = {
    id: 'feedback-container',
    type: 'Container',
    props: { fluid: true, padding: '0' },
  };

  readonly stackContract: InteractionContract<StackProps> = {
    id: 'feedback-stack',
    type: 'Stack',
    props: { direction: 'column', gap: 'var(--origo-space-lg)' },
  };

  readonly alertsCardContract: InteractionContract<CardProps> = {
    id: 'feedback-alerts-card',
    type: 'Card',
    props: {
      title: 'Alert (Message)',
      subtitle: 'Semantic severities, variants, and action hooks',
      elevation: 'sm',
    },
  };

  readonly toastCardContract: InteractionContract<CardProps> = {
    id: 'feedback-toast-card',
    type: 'Card',
    props: {
      title: 'Toast Stack (OrigoToastService)',
      subtitle: 'Projects into global top-end overlay container',
      elevation: 'sm',
    },
  };

  readonly snackbarCardContract: InteractionContract<CardProps> = {
    id: 'feedback-snackbar-card',
    type: 'Card',
    props: {
      title: 'Snackbar',
      subtitle: 'Transient action bar with Escape/dismiss support',
      elevation: 'sm',
    },
  };

  readonly bannerCardContract: InteractionContract<CardProps> = {
    id: 'feedback-banner-card',
    type: 'Card',
    props: { title: 'Banner', subtitle: 'Section-level system announcement', elevation: 'sm' },
  };

  readonly infoAlert: InteractionContract<AlertProps> = {
    id: 'alert-info',
    type: 'Alert',
    props: {
      severity: 'info',
      title: 'Information',
      message: 'Design tokens synced with Shadow DOM.',
    },
  };

  readonly successAlert: InteractionContract<AlertProps> = {
    id: 'alert-success',
    type: 'Alert',
    props: {
      severity: 'success',
      variant: 'outlined',
      title: 'Verification Passed',
      message: 'All 418 @origo/angular-renderer unit specs passed.',
    },
  };

  readonly warnAlert: InteractionContract<AlertProps> = {
    id: 'alert-warn',
    type: 'Alert',
    props: {
      severity: 'warn',
      title: 'Action Required',
      message: 'Complete visual sign-off prior to Story 3.1.',
    },
  };

  readonly errorAlert = computed<InteractionContract<AlertProps>>(() => ({
    id: 'alert-error',
    type: 'Alert',
    props: {
      visible: this.errorAlertVisible(),
      severity: 'error',
      variant: 'filled',
      title: 'Sync Interrupted',
      message: 'Simulated failure demonstrating closable + action buttons.',
      closable: true,
      actions: [{ label: 'Retry', action: 'retry' }],
    },
  }));

  readonly restoreAlertBtn: InteractionContract<ButtonProps> = {
    id: 'restore-alert-btn',
    type: 'Button',
    props: { label: 'Restore Error Alert', variant: 'outlined' },
  };

  readonly toastInfoBtn: InteractionContract<ButtonProps> = {
    id: 'toast-info-btn',
    type: 'Button',
    props: { label: 'Info Toast', severity: 'primary' },
  };

  readonly toastSuccessBtn: InteractionContract<ButtonProps> = {
    id: 'toast-success-btn',
    type: 'Button',
    props: { label: 'Success Toast', severity: 'success' },
  };

  readonly toastWarnBtn: InteractionContract<ButtonProps> = {
    id: 'toast-warn-btn',
    type: 'Button',
    props: { label: 'Warning Toast', severity: 'warning' },
  };

  readonly toastErrorBtn: InteractionContract<ButtonProps> = {
    id: 'toast-error-btn',
    type: 'Button',
    props: { label: 'Error Toast', severity: 'error' },
  };

  readonly toastClearBtn: InteractionContract<ButtonProps> = {
    id: 'toast-clear-btn',
    type: 'Button',
    props: { label: 'Clear All', variant: 'text' },
  };

  readonly openSnackbarBtn: InteractionContract<ButtonProps> = {
    id: 'open-snackbar-btn',
    type: 'Button',
    props: { label: 'Show Snackbar', severity: 'primary' },
  };

  readonly snackbarContract = computed<InteractionContract<SnackbarProps>>(() => ({
    id: 'feedback-demo-snackbar',
    type: 'Snackbar',
    props: {
      visible: this.snackbarVisible(),
      message: 'Draft layout changes saved to workspace.',
      actionLabel: 'Undo',
      position: 'bottom-center',
      duration: 5000,
      closable: true,
    },
  }));

  readonly inlineBannerContract = computed<InteractionContract<BannerProps>>(() => ({
    id: 'feedback-demo-banner',
    type: 'Banner',
    props: {
      visible: this.inlineBannerVisible(),
      severity: 'warning',
      variant: 'outlined',
      title: 'Scheduled Maintenance',
      message: 'Staging telemetry sink will rotate keys Sunday 02:00 UTC.',
      closable: true,
      actions: [{ label: 'Acknowledge', action: 'ack' }],
    },
  }));

  readonly restoreBannerBtn: InteractionContract<ButtonProps> = {
    id: 'restore-banner-btn',
    type: 'Button',
    props: { label: 'Restore Banner', variant: 'outlined' },
  };

  onAlertAction(event: { action: string; data?: unknown }): void {
    this.toastService.info('Alert Action', `Triggered action '${event.action}'`);
  }

  triggerToast(severity: 'info' | 'success' | 'warn' | 'error'): void {
    this.toastService[severity](
      `${severity.toUpperCase()} Notification`,
      'Rendered via OrigoToastService & CDK global overlay.'
    );
  }

  clearToasts(): void {
    this.toastService.clear();
  }

  onSnackbarAction(): void {
    this.snackbarVisible.set(false);
    this.toastService.info('Snackbar Action', 'Undo callback executed.');
  }

  onBannerAction(event: { action: string; data?: unknown }): void {
    this.inlineBannerVisible.set(false);
    this.toastService.success('Banner Acknowledged', `Action: ${event.action}`);
  }
}
