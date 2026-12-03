import { TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { OrigoToastService, provideOrigo9Primitives } from '@origostudio/angular-renderer';
import { LoginPageComponent } from './login-page.component';
import { RegistrationPageComponent } from './register-page.component';
import { appRoutes } from '../../app.routes';
import { queryDeep } from '../../testing/shadow-dom-query';

describe('Epic 1 Auth Showcase Pages (Login & Registration)', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LoginPageComponent, RegistrationPageComponent],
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
      document.body.innerHTML = '';
    }
  });

  it('renders LoginPageComponent and enforces validation when email is cleared', () => {
    const fixture = TestBed.createComponent(LoginPageComponent);
    fixture.detectChanges();

    const host = fixture.nativeElement as HTMLElement;
    expect(queryDeep(host, '[data-testid="login-page"]')).toBeTruthy();

    const emailHost = queryDeep(host, '[data-testid="login-email-input"]') as HTMLElement;
    const emailInput = (emailHost.shadowRoot ?? emailHost).querySelector(
      'input'
    ) as HTMLInputElement;
    emailInput.value = 'invalid-email';
    emailInput.dispatchEvent(new Event('input', { bubbles: true }));
    fixture.detectChanges();

    const submitHost = queryDeep(host, '[data-testid="login-submit-btn"]') as HTMLElement;
    const submitBtn = (submitHost.shadowRoot ?? submitHost).querySelector(
      'button'
    ) as HTMLButtonElement;
    submitBtn.click();
    fixture.detectChanges();

    expect(queryDeep(host, '[data-testid="login-error-alert"]')).toBeTruthy();
  });

  it('submits valid LoginPageComponent flow and dispatches toast after loading state', () => {
    vi.useFakeTimers();
    const fixture = TestBed.createComponent(LoginPageComponent);
    const toastService = TestBed.inject(OrigoToastService);
    const toastSpy = vi.spyOn(toastService, 'success');
    fixture.detectChanges();

    const host = fixture.nativeElement as HTMLElement;
    const submitHost = queryDeep(host, '[data-testid="login-submit-btn"]') as HTMLElement;
    const submitBtn = (submitHost.shadowRoot ?? submitHost).querySelector(
      'button'
    ) as HTMLButtonElement;

    submitBtn.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.submitting()).toBe(true);

    vi.advanceTimersByTime(650);
    fixture.detectChanges();

    expect(fixture.componentInstance.submitting()).toBe(false);
    expect(queryDeep(host, '[data-testid="login-success-alert"]')).toBeTruthy();
    expect(toastSpy).toHaveBeenCalledTimes(1);
    vi.useRealTimers();
  });

  it('renders RegistrationPageComponent with Epic 1 controls and handles reset + validation', () => {
    const fixture = TestBed.createComponent(RegistrationPageComponent);
    fixture.detectChanges();

    const host = fixture.nativeElement as HTMLElement;
    expect(queryDeep(host, '[data-testid="register-page"]')).toBeTruthy();
    expect(queryDeep(host, '[data-testid="reg-team-size"]')).toBeTruthy();
    expect(queryDeep(host, '[data-testid="reg-roles"]')).toBeTruthy();
    expect(queryDeep(host, '[data-testid="reg-country"]')).toBeTruthy();
    expect(queryDeep(host, '[data-testid="reg-industry"]')).toBeTruthy();
    expect(queryDeep(host, 'origo-date-picker')).toBeTruthy();
    expect(queryDeep(host, 'origo-time-picker')).toBeTruthy();
    expect(queryDeep(host, 'origo-date-range-picker')).toBeTruthy();
    expect(queryDeep(host, '[data-testid="reg-file-input"]')).toBeTruthy();
    expect(queryDeep(host, '[data-testid="reg-dropzone"]')).toBeTruthy();
    expect(queryDeep(host, '[data-testid="reg-rich-editor"]')).toBeTruthy();

    const resetHost = queryDeep(host, '[data-testid="reg-reset-btn"]') as HTMLElement;
    const resetBtn = (resetHost.shadowRoot ?? resetHost).querySelector(
      'button'
    ) as HTMLButtonElement;
    resetBtn.click();
    fixture.detectChanges();

    const submitHost = queryDeep(host, '[data-testid="reg-submit-btn"]') as HTMLElement;
    const submitBtn = (submitHost.shadowRoot ?? submitHost).querySelector(
      'button'
    ) as HTMLButtonElement;
    submitBtn.click();
    fixture.detectChanges();

    expect(queryDeep(host, '[data-testid="reg-error-alert"]')).toBeTruthy();
  });

  it('opens Select, MultiSelect, Combobox, and Date/Time pickers in RegistrationPageComponent', async () => {
    const fixture = TestBed.createComponent(RegistrationPageComponent);
    fixture.detectChanges();

    const host = fixture.nativeElement as HTMLElement;

    // 1. Primary Region (Select)
    const regionHost = queryDeep(host, '[data-testid="reg-region"]') as HTMLElement;
    const regionRoot = regionHost.shadowRoot ?? regionHost;
    const regionTrigger = regionRoot.querySelector('[role="combobox"]') as HTMLElement;
    regionTrigger.click();
    await fixture.whenStable();
    fixture.detectChanges();
    const regionOptions = regionRoot.querySelectorAll('.origo-select__option');
    expect(regionOptions.length).toBe(3);
    (regionOptions[1] as HTMLElement).click();
    await fixture.whenStable();
    fixture.detectChanges();
    expect(fixture.componentInstance.region()).toBe('eu-west');

    // 2. Assigned Roles (MultiSelect)
    const rolesHost = queryDeep(host, '[data-testid="reg-roles"]') as HTMLElement;
    const rolesRoot = rolesHost.shadowRoot ?? rolesHost;
    const rolesTrigger = rolesRoot.querySelector('[role="combobox"]') as HTMLElement;
    rolesTrigger.click();
    await fixture.whenStable();
    fixture.detectChanges();
    const rolesOptions = rolesRoot.querySelectorAll('.origo-multi-select__option');
    expect(rolesOptions.length).toBe(4);
    (rolesOptions[2] as HTMLElement).click();
    await fixture.whenStable();
    fixture.detectChanges();
    expect(fixture.componentInstance.selectedRoles()).toEqual(['architect', 'reviewer', 'auditor']);

    // 3. DatePicker, TimePicker, and DateRangePicker overlays
    const dateInput = (
      (queryDeep(host, 'origo-date-picker') as HTMLElement).shadowRoot ??
      (queryDeep(host, 'origo-date-picker') as HTMLElement)
    ).querySelector('input') as HTMLInputElement;
    dateInput.click();
    await fixture.whenStable();
    fixture.detectChanges();
    expect(queryDeep(host, '.origo-date-picker__calendar')).toBeTruthy();

    const timeInput = (
      (queryDeep(host, 'origo-time-picker') as HTMLElement).shadowRoot ??
      (queryDeep(host, 'origo-time-picker') as HTMLElement)
    ).querySelector('input') as HTMLInputElement;
    timeInput.click();
    await fixture.whenStable();
    fixture.detectChanges();
    expect(queryDeep(host, '.origo-time-picker__overlay')).toBeTruthy();

    const rangeInput = (
      (queryDeep(host, 'origo-date-range-picker') as HTMLElement).shadowRoot ??
      (queryDeep(host, 'origo-date-range-picker') as HTMLElement)
    ).querySelector('input') as HTMLInputElement;
    rangeInput.click();
    await fixture.whenStable();
    fixture.detectChanges();
    expect(queryDeep(host, '.origo-date-range-picker__calendar')).toBeTruthy();
  });
});
