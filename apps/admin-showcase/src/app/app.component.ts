import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  signal,
  untracked,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs/operators';
import { InteractionContract } from '@origostudio/core';
import {
  BadgeComponent,
  BadgeProps,
  BannerComponent,
  BannerProps,
  BreadcrumbItem,
  BreadcrumbsComponent,
  BreadcrumbsProps,
  FloatingActionButtonComponent,
  FabProps,
  IconButtonComponent,
  IconButtonProps,
  OrigoToastService,
  SidebarComponent,
  SidebarProps,
  SwitchComponent,
  SwitchProps,
  ToastComponent,
  ToastProps,
  TooltipComponent,
  TooltipProps,
  WebExperienceAdapterService,
} from '@origostudio/angular-renderer';
import { ShowcaseThemeService } from './services/showcase-theme.service';

interface ShowcaseRouteMeta {
  path: string;
  label: string;
  group: string;
  icon: string;
}

const SHOWCASE_ROUTES: ShowcaseRouteMeta[] = [
  { path: '/overview', label: 'Overview', group: 'Workspace', icon: '🏠' },
  { path: '/auth/login', label: 'Login Form', group: 'Epic 1 · Auth', icon: '🔐' },
  { path: '/auth/register', label: 'Registration', group: 'Epic 1 · Auth', icon: '📝' },
  { path: '/navigation', label: 'Navigation', group: 'Epic 2 · UI', icon: '🧭' },
  { path: '/overlays', label: 'Modals & Overlays', group: 'Epic 2 · UI', icon: '🪟' },
  { path: '/feedback', label: 'Messaging & Toasts', group: 'Epic 2 · UI', icon: '🔔' },
  { path: '/status', label: 'Status & Loading', group: 'Epic 2 · UI', icon: '📊' },
  { path: '/interactions', label: 'Interactions', group: 'Epic 2 · UI', icon: '🎛️' },
];

@Component({
  selector: 'admin-root',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterOutlet,
    SidebarComponent,
    BreadcrumbsComponent,
    BannerComponent,
    ToastComponent,
    FloatingActionButtonComponent,
    IconButtonComponent,
    SwitchComponent,
    TooltipComponent,
    BadgeComponent,
  ],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
})
export class AppComponent {
  private readonly router = inject(Router);
  private readonly experienceAdapter = inject(WebExperienceAdapterService);
  private readonly toastService = inject(OrigoToastService);
  readonly themeService = inject(ShowcaseThemeService);

  readonly sidebarCollapsed = signal(false);
  readonly bannerVisible = signal(true);
  readonly currentPath = signal('/overview');
  readonly toastPosition = signal<ToastProps['position']>('top-end');
  readonly notificationCount = signal(3);

  readonly activeRouteMeta = computed(() => {
    const path = this.currentPath();
    return SHOWCASE_ROUTES.find(r => path.startsWith(r.path)) ?? SHOWCASE_ROUTES[0];
  });

  readonly sidebarContract = computed<InteractionContract<SidebarProps>>(() => ({
    id: 'showcase-sidebar',
    type: 'Sidebar',
    props: {
      'aria-label': 'Showcase Navigation',
      collapsed: this.sidebarCollapsed(),
      activeOutcome: this.activeRouteMeta().path,
      items: SHOWCASE_ROUTES.map(route => ({
        key: route.path,
        label: route.label,
        icon: route.icon,
        outcomeRef: route.path,
      })),
    },
  }));

  readonly collapseButtonContract = computed<InteractionContract<IconButtonProps>>(() => ({
    id: 'shell-sidebar-toggle',
    type: 'IconButton',
    props: {
      icon: this.sidebarCollapsed() ? '☰' : '✕',
      variant: 'outlined',
      'aria-label': this.sidebarCollapsed() ? 'Expand sidebar' : 'Collapse sidebar',
    },
  }));

  readonly collapseTooltipContract: InteractionContract<TooltipProps> = {
    id: 'shell-sidebar-tooltip',
    type: 'Tooltip',
    props: {
      content: 'Toggle navigation sidebar',
      position: 'bottom',
    },
  };

  readonly themeSwitchContract = computed<InteractionContract<SwitchProps>>(() => ({
    id: 'shell-theme-switch',
    type: 'Switch',
    props: {
      checked: this.themeService.isDark(),
      label: this.themeService.isDark() ? 'Dark' : 'Light',
      'aria-label': 'Toggle Dark Mode',
    },
  }));

  readonly rtlSwitchContract = computed<InteractionContract<SwitchProps>>(() => ({
    id: 'shell-rtl-switch',
    type: 'Switch',
    props: {
      checked: this.themeService.isRtl(),
      label: this.themeService.isRtl() ? 'RTL' : 'LTR',
      'aria-label': 'Toggle Right-to-Left Layout',
    },
  }));

  readonly notifyBtnContract: InteractionContract<IconButtonProps> = {
    id: 'shell-notify-btn',
    type: 'IconButton',
    props: {
      icon: '🔔',
      variant: 'outlined',
      'aria-label': 'Trigger sample notification',
    },
  };

  readonly notifyBadgeContract = computed<InteractionContract<BadgeProps>>(() => ({
    id: 'shell-notify-badge',
    type: 'Badge',
    props: {
      value: this.notificationCount() > 0 ? this.notificationCount() : undefined,
      dot: this.notificationCount() === 0,
      severity: 'error',
      size: 'small',
      'aria-label': `${this.notificationCount()} unread showcase notifications`,
    },
  }));

  readonly breadcrumbsContract = computed<InteractionContract<BreadcrumbsProps>>(() => {
    const meta = this.activeRouteMeta();
    const items =
      meta.path === '/overview'
        ? [{ label: 'Overview', outcomeRef: '/overview' }]
        : [
            { label: meta.group, outcomeRef: '/overview' },
            { label: meta.label, outcomeRef: meta.path },
          ];
    return {
      id: 'shell-breadcrumbs',
      type: 'Breadcrumbs',
      props: {
        home: { label: 'Home', outcomeRef: '/overview' },
        items,
        routerMode: 'state',
        'aria-label': 'Breadcrumb Navigation',
      },
    };
  });

  readonly bannerContract = computed<InteractionContract<BannerProps>>(() => ({
    id: 'shell-banner',
    type: 'Banner',
    props: {
      visible: this.bannerVisible(),
      severity: 'info',
      title: 'Pre-Epic 3 Visual Sign-Off Showcase',
      message: `Live ${this.themeService.theme().toUpperCase()} theme · ${this.themeService.direction().toUpperCase()} direction · Exercising Epic 1 & Epic 2 Shadow DOM primitives.`,
      closable: true,
      actions: [
        { label: 'Go to Overlays', action: 'go-overlays', variant: 'primary' },
        { label: 'Login Flow', action: 'go-login', variant: 'text' },
      ],
    },
  }));

  readonly toastHostContract = computed<InteractionContract<ToastProps>>(() => ({
    id: 'shell-toast-host',
    type: 'Toast',
    props: {
      position: this.toastPosition(),
      life: 4000,
      closable: true,
      'aria-label': 'Global notifications',
    },
  }));

  readonly fabContract = computed<InteractionContract<FabProps>>(() => ({
    id: 'shell-quick-fab',
    type: 'FloatingActionButton',
    props: {
      icon: this.themeService.isDark() ? '☀️' : '🌙',
      label: this.themeService.isDark() ? 'Light' : 'Dark',
      position: 'bottom-right',
      severity: 'primary',
      'aria-label': 'Quick toggle Light or Dark theme',
    },
  }));

  constructor() {
    this.router.events
      .pipe(
        filter((e): e is NavigationEnd => e instanceof NavigationEnd),
        takeUntilDestroyed()
      )
      .subscribe(event => {
        const cleanUrl = event.urlAfterRedirects.split(/[?#]/)[0] || '/overview';
        this.currentPath.set(cleanUrl);
        this.experienceAdapter.updateState('showcase-sidebar', 'activeOutcome', cleanUrl);
      });

    effect(() => {
      const selectedOutcome = this.experienceAdapter.getState(
        'showcase-sidebar',
        'activeOutcome'
      ) as string | undefined;

      if (
        selectedOutcome &&
        selectedOutcome !== untracked(() => this.currentPath()) &&
        SHOWCASE_ROUTES.some(route => route.path === selectedOutcome)
      ) {
        void this.router.navigateByUrl(selectedOutcome);
      }
    });
  }

  toggleSidebar(): void {
    this.sidebarCollapsed.update(v => !v);
  }

  onThemeSwitch(checked: boolean): void {
    this.themeService.setTheme(checked ? 'dark' : 'light');
  }

  onRtlSwitch(checked: boolean): void {
    this.themeService.setDirection(checked ? 'rtl' : 'ltr');
  }

  onNotificationBell(): void {
    this.notificationCount.update(c => (c > 0 ? c - 1 : 3));
    this.toastService.info(
      'Showcase Notification',
      `Active mode: ${this.themeService.theme().toUpperCase()} / ${this.themeService.direction().toUpperCase()}`
    );
  }

  onBreadcrumbClick(item: BreadcrumbItem): void {
    if (item?.outcomeRef) {
      void this.router.navigateByUrl(item.outcomeRef);
    }
  }

  onBannerVisibleChange(visible: boolean): void {
    this.bannerVisible.set(visible);
  }

  onBannerAction(event: { action: string; data?: unknown }): void {
    if (event.action === 'go-overlays') {
      void this.router.navigateByUrl('/overlays');
    } else if (event.action === 'go-login') {
      void this.router.navigateByUrl('/auth/login');
    }
  }

  onFabClick(): void {
    this.themeService.toggleTheme();
  }
}
