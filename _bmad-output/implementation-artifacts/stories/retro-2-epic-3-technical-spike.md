---
story_id: "retro-2-epic-3-spike"
story_key: "retro-2-epic-3-technical-spike"
epic: 2
status: "done"
baseline_commit: "eecd1a69c4f2d92f467ac5fc7569046b53d89124"
---

# Story retro-2-epic-3-spike: Complete Epic 3 Technical Spike (Canvas/SVG Token Bridging, Strict CSP PDFViewer, Reflow-Free Drag-and-Drop)

Status: done

<!-- Note: Validation is optional. Run validate-create-story for quality check before dev-story. -->

## Story

As a System Architect and Senior Developer (Charlie, Winston),  
I want to research, prototype, and standardize the three high-risk technical patterns for Epic 3 (`Media, Files & Visualizations`)—Canvas/SVG `--origo-*` token bridging in Shadow DOM, strict CSP `PDFViewer` worker/rendering isolation, and reflow-free pointer/keyboard drag-and-drop,  
So that Stories `3.1` through `3.4` (`ImageViewer`, `VideoPlayer`, `PDFViewer`, `BarChart`, `LineChart`, `PieChart`, `Tree`, `Timeline`, `OrgChart`, `KanbanBoard`, `Calendar`, `MapBox`) can be implemented without Shadow DOM styling breaks, CSP violations, layout-thrashing regressions, or accessibility gaps.

---

## Acceptance Criteria

1. **[AC-1] Automated Spike Harness (`tools/spikes/epic3-architecture/`) & SSR Safety (`P1-AD-1`, `Global System AC-2`):**
   - **Given** the project spike convention established by `tools/spikes/overlay-shadowdom/` (`Spike: retro-1`) and `tools/spikes/epic7-worker-csp/`,
   - **When** the Epic 3 technical spike is executed via `npm run spike:epic3`,
   - **Then** an automated spike harness at `tools/spikes/epic3-architecture/` MUST exercise and assert all three architectural pillars (Canvas/SVG token bridging, strict CSP PDFWorker/canvas isolation, and reflow-free drag-and-drop) in JSDOM/Node.
   - **And** all proposed browser APIs (`getComputedStyle`, `MutationObserver`, `ResizeObserver`, `Worker`, `setPointerCapture`, `requestAnimationFrame`) MUST be guarded with `isPlatformBrowser(PLATFORM_ID)` and `DOCUMENT` injection so SSR/Node execution safely no-ops without crashing.
   *(References: `Spike: retro-1`, `P1-AD-1`, `Global System AC-2`, `epic-2-retro-2026-12-02.md`)*

2. **[AC-2] Canvas & SVG `--origo-*` Design Token Bridging in Shadow DOM (`AD-6`, `P1-AD-1`, `P1-AD-2`, `NFR-I18N-001`):**
   - **Given** Epic 3 visualization primitives (`BarChart`, `LineChart`, `PieChart`, `MetricCard`, `OrgChart`, `Timeline`, `MapBox`) encapsulated with `ViewEncapsulation.ShadowDom`,
   - **When** Light, Dark, or High-Contrast themes (`.theme-light`, `.theme-dark`, `high-contrast` on `document.documentElement`/`document.body` or host overrides) change at runtime,
   - **Then** the spike MUST validate and standardize:
     - **SVG Strategy:** Direct `var(--origo-*)` CSS custom property consumption on SVG attributes/styles (`fill`, `stroke`, `stop-color`, `font-family`) inside Shadow DOM, plus `prefers-reduced-motion` and `dir="rtl"` logical mirroring.
     - **Canvas 2D Strategy:** A reusable `OrigoCanvasTokenBridge` (or `resolveCanvasThemeTokens()`) prototype that reads `--origo-*` custom properties from the host element via `getComputedStyle(hostElement).getPropertyValue(...)`, caches resolved palette/typography values, observes theme class mutations (`MutationObserver` on `documentElement`/`body` cleaned up via `DestroyRef`), and triggers deterministic canvas redraws without polling.
     - **Crispness & Layout:** `devicePixelRatio`-scaled canvas backing store driven by `ResizeObserver` without forced layout reflows, plus non-color accessibility guidance (patterns/labels/ARIA summaries) meeting WCAG 2.1 AA (`P1-AD-6`).
   *(References: `AD-6`, `P1-AD-1`, `P1-AD-2`, `P1-AD-6`, `NFR-I18N-001`, `docs/guidelines/scss-and-tokens.md`, `apps/admin-showcase/src/styles/_tokens.scss`)*

3. **[AC-3] Strict CSP `PDFViewer` Worker & Rendering Strategy (`AD-9`, `P1-AD-1`, `Global System AC-1`, `Global System AC-2`):**
   - **Given** strict Content Security Policy constraints (`default-src 'self'; script-src 'self'; worker-src 'self'; object-src 'none'; connect-src 'self'`) and Shadow DOM encapsulation,
   - **When** `PDFViewer` (Story 3.1) loads and renders PDF documents,
   - **Then** the spike MUST validate and document a zero-violation CSP architecture that:
     - Prohibits `eval`, `new Function`, `blob:` worker URLs, `data:` script/iframe URLs, CDN script loaders, `<embed>`/`<object>` plugins (`object-src 'none'`), and inline `style="..."` attribute injection.
     - Uses static module worker instantiation (`new Worker(new URL(..., import.meta.url), { type: 'module' })`, matching `AD-9` in `adr-epic7-web-worker-csp.md`) so `@angular/build:application` emits physical `'self'`-origin worker bundles.
     - Renders PDF pages onto Shadow DOM-hosted `<canvas>` elements (leveraging the AC-2 DPR/token bridge) with a separate accessible text/ARIA layer, safe input handling (`URL` / `ArrayBuffer` / `Uint8Array`), and SSR no-op guards.
   *(References: `AD-9`, `_bmad-output/planning-artifacts/adr-epic7-web-worker-csp.md`, `Global System AC-1`, `Global System AC-2`, `epics.md#Story 3.1`)*

4. **[AC-4] Reflow-Free Drag-and-Drop & Gesture Architecture (`P1-AD-1`, `P1-AD-5`, `P1-AD-6`, `NFR-I18N-001`):**
   - **Given** Epic 3 interactive tools (`KanbanBoard`, `Calendar`, `MapBox` in Story 3.4) and Epic 2 learnings from `SliderComponent` (forced reflow on `pointermove`) and `DialogComponent` (missing pointer capture / `ResizeObserver` race),
   - **When** a user drags items across columns/slots or pans/interacts via pointer or keyboard,
   - **Then** the spike MUST prototype and standardize a reflow-free interaction contract that:
     - Caches container/dropzone `DOMRect`s and computed `dir="rtl"` state **once** on `pointerdown` (invalidated only by `ResizeObserver` or scroll events), performing **zero** `getBoundingClientRect()` or `getComputedStyle()` reads inside `pointermove`.
     - Animates dragged elements exclusively via GPU-composited `transform: translate3d(...)` (or CSS custom property offsets without inline `style` CSP violations where applicable / class-driven states) throttled with `requestAnimationFrame`, using `setPointerCapture()` and `DestroyRef` listener teardown.
     - Provides a complete keyboard-accessible drag/reorder alternative (`Space`/`Enter` grab/drop, `Arrow` keys move, `Escape` cancel) with `aria-live="polite"` announcements and RTL coordinate mirroring.
   *(References: `P1-AD-1`, `P1-AD-5`, `P1-AD-6`, `NFR-I18N-001`, `docs/guidelines/component-invariants.md`, `epic-2-retro-2026-12-02.md`)*

5. **[AC-5] Canonical Epic 3 Architecture & Developer Guide (`docs/guidelines/epic3-visualizations-and-csp.md`):**
   - **Given** the completed spike prototypes and empirical findings,
   - **When** inspected in the repository,
   - **Then** a canonical developer guide MUST be authored at `docs/guidelines/epic3-visualizations-and-csp.md` covering:
     - **Section 1:** Canvas vs SVG decision matrix and `OrigoCanvasTokenBridge` contract (including Light/Dark/High-Contrast reactivity and SSR fallback).
     - **Section 2:** Strict CSP `PDFViewer` architecture (worker bundling per `AD-9`, `object-src 'none'` avoidance, canvas + text layer rendering).
     - **Section 3:** Reflow-free drag-and-drop & gesture contract (pointer capture, cached geometry, `rAF` batching, keyboard + `aria-live` + RTL parity).
     - **Section 4:** Explicit handoff checklist and guardrails for Stories `3.1`, `3.2`, `3.3`, and `3.4`.
   *(References: `Epic 2 Retro Action Item #3`, `epic-2-retro-2026-12-02.md`, `docs/definition-of-done.md`)*

6. **[AC-6] Package Scripts, Central Test Registry & Verification (`AD-11`, `AD-12`, `docs/definition-of-done.md`):**
   - **Given** the spike implementation and documentation,
   - **When** verified in CI/local runs,
   - **Then** `"spike:epic3"` MUST be added to root `package.json` `scripts`.
   - **And** any unit tests added under `packages/angular-renderer` (if shared utilities are promoted) or spike verification specs MUST pass cleanly, and `tools/test-registry/test-registry.yaml` MUST remain valid under `npm run validate:registry`.
   - **And** `npx nx lint angular-renderer` and `npx nx test angular-renderer` MUST pass with zero regressions.
   *(References: `AD-11`, `AD-12`, `docs/definition-of-done.md`, `tools/test-registry/validate-registry.ts`)*

---

## Tasks / Subtasks

- [x] **Task 1: Create Epic 3 Technical Spike Harness (`tools/spikes/epic3-architecture/`) (AC: 1, 6)**
  - [x] 1.1 Create `tools/spikes/epic3-architecture/run-spike.ts` following the `tools/spikes/overlay-shadowdom/run-spike.ts` JSDOM + assertion runner pattern.
  - [x] 1.2 Add `"spike:epic3": "ts-node --project tsconfig.base.json tools/spikes/epic3-architecture/run-spike.ts"` to root `package.json`.
  - [x] 1.3 Include SSR / Node no-op verification cases for all three spike modules.

- [x] **Task 2: Prototype & Verify Canvas/SVG `--origo-*` Token Bridging (AC: 2)**
  - [x] 2.1 Implement `tools/spikes/epic3-architecture/canvas-token-bridge.ts` demonstrating `getComputedStyle(hostEl).getPropertyValue('--origo-*')` resolution, token caching, `MutationObserver` theme-class reactivity (`.theme-light` / `.theme-dark`), and `DestroyRef`/teardown cleanup.
  - [x] 2.2 Verify SVG `var(--origo-*)` custom property inheritance inside `ShadowRoot` and `devicePixelRatio` canvas sizing in `run-spike.ts`.

- [x] **Task 3: Prototype & Verify Strict CSP `PDFViewer` Strategy (AC: 3)**
  - [x] 3.1 Implement `tools/spikes/epic3-architecture/pdf-csp-strategy.ts` validating static module worker URL construction (`new Worker(new URL(..., import.meta.url), { type: 'module' })`), zero `blob:`/`eval`/`new Function`/`<embed>`/`<object>` usage, and CSP-safe canvas rendering contract.
  - [x] 3.2 Cross-check alignment with `AD-9` (`_bmad-output/planning-artifacts/adr-epic7-web-worker-csp.md`) and `@angular/build:application` worker emission.

- [x] **Task 4: Prototype & Verify Reflow-Free Drag-and-Drop & Gesture Controller (AC: 4)**
  - [x] 4.1 Implement `tools/spikes/epic3-architecture/reflow-free-drag.ts` demonstrating:
    - Single-read `DOMRect` & `dir="rtl"` caching on `pointerdown`.
    - Zero `getBoundingClientRect()` / `getComputedStyle()` calls during `pointermove` (verified via spy/call-counter assertions in `run-spike.ts`).
    - `rAF`-batched `translate3d` delta calculation, `setPointerCapture()`, and clean listener teardown.
    - Keyboard grab/move/drop/cancel state machine with `aria-live` announcement payload and RTL delta inversion.

- [x] **Task 5: Author Canonical Developer Guide (`docs/guidelines/epic3-visualizations-and-csp.md`) (AC: 5)**
  - [x] 5.1 Document the Canvas/SVG token bridge pattern, strict CSP `PDFViewer` worker/canvas strategy, reflow-free drag-and-drop contract, and Story `3.1`–`3.4` handoff requirements.

- [x] **Task 6: Verification & Registry Check (AC: 1, 6)**
  - [x] 6.1 Run `npm run spike:epic3` and verify 100% assertion pass rate.
  - [x] 6.2 Run `npm run validate:registry`, `npx nx lint angular-renderer`, and `npx nx test angular-renderer` to confirm zero regressions.

### Review Findings

- [x] [Review][Patch] Register `spike-epic3-architecture` (`tools/spikes/epic3-architecture/run-spike.ts`) in Central Test Registry and run `npm run validate:registry` [`tools/test-registry/test-registry.yaml`:1021]
- [x] [Review][Patch] Flush pending `rAF` move in `ReflowFreeDragController.endDrag()` and add async `rAF` coalescing test in `run-spike.ts` [`tools/spikes/epic3-architecture/reflow-free-drag.ts`:173, `tools/spikes/epic3-architecture/run-spike.ts`:270]
- [x] [Review][Patch] Add `ResizeObserver` / scroll invalidation hooks and tests for `ReflowFreeDragController` (`invalidateDropZones`, `observeContainerResize`) and `OrigoCanvasTokenBridge` (`observeCanvasResize` + `ctx.setTransform`) [`tools/spikes/epic3-architecture/reflow-free-drag.ts`:116, `tools/spikes/epic3-architecture/canvas-token-bridge.ts`:123]
- [x] [Review][Patch] Guard `window.getComputedStyle` with `typeof window !== 'undefined'`, wrap `setPointerCapture`/`releasePointerCapture` in `try/catch`, and add SSR no-op verification for `ReflowFreeDragController` (including `handleKeyboardDrag`) [`tools/spikes/epic3-architecture/reflow-free-drag.ts`:108, `tools/spikes/epic3-architecture/canvas-token-bridge.ts`:55]
- [x] [Review][Patch] Fix `ReflowFreeDragController.handleKeyboardDrag()` to detect DOM `dir="rtl"`, ignore unrelated keys, restore start index on `Escape`, guard empty zone lists, and ignore collapsed `0`-sized dropzones in `hitTestCachedZones()` [`tools/spikes/epic3-architecture/reflow-free-drag.ts`:193, `tools/spikes/epic3-architecture/run-spike.ts`:313]
- [x] [Review][Patch] Fix `OrigoCanvasTokenBridge` initialization race when `observeThemeChanges()` precedes `resolveTokens()`, observe `hostElement` for local/`high-contrast` overrides, and avoid distorting `0`-sized canvases to `1x1` [`tools/spikes/epic3-architecture/canvas-token-bridge.ts`:96]
- [x] [Review][Patch] Harden `pdf-csp-strategy.ts` (`createStrictCspPdfWorkerUrl` protocol/opaque-origin/extension checks, `auditPdfViewerCspCompliance` `importScripts`/`<style>`/`srcdoc`/`//` checks, `preparePageRender` input validation), test `isBrowser: true` + accessible text/ARIA layer in `run-spike.ts`, and add `style-src 'self';` to `docs/guidelines/epic3-visualizations-and-csp.md` [`tools/spikes/epic3-architecture/pdf-csp-strategy.ts`:24, `docs/guidelines/epic3-visualizations-and-csp.md`:38]
- [x] [Review][Patch] Clarify JSDOM vs real `@angular/build:application` verification boundary and chained `var(--...)` token note in `docs/guidelines/epic3-visualizations-and-csp.md`, and expand SVG attribute + `prefers-reduced-motion` assertions in `run-spike.ts` [`docs/guidelines/epic3-visualizations-and-csp.md`:4, `tools/spikes/epic3-architecture/run-spike.ts`:80]
- [x] [Review][Defer] 2D intra-column vs. cross-column Kanban keyboard reordering (`orderedZoneIds` 1D model in spike; full 2D grid navigation deferred to Story 3.4 `KanbanBoard`) [`tools/spikes/epic3-architecture/reflow-free-drag.ts`:193] — deferred, Story 3.4 scope

---

## Dev Notes

### Existing Code & Precedents to Follow

1. **Spike Harness Convention (`tools/spikes/overlay-shadowdom/run-spike.ts`):**
   - Uses `jsdom` (`JSDOM` is already in root `devDependencies` at `^27.4.0`) and `ts-node --project tsconfig.base.json` (`package.json` line 19).
   - Prints a structured `SPIKE SUMMARY: X/Y assertions passed.` and exits with code `1` on any failure.
   - Note: `tsconfig.base.json` governs path mappings; keep spike imports self-contained or relative so `ts-node` executes cleanly without Angular AOT compilation overhead.

2. **Web Worker & Strict CSP Precedent (`_bmad-output/planning-artifacts/adr-epic7-web-worker-csp.md`, `AD-9`):**
   - `AD-9` already proved that `@angular/build:application` emits physical `.js` worker files when workers are instantiated with `new Worker(new URL('...', import.meta.url), { type: 'module' })`, satisfying `worker-src 'self'` without `blob:` URLs.
   - `PDFViewer` (Story 3.1) MUST follow this exact worker pattern if using a PDF parsing/rendering worker (e.g., `pdfjs-dist` worker entry) and MUST NOT fall back to `<embed>`, `<object>`, `<iframe>` with `data:`/`blob:`, or CDN worker scripts.

3. **Existing Theme & Token Infrastructure:**
   - Runtime theme injection lives in `packages/design-tokens/src/runtime/theme-injector.ts` and `packages/angular-renderer/src/lib/theme.provider.ts` (`provideOrigoTheme`).
   - Showcase light/dark tokens live in `apps/admin-showcase/src/styles/_tokens.scss` (`:root, .theme-light` and `.theme-dark`).
   - `OrigoOverlayService` (`packages/angular-renderer/src/lib/overlay/overlay.service.ts`) already reads active theme classes from `document.documentElement` / `document.body` (`theme-light`, `theme-dark`, `high-contrast`) and `dir="rtl"`. The Canvas token bridge should align with those exact class names.

4. **Reflow-Free Pointer Drag Precedent (`packages/angular-renderer/src/components/primitives/slider/slider.component.ts`):**
   - In Story 2.5 (`SliderComponent`), code review caught forced layout reflows during `pointermove` and fixed it by caching `cachedIsRtl` on `pointerdown` and binding `pointermove`/`pointerup`/`pointercancel` cleanly.
   - In Story 2.2 (`DialogComponent`), code review caught missing pointer capture and async `ResizeObserver` races.
   - Epic 3 (`KanbanBoard`, `Calendar`, `MapBox`) must generalize this into a reusable, spy-verified reflow-free drag contract.

### Project Structure Notes

- Spike files belong in `tools/spikes/epic3-architecture/` (matching `tools/spikes/overlay-shadowdom/` and `tools/spikes/epic7-worker-csp/`).
- Canonical documentation belongs in `docs/guidelines/epic3-visualizations-and-csp.md` (matching `docs/guidelines/overlay-portal-architecture.md`, `docs/guidelines/scss-and-tokens.md`, `docs/guidelines/component-invariants.md`, `docs/guidelines/testing-primitives.md`).
- Do **not** implement the actual Epic 3 components (`ImageViewer`, `PDFViewer`, `BarChart`, `KanbanBoard`, etc.) in this spike—this story produces the verified architectural spike, prototype utilities, and developer guide that unblock Stories `3.1`–`3.4`.

### References

- [Source: `_bmad-output/implementation-artifacts/sprint-status.yaml`#L123-L126]
- [Source: `_bmad-output/implementation-artifacts/epic-2-retro-2026-12-02.md`#Section 5 & Section 7 (Action Item #3)]
- [Source: `_bmad-output/planning-artifacts/adr-epic7-web-worker-csp.md`#AD-9]
- [Source: `_bmad-output/planning-artifacts/epics.md`#Epic 3: Media, Files & Visualizations]
- [Source: `_bmad-output/implementation-artifacts/stories/retro-1-overlay-portal-architecture.md`]
- [Source: `docs/guidelines/scss-and-tokens.md`]
- [Source: `docs/guidelines/component-invariants.md`]
- [Source: `docs/guidelines/overlay-portal-architecture.md`]
- [Source: `docs/definition-of-done.md`]

---

## Dev Agent Record

### Agent Model Used

Gemini 4 Hydrogen (Medium)

### Debug Log References

- Fixed synchronous `requestAnimationFrame` callback ordering in `ReflowFreeDragController.moveDrag()` so `pendingRafId` clears properly when invoked synchronously in unit/spike tests.
- Added `document.documentElement` fallback in `OrigoCanvasTokenBridge.resolveTokens()` for JSDOM environments where custom elements do not cascade `:root` custom properties.

### Completion Notes List

- Ultimate context engine analysis completed - comprehensive developer guide created
- Created Epic 3 spike harness (`tools/spikes/epic3-architecture/run-spike.ts`) and added `"spike:epic3"` script to `package.json`.
- Prototyped `OrigoCanvasTokenBridge` (`canvas-token-bridge.ts`), `pdf-csp-strategy.ts` (`AD-9` aligned), and `ReflowFreeDragController` (`reflow-free-drag.ts`), all passing 15/15 spike assertions including SSR no-op safety.
- Authored canonical developer guide at `docs/guidelines/epic3-visualizations-and-csp.md` covering Stories `3.1`–`3.4` handoff guardrails.
- Verified `npm run spike:epic3` (15/15 passed), `npm run validate:registry` (122 test cases passed), `npx nx lint angular-renderer` (0 errors, 2 pre-existing warnings), and `npx nx test angular-renderer` (61/61 suites, 429/429 tests passed).

### File List

- `package.json`
- `tools/spikes/epic3-architecture/run-spike.ts`
- `tools/spikes/epic3-architecture/canvas-token-bridge.ts`
- `tools/spikes/epic3-architecture/pdf-csp-strategy.ts`
- `tools/spikes/epic3-architecture/reflow-free-drag.ts`
- `docs/guidelines/epic3-visualizations-and-csp.md`
- `tools/test-registry/test-registry.yaml`

### Change Log

- **2026-12-04:** Completed Epic 3 Technical Spike (`tools/spikes/epic3-architecture/`), added `spike:epic3` script, and authored `docs/guidelines/epic3-visualizations-and-csp.md`.
- **2026-12-05:** Addressed all 8 code review patch findings (Central Test Registry entry, `rAF` flush on `endDrag`, `ResizeObserver` invalidation + `ctx.setTransform`, SSR/pointer-capture guards, RTL/Escape keyboard fixes, CSP URL/audit hardening, and guide clarifications). `npm run spike:epic3` (16/16 passed) and `npm run validate:registry` (123 test cases passed).
