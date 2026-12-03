import { TestBed } from '@angular/core/testing';
import { PLATFORM_ID, provideZonelessChangeDetection } from '@angular/core';
import { ShowcaseThemeService } from './showcase-theme.service';

describe('ShowcaseThemeService', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    if (typeof document !== 'undefined') {
      document.documentElement.classList.remove('theme-light', 'theme-dark');
      document.documentElement.removeAttribute('dir');
      document.body.classList.remove('theme-light', 'theme-dark');
      document.body.removeAttribute('dir');
    }
  });

  it('applies default light theme and ltr direction to documentElement and body', () => {
    TestBed.configureTestingModule({
      providers: [provideZonelessChangeDetection()],
    });

    const service = TestBed.inject(ShowcaseThemeService);
    TestBed.flushEffects();

    expect(service.theme()).toBe('light');
    expect(service.direction()).toBe('ltr');
    expect(document.documentElement.classList.contains('theme-light')).toBe(true);
    expect(document.body.classList.contains('theme-light')).toBe(true);
    expect(document.documentElement.getAttribute('dir')).toBe('ltr');
    expect(document.body.getAttribute('dir')).toBe('ltr');
  });

  it('toggles Light/Dark and LTR/RTL attributes across documentElement and body', () => {
    TestBed.configureTestingModule({
      providers: [provideZonelessChangeDetection()],
    });

    const service = TestBed.inject(ShowcaseThemeService);
    TestBed.flushEffects();

    service.toggleTheme();
    service.toggleDirection();
    TestBed.flushEffects();

    expect(service.isDark()).toBe(true);
    expect(service.isRtl()).toBe(true);
    expect(document.documentElement.classList.contains('theme-dark')).toBe(true);
    expect(document.documentElement.classList.contains('theme-light')).toBe(false);
    expect(document.body.classList.contains('theme-dark')).toBe(true);
    expect(document.documentElement.getAttribute('dir')).toBe('rtl');
    expect(document.body.getAttribute('dir')).toBe('rtl');
  });

  it('safely no-ops DOM updates on server platform (SSR)', () => {
    const addSpy = vi.spyOn(document.documentElement.classList, 'add');
    const attrSpy = vi.spyOn(document.documentElement, 'setAttribute');

    TestBed.configureTestingModule({
      providers: [provideZonelessChangeDetection(), { provide: PLATFORM_ID, useValue: 'server' }],
    });

    const service = TestBed.inject(ShowcaseThemeService);
    service.setTheme('dark');
    service.setDirection('rtl');
    TestBed.flushEffects();

    expect(addSpy).not.toHaveBeenCalled();
    expect(attrSpy).not.toHaveBeenCalled();
  });
});
