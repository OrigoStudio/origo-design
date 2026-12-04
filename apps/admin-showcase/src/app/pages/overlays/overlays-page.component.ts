import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { InteractionContract } from '@origostudio/core';
import {
  ButtonComponent,
  ButtonProps,
  CardComponent,
  CardProps,
  ContainerComponent,
  ContainerProps,
  DialogComponent,
  DialogProps,
  DrawerComponent,
  DrawerProps,
  GridComponent,
  GridProps,
  ModalComponent,
  ModalProps,
  OrigoToastService,
  PopoverComponent,
  PopoverProps,
  StackComponent,
  StackProps,
  TooltipComponent,
  TooltipProps,
} from '@origostudio/angular-renderer';

@Component({
  selector: 'admin-overlays-page',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ContainerComponent,
    StackComponent,
    GridComponent,
    CardComponent,
    ButtonComponent,
    DialogComponent,
    ModalComponent,
    DrawerComponent,
    PopoverComponent,
    TooltipComponent,
  ],
  template: `
    <origo-container [contract]="containerContract">
      <div class="overlays-page" data-testid="overlays-page">
        <header class="page-header">
          <h1 class="page-header__title">Modals &amp; Portal Overlays (Epic 2.2)</h1>
          <p class="page-header__subtitle">
            All floating panels project to document.body via OrigoOverlayService, escaping
            overflow:hidden Shadow DOM traps and inheriting Light/Dark/RTL states.
          </p>
        </header>

        <origo-stack [contract]="stackContract">
          <origo-grid [contract]="gridContract">
            <origo-card [contract]="dialogCardContract">
              <div class="clip-box" data-testid="overflow-clip-box">
                <p class="clip-box__note">
                  Hosted inside an <code>overflow: hidden</code> container to prove CDK portal
                  projection escapes clipping.
                </p>
                <div class="btn-row">
                  <origo-button [contract]="openDialogBtn" (action)="dialogVisible.set(true)" />
                  <origo-button [contract]="openModalBtn" (action)="modalVisible.set(true)" />
                  <origo-button
                    [contract]="toggleBlockScrollBtn()"
                    (action)="dialogBlockScroll.set(!dialogBlockScroll())"
                  />
                </div>
              </div>
            </origo-card>

            <origo-card [contract]="drawerCardContract">
              <div class="btn-row">
                <origo-button [contract]="drawerLeftBtn" (action)="openDrawer('left')" />
                <origo-button [contract]="drawerRightBtn" (action)="openDrawer('right')" />
                <origo-button [contract]="drawerTopBtn" (action)="openDrawer('top')" />
                <origo-button [contract]="drawerBottomBtn" (action)="openDrawer('bottom')" />
              </div>
            </origo-card>

            <origo-card [contract]="popoverCardContract">
              <div class="clip-box">
                <origo-popover
                  [contract]="popoverContract()"
                  (visibleChange)="popoverVisible.set($event)"
                >
                  <button
                    slot="trigger"
                    type="button"
                    class="showcase-trigger-btn"
                    data-testid="popover-trigger-btn"
                  >
                    Toggle Popover Menu
                  </button>
                  <div class="popover-inner">
                    <p class="popover-inner__text">
                      Projected body content inside CDK overlay pane. Toggle Dark or RTL in the
                      header while open!
                    </p>
                    <origo-button [contract]="popoverActionBtn" (action)="onPopoverAction()" />
                  </div>
                </origo-popover>
              </div>
            </origo-card>

            <origo-card [contract]="tooltipCardContract">
              <div class="tooltip-grid">
                <origo-tooltip [contract]="tooltipTop">
                  <button type="button" class="showcase-trigger-btn">Top Tooltip</button>
                </origo-tooltip>
                <origo-tooltip [contract]="tooltipBottom">
                  <button type="button" class="showcase-trigger-btn">Bottom Tooltip</button>
                </origo-tooltip>
                <origo-tooltip [contract]="tooltipLeft">
                  <button type="button" class="showcase-trigger-btn">Left Tooltip</button>
                </origo-tooltip>
                <origo-tooltip [contract]="tooltipRight">
                  <button type="button" class="showcase-trigger-btn">Right Tooltip</button>
                </origo-tooltip>
              </div>
            </origo-card>
          </origo-grid>
        </origo-stack>

        <origo-dialog [contract]="dialogContract()" (visibleChange)="dialogVisible.set($event)">
          <div class="overlay-body">
            <p>
              Drag the header bar, resize from the corner, or click Maximize to verify CDK overlay
              bounds and focus trapping.
            </p>
            <origo-button [contract]="closeDialogBtn" (action)="dialogVisible.set(false)" />
          </div>
        </origo-dialog>

        <origo-modal [contract]="modalContract()" (visibleChange)="modalVisible.set($event)">
          <div class="overlay-body">
            <p>Confirm deployment of Origo Design v0.0.59 showcase artifacts?</p>
            <div class="btn-row">
              <origo-button [contract]="confirmModalBtn" (action)="confirmModal()" />
              <origo-button [contract]="cancelModalBtn" (action)="modalVisible.set(false)" />
            </div>
          </div>
        </origo-modal>

        <origo-drawer [contract]="drawerContract()" (visibleChange)="drawerVisible.set($event)">
          <div class="overlay-body">
            <p>
              Docked at <strong>{{ drawerPosition() }}</strong
              >. Notice backdrop dismissal, Escape handling, and RTL mirroring.
            </p>
            <origo-button [contract]="closeDrawerBtn" (action)="drawerVisible.set(false)" />
          </div>
        </origo-drawer>
      </div>
    </origo-container>
  `,
  styles: [
    `
      .overlays-page,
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

      .clip-box {
        overflow: hidden;
        padding-inline: var(--origo-space-sm);
        padding-block: var(--origo-space-sm);
        border: var(--origo-border-width-default) dashed var(--origo-color-border-strong);
        border-radius: var(--origo-radius-sm);
      }

      .clip-box__note {
        margin: 0 0 var(--origo-space-sm) 0;
        font-size: var(--origo-font-size-sm);
        color: var(--origo-color-text-secondary);
      }

      .btn-row,
      .tooltip-grid {
        display: flex;
        flex-wrap: wrap;
        gap: var(--origo-space-sm);
      }

      .showcase-trigger-btn {
        cursor: pointer;
        padding-inline: var(--origo-space-md);
        padding-block: var(--origo-space-sm);
        border-radius: var(--origo-radius-sm);
        border: var(--origo-border-width-default) solid var(--origo-color-border-default);
        background-color: var(--origo-color-surface-secondary);
        color: var(--origo-color-text-primary);
        font-family: inherit;
        font-size: var(--origo-font-size-sm);
      }

      .popover-inner,
      .overlay-body {
        display: flex;
        flex-direction: column;
        gap: var(--origo-space-md);
      }

      .popover-inner__text {
        margin: 0;
        font-size: var(--origo-font-size-sm);
      }
    `,
  ],
})
export class OverlaysPageComponent {
  private readonly toastService = inject(OrigoToastService);

  readonly dialogVisible = signal(false);
  readonly dialogBlockScroll = signal(true);
  readonly modalVisible = signal(false);
  readonly drawerVisible = signal(false);
  readonly drawerPosition = signal<'left' | 'right' | 'top' | 'bottom'>('right');
  readonly popoverVisible = signal(false);

  readonly containerContract: InteractionContract<ContainerProps> = {
    id: 'overlays-container',
    type: 'Container',
    props: { fluid: true, padding: '0' },
  };

  readonly stackContract: InteractionContract<StackProps> = {
    id: 'overlays-stack',
    type: 'Stack',
    props: { direction: 'column', gap: 'var(--origo-space-lg)' },
  };

  readonly gridContract: InteractionContract<GridProps> = {
    id: 'overlays-grid',
    type: 'Grid',
    props: { columns: 2, gap: 'var(--origo-space-md)', responsive: { sm: 1, md: 2 } },
  };

  readonly dialogCardContract: InteractionContract<CardProps> = {
    id: 'overlays-dialog-card',
    type: 'Card',
    props: {
      title: 'Dialog & Modal',
      subtitle: 'Draggable, resizable, maximizable',
      elevation: 'sm',
    },
  };

  readonly drawerCardContract: InteractionContract<CardProps> = {
    id: 'overlays-drawer-card',
    type: 'Card',
    props: {
      title: 'Drawer (SidebarDrawer)',
      subtitle: 'Four-edge docked slide-in panels',
      elevation: 'sm',
    },
  };

  readonly popoverCardContract: InteractionContract<CardProps> = {
    id: 'overlays-popover-card',
    type: 'Card',
    props: {
      title: 'Popover',
      subtitle: 'Anchored connected overlay with [slot=trigger]',
      elevation: 'sm',
    },
  };

  readonly tooltipCardContract: InteractionContract<CardProps> = {
    id: 'overlays-tooltip-card',
    type: 'Card',
    props: { title: 'Tooltip', subtitle: 'Hover & focus accessible hints', elevation: 'sm' },
  };

  readonly openDialogBtn: InteractionContract<ButtonProps> = {
    id: 'open-dialog-btn',
    type: 'Button',
    props: { label: 'Open Dialog', severity: 'primary' },
  };

  readonly openModalBtn: InteractionContract<ButtonProps> = {
    id: 'open-modal-btn',
    type: 'Button',
    props: { label: 'Open Modal', variant: 'outlined' },
  };

  readonly toggleBlockScrollBtn = computed<InteractionContract<ButtonProps>>(() => ({
    id: 'toggle-block-scroll-btn',
    type: 'Button',
    props: {
      label: `Block Scroll: ${this.dialogBlockScroll() ? 'ON' : 'OFF'}`,
      variant: 'outlined',
    },
  }));

  readonly closeDialogBtn: InteractionContract<ButtonProps> = {
    id: 'close-dialog-btn',
    type: 'Button',
    props: { label: 'Close Dialog', severity: 'primary' },
  };

  readonly confirmModalBtn: InteractionContract<ButtonProps> = {
    id: 'confirm-modal-btn',
    type: 'Button',
    props: { label: 'Confirm Action', severity: 'primary' },
  };

  readonly cancelModalBtn: InteractionContract<ButtonProps> = {
    id: 'cancel-modal-btn',
    type: 'Button',
    props: { label: 'Cancel', variant: 'outlined' },
  };

  readonly drawerLeftBtn: InteractionContract<ButtonProps> = {
    id: 'drawer-left-btn',
    type: 'Button',
    props: { label: 'Left Drawer', variant: 'outlined' },
  };

  readonly drawerRightBtn: InteractionContract<ButtonProps> = {
    id: 'drawer-right-btn',
    type: 'Button',
    props: { label: 'Right Drawer', severity: 'primary' },
  };

  readonly drawerTopBtn: InteractionContract<ButtonProps> = {
    id: 'drawer-top-btn',
    type: 'Button',
    props: { label: 'Top Drawer', variant: 'outlined' },
  };

  readonly drawerBottomBtn: InteractionContract<ButtonProps> = {
    id: 'drawer-bottom-btn',
    type: 'Button',
    props: { label: 'Bottom Drawer', variant: 'outlined' },
  };

  readonly closeDrawerBtn: InteractionContract<ButtonProps> = {
    id: 'close-drawer-btn',
    type: 'Button',
    props: { label: 'Dismiss Drawer', severity: 'primary' },
  };

  readonly popoverActionBtn: InteractionContract<ButtonProps> = {
    id: 'popover-action-btn',
    type: 'Button',
    props: { label: 'Trigger Toast & Close', severity: 'primary' },
  };

  readonly dialogContract = computed<InteractionContract<DialogProps>>(() => ({
    id: 'showcase-dialog',
    type: 'Dialog',
    props: {
      visible: this.dialogVisible(),
      header: 'Interactive Portal Dialog',
      modal: true,
      draggable: true,
      resizable: true,
      maximizable: true,
      closable: true,
      dismissableMask: true,
      blockScroll: this.dialogBlockScroll(),
    },
  }));

  readonly modalContract = computed<InteractionContract<ModalProps>>(() => ({
    id: 'showcase-modal',
    type: 'Modal',
    props: {
      visible: this.modalVisible(),
      header: 'Confirm Showcase Release',
      modal: true,
      closable: true,
      dismissableMask: true,
      blockScroll: this.dialogBlockScroll(),
    },
  }));

  readonly drawerContract = computed<InteractionContract<DrawerProps>>(() => ({
    id: 'showcase-drawer',
    type: 'Drawer',
    props: {
      visible: this.drawerVisible(),
      header: `Inspection Drawer (${this.drawerPosition()})`,
      footer: 'OrigoOverlayService · Focus Trapped',
      position: this.drawerPosition(),
      modal: true,
      dismissible: true,
      closable: true,
    },
  }));

  readonly popoverContract = computed<InteractionContract<PopoverProps>>(() => ({
    id: 'showcase-popover',
    type: 'Popover',
    props: {
      visible: this.popoverVisible(),
      title: 'Quick Inspector',
      placement: 'bottom-start',
      showClose: true,
      dismissible: true,
    },
  }));

  readonly tooltipTop: InteractionContract<TooltipProps> = {
    id: 'tt-top',
    type: 'Tooltip',
    props: { content: 'Top placement via CDK Overlay', position: 'top', trigger: 'both' },
  };

  readonly tooltipBottom: InteractionContract<TooltipProps> = {
    id: 'tt-bottom',
    type: 'Tooltip',
    props: { content: 'Bottom placement via CDK Overlay', position: 'bottom', trigger: 'both' },
  };

  readonly tooltipLeft: InteractionContract<TooltipProps> = {
    id: 'tt-left',
    type: 'Tooltip',
    props: { content: 'Left placement', position: 'left', trigger: 'both' },
  };

  readonly tooltipRight: InteractionContract<TooltipProps> = {
    id: 'tt-right',
    type: 'Tooltip',
    props: { content: 'Right placement', position: 'right', trigger: 'both' },
  };

  openDrawer(position: 'left' | 'right' | 'top' | 'bottom'): void {
    this.drawerPosition.set(position);
    this.drawerVisible.set(true);
  }

  confirmModal(): void {
    this.modalVisible.set(false);
    this.toastService.success('Modal Confirmed', 'Action executed from Modal overlay.');
  }

  onPopoverAction(): void {
    this.popoverVisible.set(false);
    this.toastService.info('Popover Action', 'Triggered inside connected CDK Popover.');
  }
}
