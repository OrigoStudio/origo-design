import { TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { provideRouter, Router } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { OrigoToastService, provideOrigo9Primitives } from '@origostudio/angular-renderer';
import { AppComponent } from './app.component';
import { appRoutes } from './app.routes';
import { queryDeep } from './testing/shadow-dom-query';

describe('AppComponent (Living Admin Shell)', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AppComponent],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter(appRoutes),
        provideHttpClient(),
        provideOrigo9Primitives(),
      ],
    }).compileComponents();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    if (typeof document !== 'undefined') {
      document.documentElement.classList.remove('theme-light', 'theme-dark');
      document.documentElement.removeAttribute('dir');
      document.body.innerHTML = '';
    }
  });

  it('renders semantic landmarks, sidebar, breadcrumbs, and theme/RTL toggles', async () => {
    const fixture = TestBed.createComponent(AppComponent);
    const router = TestBed.inject(Router);
    await router.navigateByUrl('/overview');
    fixture.detectChanges();
    TestBed.flushEffects();

    const host = fixture.nativeElement as HTMLElement;
    expect(queryDeep(host, 'header[data-testid="showcase-header"]')).toBeTruthy();
    expect(queryDeep(host, 'nav')).toBeTruthy();
    expect(queryDeep(host, 'main#main-content')).toBeTruthy();
    expect(queryDeep(host, '[data-testid="showcase-sidebar"]')).toBeTruthy();
    expect(queryDeep(host, '[data-testid="shell-breadcrumbs"]')).toBeTruthy();
    expect(queryDeep(host, '[data-testid="theme-toggle"]')).toBeTruthy();
    expect(queryDeep(host, '[data-testid="rtl-toggle"]')).toBeTruthy();
  });

  it('switches Light/Dark and LTR/RTL from header switch Shadow DOM controls', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    TestBed.flushEffects();

    const host = fixture.nativeElement as HTMLElement;
    const themeSwitchHost = queryDeep(host, '[data-testid="shell-theme-switch"]') as HTMLElement;
    const rtlSwitchHost = queryDeep(host, '[data-testid="shell-rtl-switch"]') as HTMLElement;

    const themeInput = (themeSwitchHost.shadowRoot ?? themeSwitchHost).querySelector(
      'input[type="checkbox"]'
    ) as HTMLInputElement;
    const rtlInput = (rtlSwitchHost.shadowRoot ?? rtlSwitchHost).querySelector(
      'input[type="checkbox"]'
    ) as HTMLInputElement;

    themeInput.checked = true;
    themeInput.dispatchEvent(new Event('change', { bubbles: true }));
    rtlInput.checked = true;
    rtlInput.dispatchEvent(new Event('change', { bubbles: true }));
    fixture.detectChanges();
    TestBed.flushEffects();

    expect(document.documentElement.classList.contains('theme-dark')).toBe(true);
    expect(document.documentElement.getAttribute('dir')).toBe('rtl');
  });

  it('triggers OrigoToastService notification when bell button is clicked', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const toastService = TestBed.inject(OrigoToastService);
    const spy = vi.spyOn(toastService, 'info');
    fixture.detectChanges();

    const host = fixture.nativeElement as HTMLElement;
    const bellHost = queryDeep(host, '[data-testid="shell-notify-btn"]') as HTMLElement;
    const bellBtn = (bellHost.shadowRoot ?? bellHost).querySelector('button') as HTMLButtonElement;
    bellBtn.click();
    fixture.detectChanges();

    expect(spy).toHaveBeenCalledTimes(1);
  });
});
