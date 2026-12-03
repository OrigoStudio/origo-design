import { Injectable, PLATFORM_ID, computed, effect, inject, signal } from '@angular/core';
import { DOCUMENT, isPlatformBrowser } from '@angular/common';

export type ShowcaseTheme = 'light' | 'dark';
export type ShowcaseDirection = 'ltr' | 'rtl';

@Injectable({
  providedIn: 'root',
})
export class ShowcaseThemeService {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly document = inject(DOCUMENT, { optional: true });

  readonly theme = signal<ShowcaseTheme>('light');
  readonly direction = signal<ShowcaseDirection>('ltr');

  readonly isDark = computed(() => this.theme() === 'dark');
  readonly isRtl = computed(() => this.direction() === 'rtl');

  constructor() {
    effect(() => {
      const currentTheme = this.theme();
      const currentDir = this.direction();
      this.applyDomAttributes(currentTheme, currentDir);
    });
  }

  setTheme(nextTheme: ShowcaseTheme): void {
    this.theme.set(nextTheme);
  }

  toggleTheme(): void {
    this.theme.update(t => (t === 'light' ? 'dark' : 'light'));
  }

  setDirection(nextDirection: ShowcaseDirection): void {
    this.direction.set(nextDirection);
  }

  toggleDirection(): void {
    this.direction.update(d => (d === 'ltr' ? 'rtl' : 'ltr'));
  }

  private applyDomAttributes(theme: ShowcaseTheme, direction: ShowcaseDirection): void {
    if (!isPlatformBrowser(this.platformId) || !this.document) {
      return;
    }

    const targets = [this.document.documentElement, this.document.body].filter(
      (el): el is HTMLElement => Boolean(el)
    );

    for (const el of targets) {
      el.classList.remove('theme-light', 'theme-dark');
      el.classList.add(theme === 'dark' ? 'theme-dark' : 'theme-light');
      el.setAttribute('dir', direction);
    }
  }
}
