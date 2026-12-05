/**
 * Spike Prototype: Canvas & SVG --origo-* Design Token Bridge for Shadow DOM
 *
 * Demonstrates:
 * - Resolving CSS Custom Properties (--origo-*) from Shadow DOM host via getComputedStyle
 * - Reactive theme switching (.theme-light / .theme-dark / high-contrast) via MutationObserver
 * - Zero-polling caching and deterministic DestroyRef-compatible teardown
 * - ResizeObserver + devicePixelRatio canvas backing store scaling + ctx.setTransform without inline style injection
 * - Strict SSR no-op safety when isBrowser === false
 */

export interface OrigoCanvasTokenBridgeOptions {
  hostElement: HTMLElement | null;
  documentRef: Document | null;
  isBrowser: boolean;
  tokenMap: Record<string, string>;
  fallbacks?: Record<string, string>;
  onTokensChanged?: (tokens: Record<string, string>) => void;
  getComputedStyleFn?: (el: Element) => CSSStyleDeclaration;
  MutationObserverCtor?: typeof MutationObserver;
  ResizeObserverCtor?: typeof ResizeObserver;
}

export interface CanvasDprScaleResult {
  backingWidth: number;
  backingHeight: number;
  dpr: number;
  transformed: boolean;
}

export interface Canvas2DTransformTarget {
  setTransform: (a: number, b: number, c: number, d: number, e: number, f: number) => void;
}

export class OrigoCanvasTokenBridge {
  private readonly options: OrigoCanvasTokenBridgeOptions;
  private cachedTokens: Record<string, string> = {};
  private observer: MutationObserver | null = null;
  private resizeObserver: ResizeObserver | null = null;
  private disposed = false;

  constructor(options: OrigoCanvasTokenBridgeOptions) {
    this.options = options;
  }

  /**
   * Resolves all configured --origo-* CSS custom properties from the host element.
   * Returns fallback values safely in SSR / non-browser environments.
   */
  resolveTokens(): Record<string, string> {
    const resolved: Record<string, string> = {};
    const fallbacks = this.options.fallbacks ?? {};

    const getStyle =
      this.options.getComputedStyleFn ??
      (this.options.documentRef?.defaultView
        ? this.options.documentRef.defaultView.getComputedStyle.bind(
            this.options.documentRef.defaultView
          )
        : null) ??
      (typeof window !== 'undefined' ? window.getComputedStyle.bind(window) : null);

    if (!this.options.isBrowser || !this.options.hostElement || !getStyle) {
      for (const key of Object.keys(this.options.tokenMap)) {
        resolved[key] = fallbacks[key] ?? '';
      }
      this.cachedTokens = resolved;
      return { ...resolved };
    }

    const computed = getStyle(this.options.hostElement);
    const rootComputed = this.options.documentRef?.documentElement
      ? getStyle(this.options.documentRef.documentElement)
      : null;

    for (const [key, cssVar] of Object.entries(this.options.tokenMap)) {
      const value =
        computed.getPropertyValue(cssVar).trim() ||
        rootComputed?.getPropertyValue(cssVar).trim() ||
        '';
      resolved[key] = value || fallbacks[key] || '';
    }

    this.cachedTokens = resolved;
    return { ...resolved };
  }

  /**
   * Observes theme class / dir / data-theme mutations on documentElement, body, and hostElement.
   * Calls onTokensChanged only when resolved token values actually change.
   */
  observeThemeChanges(): void {
    if (this.disposed || !this.options.isBrowser || !this.options.documentRef || this.observer) {
      return;
    }

    if (Object.keys(this.cachedTokens).length === 0) {
      this.resolveTokens();
    }

    const ObserverCtor =
      this.options.MutationObserverCtor ??
      (typeof MutationObserver !== 'undefined' ? MutationObserver : null);
    if (!ObserverCtor) {
      return;
    }

    this.observer = new ObserverCtor(() => {
      if (this.disposed) return;
      const previous = this.cachedTokens;
      const next = this.resolveTokens();
      const changed = Object.keys(next).some(k => next[k] !== previous[k]);
      if (changed) {
        this.options.onTokensChanged?.(next);
      }
    });

    const config: MutationObserverInit = {
      attributes: true,
      attributeFilter: ['class', 'dir', 'data-theme'],
    };

    if (this.options.documentRef.documentElement) {
      this.observer.observe(this.options.documentRef.documentElement, config);
    }
    if (this.options.documentRef.body) {
      this.observer.observe(this.options.documentRef.body, config);
    }
    if (this.options.hostElement) {
      this.observer.observe(this.options.hostElement, config);
    }
  }

  /**
   * Observes container size changes via ResizeObserver without forced layout reflows.
   */
  observeCanvasResize(target: Element, onResize: (width: number, height: number) => void): void {
    if (this.disposed || !this.options.isBrowser || this.resizeObserver) {
      return;
    }
    const ResizeCtor =
      this.options.ResizeObserverCtor ??
      (typeof ResizeObserver !== 'undefined' ? ResizeObserver : null);
    if (!ResizeCtor) {
      return;
    }
    this.resizeObserver = new ResizeCtor(entries => {
      if (this.disposed) return;
      for (const entry of entries) {
        onResize(entry.contentRect.width, entry.contentRect.height);
      }
    });
    this.resizeObserver.observe(target);
  }

  /**
   * Scales an HTMLCanvasElement backing store for crisp devicePixelRatio rendering
   * and applies ctx.setTransform(dpr, 0, 0, dpr, 0, 0) without setting inline style="..." attributes.
   */
  scaleCanvasForDpr(
    canvas: HTMLCanvasElement,
    cssWidth: number,
    cssHeight: number,
    dpr = 1,
    ctx?: Canvas2DTransformTarget | null
  ): CanvasDprScaleResult {
    const safeDpr = Number.isFinite(dpr) && dpr > 0 ? dpr : 1;
    if (
      !Number.isFinite(cssWidth) ||
      cssWidth <= 0 ||
      !Number.isFinite(cssHeight) ||
      cssHeight <= 0
    ) {
      canvas.width = 0;
      canvas.height = 0;
      return { backingWidth: 0, backingHeight: 0, dpr: safeDpr, transformed: false };
    }

    const backingWidth = Math.max(1, Math.round(cssWidth * safeDpr));
    const backingHeight = Math.max(1, Math.round(cssHeight * safeDpr));

    canvas.width = backingWidth;
    canvas.height = backingHeight;

    let transformed = false;
    if (ctx) {
      ctx.setTransform(safeDpr, 0, 0, safeDpr, 0, 0);
      transformed = true;
    }

    return { backingWidth, backingHeight, dpr: safeDpr, transformed };
  }

  /**
   * Disconnects observers and releases references (call from DestroyRef.onDestroy).
   */
  dispose(): void {
    this.disposed = true;
    if (this.observer) {
      this.observer.disconnect();
      this.observer = null;
    }
    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
      this.resizeObserver = null;
    }
    this.cachedTokens = {};
  }
}
