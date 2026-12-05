/**
 * Spike Prototype: Strict CSP PDFViewer Worker & Rendering Strategy (AD-9 Aligned)
 *
 * Enforces:
 * - default-src 'self'; script-src 'self'; worker-src 'self'; style-src 'self'; object-src 'none'; connect-src 'self'
 * - Zero blob: worker URLs, zero eval/new Function, zero <embed>/<object>, zero inline style="..."
 * - Static module worker URL construction compatible with @angular/build:application
 * - SSR-safe no-op execution when isBrowser === false
 */

export interface PdfCspAuditResult {
  compliant: boolean;
  violations: string[];
}

export interface PdfPageRenderResult {
  rendered: boolean;
  pageNumber: number;
  backingWidth: number;
  backingHeight: number;
  textLayerEnabled: boolean;
  ariaLabel: string;
  reason?: string;
}

const FORBIDDEN_PATTERNS: Array<{ label: string; pattern: RegExp }> = [
  { label: 'blob: URL usage', pattern: /\bblob:|URL\.createObjectURL\s*\(/i },
  { label: 'eval() usage', pattern: /\beval\s*(?:\?\.)?\(/i },
  { label: 'new Function() usage', pattern: /\bnew\s+Function\s*\(/i },
  { label: 'importScripts() usage', pattern: /\bimportScripts\s*\(/i },
  {
    label: '<embed> or <object> tag usage (violates object-src none)',
    pattern: /<\s*(embed|object)\b/i,
  },
  { label: '<style> tag injection', pattern: /<\s*style\b/i },
  { label: 'iframe srcdoc usage', pattern: /\bsrcdoc\s*=/i },
  {
    label: 'data: URI script or PDF fallback',
    pattern: /data:(?:text\/javascript|application\/javascript|application\/pdf)/i,
  },
  {
    label: 'inline style attribute or style.cssText injection',
    pattern: /\sstyle\s*=|\.style\.cssText\s*=|setAttribute\s*\(\s*['"]style['"]/i,
  },
  {
    label: 'external CDN or protocol-relative script URL',
    pattern: /(?:https?:\/\/[^\s'"]+\.(?:js|mjs)|['"]\/\/[^\s'"]+)/i,
  },
];

/**
 * Resolves and validates a strict CSP same-origin module worker URL.
 * Rejects control-character obfuscation, opaque origins, non-http(s) schemes,
 * cross-origin URLs, and non-script targets.
 */
export function createStrictCspPdfWorkerUrl(
  baseOriginUrl: string,
  workerRelativePath: string
): string {
  const sanitized = workerRelativePath.replace(/[\t\n\r]/g, '').trim();
  const lower = sanitized.toLowerCase();
  if (!sanitized || lower.startsWith('blob:') || lower.startsWith('data:')) {
    throw new Error(`Strict CSP violation: forbidden worker URL "${workerRelativePath}"`);
  }

  const base = new URL(baseOriginUrl);
  const resolved = new URL(sanitized, base);
  if (
    !['http:', 'https:'].includes(resolved.protocol) ||
    resolved.origin === 'null' ||
    resolved.origin !== base.origin
  ) {
    throw new Error(
      `Strict CSP violation: worker "${resolved.toString()}" does not match 'self' (${base.origin})`
    );
  }

  if (!/\.(?:m?js)$/i.test(resolved.pathname)) {
    throw new Error(
      `Strict CSP violation: worker URL "${resolved.pathname}" must target a .js or .mjs module`
    );
  }

  return resolved.toString();
}

/**
 * Audits a PDFViewer implementation snippet/template for strict CSP compliance.
 */
export function auditPdfViewerCspCompliance(source: string): PdfCspAuditResult {
  const violations: string[] = [];
  for (const rule of FORBIDDEN_PATTERNS) {
    if (rule.pattern.test(source)) {
      violations.push(rule.label);
    }
  }
  return {
    compliant: violations.length === 0,
    violations,
  };
}

/**
 * SSR-safe controller modeling Shadow DOM <canvas> PDF page rendering + accessible text/ARIA layer.
 */
export class PdfPageRenderController {
  private readonly isBrowser: boolean;

  constructor(options: { isBrowser: boolean }) {
    this.isBrowser = options.isBrowser;
  }

  preparePageRender(
    pageNumber: number,
    viewportWidth: number,
    viewportHeight: number,
    dpr = 1,
    totalPages?: number
  ): PdfPageRenderResult {
    if (!this.isBrowser) {
      return {
        rendered: false,
        pageNumber,
        backingWidth: 0,
        backingHeight: 0,
        textLayerEnabled: false,
        ariaLabel: '',
        reason: 'ssr-noop',
      };
    }

    if (
      !Number.isInteger(pageNumber) ||
      pageNumber < 1 ||
      !Number.isFinite(viewportWidth) ||
      viewportWidth <= 0 ||
      !Number.isFinite(viewportHeight) ||
      viewportHeight <= 0
    ) {
      return {
        rendered: false,
        pageNumber,
        backingWidth: 0,
        backingHeight: 0,
        textLayerEnabled: false,
        ariaLabel: '',
        reason: 'invalid-input',
      };
    }

    const safeDpr = Number.isFinite(dpr) && dpr > 0 ? dpr : 1;
    const ariaLabel = totalPages
      ? `PDF Page ${pageNumber} of ${totalPages}`
      : `PDF Page ${pageNumber}`;

    return {
      rendered: true,
      pageNumber,
      backingWidth: Math.max(1, Math.round(viewportWidth * safeDpr)),
      backingHeight: Math.max(1, Math.round(viewportHeight * safeDpr)),
      textLayerEnabled: true,
      ariaLabel,
    };
  }
}
