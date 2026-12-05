# Epic 3 Visualizations, Strict CSP Media & Reflow-Free Interactions Guide

**Owners:** Charlie (Senior Developer), Winston (System Architect)  
**Status:** Active Canonical Guide (JSDOM Spike Verified via `npm run spike:epic3`; bundler worker emission verified via `AD-9`)  
**Applies To:** `@origostudio/angular-renderer` (Epic 3 Stories `3.1`–`3.4`), `apps/admin-showcase`  
**Related Architecture Decisions:** `AD-6` (Design Tokens Single Source of Truth), `AD-9` (Web Worker CSP & Isolation), `P1-AD-1` (Standalone + Signals + Zoneless), `P1-AD-2` (Theme Token Inheritance), `P1-AD-5` (Composition over Inheritance), `P1-AD-6` (Accessibility & WCAG 2.1 AA), `NFR-I18N-001` (RTL via CSS Logical Properties)  
**Spike Reference:** `tools/spikes/epic3-architecture/` (`npm run spike:epic3`)

---

## 1. Canvas & SVG `--origo-*` Token Bridging in Shadow DOM

All Epic 3 primitives enforce `ViewEncapsulation.ShadowDom` (`P1-AD-1`). While CSS Custom Properties (`--origo-*`) penetrate shadow boundaries automatically, **HTML5 `<canvas>` 2D/WebGL contexts cannot parse `var(--origo-*)` strings**.

### 1.1 SVG vs. Canvas Decision Matrix

| Rendering Target     | Applicable Components                                                     | Token Consumption Strategy                                                                                    | Theme Reactivity                                                                                             |
| -------------------- | ------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| **SVG**              | `BarChart`, `LineChart`, `PieChart`, `MetricCard`, `OrgChart`, `Timeline` | Direct `var(--origo-*)` on `fill`, `stroke`, `stop-color`, `font-family` in Shadow DOM CSS/templates          | Automatic via CSS cascade (`.theme-light`, `.theme-dark`, `high-contrast`)                                   |
| **HTML5 `<canvas>`** | High-density `LineChart` / `BarChart`, `PDFViewer`, `MapBox`              | Resolve `--origo-*` via `OrigoCanvasTokenBridge` (`getComputedStyle(hostEl)` with `documentElement` fallback) | `MutationObserver` on `documentElement` & `body` (`class`, `dir`, `data-theme`), cleaned up via `DestroyRef` |

### 1.2 `OrigoCanvasTokenBridge` Contract (`tools/spikes/epic3-architecture/canvas-token-bridge.ts`)

1. **SSR Guard (`Global System AC-2`):** Inject `PLATFORM_ID` and `DOCUMENT`. When `!isPlatformBrowser(platformId)`, `resolveTokens()` MUST immediately return static fallback values without touching `window.getComputedStyle` or `MutationObserver`.
2. **Zero Polling:** Observe `attributes: true, attributeFilter: ['class', 'dir', 'data-theme']` on `document.documentElement` and `document.body`. Only invoke canvas redraws when resolved token values actually change.
3. **High-DPI (`devicePixelRatio`) & CSP Compliance:**
   - Set `canvas.width = Math.round(cssWidth * dpr)` and `canvas.height = Math.round(cssHeight * dpr)` and scale the 2D context (`ctx.setTransform(dpr, 0, 0, dpr, 0, 0)`).
   - Size the canvas element using CSS classes / logical properties (`inline-size: 100%; block-size: 100%;`) in the component `.scss` — **never** inject inline `style="..."` attributes (`Global System AC-1`).
   - Note: `getComputedStyle` returns raw `var(...)` strings for nested custom-property aliases unless registered with `@property`; keep canvas-bridged semantic `--origo-*` tokens resolved to concrete values (matching `apps/admin-showcase/src/styles/_tokens.scss`).
4. **Accessibility (`P1-AD-6`):**
   - Charts MUST NOT rely on color alone: pair series colors with distinct stroke dash patterns, point markers, or direct data labels.
   - Provide an accessible `role="img"` + `aria-label` summary or visually-hidden data table fallback for screen readers.

---

## 2. Strict CSP `PDFViewer` Architecture (`AD-9`)

`PDFViewer` (Story `3.1`) MUST operate under strict Content Security Policy headers:
`default-src 'self'; script-src 'self'; worker-src 'self'; style-src 'self'; object-src 'none'; connect-src 'self'`.

### 2.1 Prohibitions (Zero Exceptions)

- **NO `<embed>` or `<object>` tags:** Violates `object-src 'none'` and breaks Shadow DOM theming.
- **NO `blob:` worker URLs or `URL.createObjectURL` for scripts:** Violates `worker-src 'self'`.
- **NO `eval()`, `new Function()`, or CDN script loaders:** Violates `script-src 'self'`.
- **NO inline `style="..."` attributes:** Violates `style-src` strict CSP.

### 2.2 Approved Worker & Rendering Pattern (`tools/spikes/epic3-architecture/pdf-csp-strategy.ts`)

1. **Static Module Worker (`AD-9`):** Instantiate any PDF parsing/rendering worker with:
   ```ts
   new Worker(new URL('./pdf.worker.mjs', import.meta.url), { type: 'module' });
   ```
   `@angular/build:application` emits this as a physical `'self'`-origin `.js` chunk in `dist/` (proven in `AD-9`; Story `3.1` MUST verify `pdfjs-dist` worker chunk emission in `nx build`).
2. **Shadow DOM `<canvas>` + Accessible Text Layer:** Render PDF pages onto a DPR-scaled `<canvas>` using `OrigoCanvasTokenBridge` for viewer chrome/background tokens, paired with a selectable/accessible text/ARIA layer inside Shadow DOM.
3. **SSR No-Op:** When `!isPlatformBrowser(platformId)`, render a clean placeholder/skeleton without instantiating `Worker` or accessing `<canvas>` 2D contexts.

---

## 3. Reflow-Free Drag-and-Drop & Gesture Architecture

Epic 2 reviews caught forced layout reflows in `SliderComponent` (`pointermove` calling layout/style reads) and missing `setPointerCapture()` / `ResizeObserver` races in `DialogComponent`. Epic 3 (`KanbanBoard`, `Calendar`, `MapBox`) MUST follow the `ReflowFreeDragController` contract (`tools/spikes/epic3-architecture/reflow-free-drag.ts`).

### 3.1 Pointer Lifecycle Rules

1. **Measure ONCE on `pointerdown`:**
   - Read `getComputedStyle(hostElement).direction === 'rtl'` once.
   - Read `getBoundingClientRect()` for all candidate dropzones once (invalidate only on `ResizeObserver` or scroll).
   - Call `target.setPointerCapture(event.pointerId)`.
2. **Zero Layout Reads in `pointermove`:**
   - **NEVER** call `getBoundingClientRect()`, `offsetWidth`, `scrollTop`, or `getComputedStyle()` inside `pointermove`.
   - Batch position updates via `requestAnimationFrame` and move dragged previews using GPU-composited `transform: translate3d(x, y, 0)` (via CSS custom properties on a dragging class).
3. **Deterministic Teardown (`DestroyRef`):**
   - Cancel any pending `requestAnimationFrame`, call `releasePointerCapture`, and remove document/window listeners inside `DestroyRef.onDestroy()`.

### 3.2 Keyboard & RTL Parity (`P1-AD-6`, `NFR-I18N-001`)

- Every draggable item MUST support keyboard reordering:
  - `Space` / `Enter`: Grab / drop item.
  - `ArrowLeft` / `ArrowRight` / `ArrowUp` / `ArrowDown`: Move between dropzones/slots (**invert `ArrowLeft`/`ArrowRight` step direction when `dir="rtl"`**).
  - `Escape`: Cancel drag and restore original position.
- Emit concise status messages into an `aria-live="polite"` region on grab, move, drop, and cancel.

---

## 4. Handoff Checklist for Epic 3 Stories (`3.1`–`3.4`)

- **Story 3.1 (`ImageViewer`, `VideoPlayer`, `PDFViewer`, `Avatar`):**
  - `PDFViewer` uses static `'self'` module worker (`AD-9`), Shadow DOM `<canvas>` + text layer, and SSR guard.
  - Full-screen `ImageViewer` / `PDFViewer` previews reuse `DialogComponent` / `OrigoOverlayService` (inheriting `blockScroll` from `retro-2-block-scroll-support`).
- **Story 3.2 (`BarChart`, `LineChart`, `PieChart`, `MetricCard`):**
  - SVG charts bind `var(--origo-*)` directly; Canvas charts use `OrigoCanvasTokenBridge` + `ResizeObserver` + `MutationObserver`.
  - Tooltips reuse `TooltipComponent` / `OrigoOverlayService`.
- **Story 3.3 (`Tree`, `Timeline`, `OrgChart`):**
  - Connectors use SVG `var(--origo-*)` or CSS logical properties (`border-inline-start`, `inset-inline-start`) for automatic RTL mirroring.
  - Interactive node popovers reuse `PopoverComponent` / `OrigoOverlayService`.
- **Story 3.4 (`KanbanBoard`, `Calendar`, `MapBox`):**
  - Drag/pan interactions use `ReflowFreeDragController` (cached `DOMRect`s on `pointerdown`, `rAF` + `translate3d`, `setPointerCapture`, `DestroyRef` cleanup, keyboard + `aria-live` + RTL parity).
- **All Epic 3 Stories (`docs/definition-of-done.md`):**
  - Update `apps/admin-showcase` with live interactive routes for every new primitive.
  - Update `tools/test-registry/test-registry.yaml` and verify `npm run validate:registry`.
