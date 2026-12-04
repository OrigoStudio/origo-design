import { TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideOrigo9Primitives } from '@origostudio/angular-renderer';
import { OverviewPageComponent } from './overview/overview-page.component';
import { NavigationPageComponent } from './navigation/navigation-page.component';
import { OverlaysPageComponent } from './overlays/overlays-page.component';
import { FeedbackPageComponent } from './feedback/feedback-page.component';
import { StatusPageComponent } from './status/status-page.component';
import { InteractionsPageComponent } from './interactions/interactions-page.component';
import { appRoutes } from '../app.routes';
import { queryDeep, queryDeepAll } from '../testing/shadow-dom-query';

describe('Epic 2 & Overview Showcase Routes', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        OverviewPageComponent,
        NavigationPageComponent,
        OverlaysPageComponent,
        FeedbackPageComponent,
        StatusPageComponent,
        InteractionsPageComponent,
      ],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter(appRoutes),
        provideOrigo9Primitives(),
      ],
    }).compileComponents();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    if (typeof document !== 'undefined') {
      document.body.innerHTML = '';
      document.documentElement.classList.remove('cdk-global-scrollblock');
      document.documentElement.style.top = '';
      document.documentElement.style.left = '';
      delete (document.documentElement as unknown as Record<string, unknown>)['scrollHeight'];
    }
  });

  it('renders OverviewPageComponent with Epic 1 & 2 route cards', () => {
    const fixture = TestBed.createComponent(OverviewPageComponent);
    fixture.detectChanges();
    const host = fixture.nativeElement as HTMLElement;
    expect(queryDeep(host, '[data-testid="overview-hero"]')).toBeTruthy();
    expect(queryDeep(host, '[data-testid="overview-card-overlays"]')).toBeTruthy();
  });

  it('renders NavigationPageComponent with Breadcrumbs, Tabs, Stepper navigation, and Pagination', () => {
    const fixture = TestBed.createComponent(NavigationPageComponent);
    fixture.detectChanges();
    const host = fixture.nativeElement as HTMLElement;
    expect(queryDeep(host, '[data-testid="nav-demo-breadcrumbs"]')).toBeTruthy();
    expect(queryDeep(host, '[data-testid="nav-demo-tabs"]')).toBeTruthy();
    expect(queryDeep(host, '[data-testid="nav-demo-stepper"]')).toBeTruthy();
    expect(queryDeep(host, '[data-testid="nav-demo-pagination"]')).toBeTruthy();
    expect(queryDeepAll(host, '[data-testid="paged-records-list"] li').length).toBe(6);

    const nextHost = queryDeep(host, '[data-testid="nav-stepper-next-btn"]') as HTMLElement;
    const nextBtn = (nextHost.shadowRoot ?? nextHost).querySelector('button') as HTMLButtonElement;
    nextBtn.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.activeStep()).toBe('rules');
    expect(fixture.componentInstance.completedSteps()).toEqual(['domain']);

    const prevHost = queryDeep(host, '[data-testid="nav-stepper-prev-btn"]') as HTMLElement;
    const prevBtn = (prevHost.shadowRoot ?? prevHost).querySelector('button') as HTMLButtonElement;
    prevBtn.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.activeStep()).toBe('domain');

    nextBtn.click();
    fixture.detectChanges();
    nextBtn.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.activeStep()).toBe('publish');
    nextBtn.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.completedSteps()).toEqual(['domain', 'rules', 'publish']);

    const resetHost = queryDeep(host, '[data-testid="nav-stepper-reset-btn"]') as HTMLElement;
    const resetBtn = (resetHost.shadowRoot ?? resetHost).querySelector(
      'button'
    ) as HTMLButtonElement;
    resetBtn.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.activeStep()).toBe('domain');
    expect(fixture.componentInstance.completedSteps()).toEqual([]);
  });

  it('opens Dialog overlay into document.body from OverlaysPageComponent and manages blockScroll', () => {
    Object.defineProperty(document.documentElement, 'scrollHeight', {
      value: 2000,
      configurable: true,
    });

    const fixture = TestBed.createComponent(OverlaysPageComponent);
    fixture.detectChanges();
    const host = fixture.nativeElement as HTMLElement;

    const openHost = queryDeep(host, '[data-testid="open-dialog-btn"]') as HTMLElement;
    const openBtn = (openHost.shadowRoot ?? openHost).querySelector('button') as HTMLButtonElement;
    openBtn.click();
    fixture.detectChanges();
    TestBed.flushEffects();

    expect(fixture.componentInstance.dialogVisible()).toBe(true);
    expect(document.body.querySelector('.cdk-overlay-container')).toBeTruthy();
    expect(document.documentElement.classList.contains('cdk-global-scrollblock')).toBe(true);

    // Close dialog and verify scrollblock is removed
    fixture.componentInstance.dialogVisible.set(false);
    fixture.detectChanges();
    TestBed.flushEffects();
    expect(document.documentElement.classList.contains('cdk-global-scrollblock')).toBe(false);

    // Toggle blockScroll OFF and verify opening dialog does not apply .cdk-global-scrollblock
    const toggleHost = queryDeep(host, '[data-testid="toggle-block-scroll-btn"]') as HTMLElement;
    const toggleBtn = (toggleHost.shadowRoot ?? toggleHost).querySelector(
      'button'
    ) as HTMLButtonElement;
    toggleBtn.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.dialogBlockScroll()).toBe(false);

    openBtn.click();
    fixture.detectChanges();
    TestBed.flushEffects();
    expect(fixture.componentInstance.dialogVisible()).toBe(true);
    expect(document.documentElement.classList.contains('cdk-global-scrollblock')).toBe(false);

    fixture.destroy();
  });

  it('renders FeedbackPageComponent and opens Snackbar', () => {
    const fixture = TestBed.createComponent(FeedbackPageComponent);
    fixture.detectChanges();
    const host = fixture.nativeElement as HTMLElement;

    expect(queryDeep(host, '[data-testid="alert-info"]')).toBeTruthy();
    expect(queryDeep(host, '[data-testid="feedback-demo-banner"]')).toBeTruthy();

    const snackBtnHost = queryDeep(host, '[data-testid="open-snackbar-btn"]') as HTMLElement;
    const snackBtn = (snackBtnHost.shadowRoot ?? snackBtnHost).querySelector(
      'button'
    ) as HTMLButtonElement;
    snackBtn.click();
    fixture.detectChanges();
    TestBed.flushEffects();

    expect(fixture.componentInstance.snackbarVisible()).toBe(true);
  });

  it('renders StatusPageComponent and toggles Skeleton and ProgressBar', () => {
    const fixture = TestBed.createComponent(StatusPageComponent);
    fixture.detectChanges();
    const host = fixture.nativeElement as HTMLElement;

    expect(queryDeep(host, '[data-testid="skeleton-placeholder"]')).toBeTruthy();
    const toggleHost = queryDeep(host, '[data-testid="toggle-skeleton-btn"]') as HTMLElement;
    const toggleBtn = (toggleHost.shadowRoot ?? toggleHost).querySelector(
      'button'
    ) as HTMLButtonElement;
    toggleBtn.click();
    fixture.detectChanges();

    expect(queryDeep(host, '[data-testid="skeleton-loaded"]')).toBeTruthy();
  });

  it('renders InteractionsPageComponent with Accordion, Carousel, and Sliders', () => {
    const fixture = TestBed.createComponent(InteractionsPageComponent);
    fixture.detectChanges();
    const host = fixture.nativeElement as HTMLElement;

    expect(queryDeep(host, '[data-testid="showcase-accordion"]')).toBeTruthy();
    expect(queryDeep(host, '[data-testid="showcase-carousel"]')).toBeTruthy();
    expect(queryDeep(host, '[data-testid="showcase-single-slider"]')).toBeTruthy();
    expect(queryDeep(host, '[data-testid="showcase-range-slider"]')).toBeTruthy();
  });
});
