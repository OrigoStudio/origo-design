---
story_id: "retro-2-block-scroll"
story_key: "retro-2-block-scroll-support"
epic: 2
status: "done"
baseline_commit: "800d3c998e4a941b9c91b28e4f0c0658f52bb0ef"
---

# Story retro-2-block-scroll: Wire `blockScroll` Support in `OrigoOverlayService` and `DialogComponent`

Status: done

<!-- Note: Validation is complete. Story is ready for dev-story. -->

## Story

As a Developer and End User (Charlie / Patel),  
I want `OrigoOverlayService` and `DialogComponent` (plus `ModalComponent`, `DrawerComponent`, and full-screen `BlockUIComponent`) to wire the `blockScroll` configuration to Angular CDK's `BlockScrollStrategy` and self-contained `.cdk-global-scrollblock` styles,  
So that open modal and full-screen overlays reliably prevent background document scrolling without breaking Shadow DOM encapsulation, RTL layout, SSR safety, or teardown cleanup.

---

## Acceptance Criteria

1. **[AC-1] `OrigoOverlayConfig` & `OrigoOverlayService` Scroll Strategy Wiring (`P1-AD-1`, `P1-AD-5`, `Spike: retro-1`, `System Constraint 4`):**
   - **Given** `OrigoOverlayConfig` (`packages/angular-renderer/src/lib/overlay/overlay.models.ts`) and `OrigoOverlayService.create()` (`packages/angular-renderer/src/lib/overlay/overlay.service.ts`),
   - **When** `config.blockScroll` is `true`,
   - **Then** `OrigoOverlayService.create()` MUST configure Angular CDK `CdkOverlayConfig.scrollStrategy` with `this.overlay.scrollStrategies.block()` so that opening the overlay blocks background document scrolling (attaching `.cdk-global-scrollblock` to `document.documentElement`).
   - **And** when `config.blockScroll` is `false` or omitted:
     - For `position.type === 'connected'`, `scrollStrategy` MUST continue to use `this.overlay.scrollStrategies.reposition()`.
     - For `position.type === 'global'`, `scrollStrategy` MUST remain `undefined` (CDK default `noop()`), preserving non-blocking overlay behavior (e.g., `Snackbar`, non-blocking `Dialog`/`Drawer` when `blockScroll: false`).
   - **And** closing (`OrigoOverlayRefImpl.close()`) or disposing (`OrigoOverlayRefImpl.dispose()`, including automatic `DestroyRef` teardown) MUST cleanly detach/dispose the `CdkOverlayRef` so CDK's `BlockScrollStrategy` disables scroll blocking and removes `.cdk-global-scrollblock` from `document.documentElement`.
   *(References: `P1-AD-1`, `P1-AD-5`, `Spike: retro-1`, `docs/guidelines/overlay-portal-architecture.md`)*

2. **[AC-2] Self-Contained `.cdk-global-scrollblock` CSS with Logical Properties & Strict CSP (`AD-6`, `NFR-I18N-001`, `Global System AC-1`):**
   - **Given** `packages/angular-renderer/src/styles/overlay.scss` (which is self-contained and does not import `@angular/cdk/overlay-prebuilt.css`),
   - **When** Angular CDK's `BlockScrollStrategy` applies `.cdk-global-scrollblock` to `document.documentElement`,
   - **Then** `packages/angular-renderer/src/styles/overlay.scss` MUST define `.cdk-global-scrollblock` using CSS Logical Properties (`position: fixed; inline-size: 100%; overflow-y: scroll;`) with zero physical width/directional properties (`width` is forbidden) and zero hardcoded color/pixel literals.
   - **And** no inline `style="..."` attributes may be injected by Origo code (only CDK's own `BlockScrollStrategy` scroll-offset positioning applies).
   *(References: `AD-6`, `NFR-I18N-001`, `Global System AC-1`, `docs/guidelines/scss-and-tokens.md`, `docs/guidelines/overlay-portal-architecture.md`)*

3. **[AC-3] `DialogComponent`, `ModalComponent`, `DrawerComponent`, & Full-Screen `BlockUIComponent` Wiring (`AD-4`, `P1-AD-1`, `P1-AD-5`, `Story 2.2`):**
   - **Given** `DialogComponent` (`packages/angular-renderer/src/components/primitives/dialog/dialog.component.ts`), which already declares `blockScroll?: boolean` in `DialogProps` and `DialogContractSchema`,
   - **When** `DialogComponent` opens its overlay in `openDialog()`,
   - **Then** it MUST compute `computedBlockScroll = computed(() => this.coercedProps().blockScroll !== false)` (default `true`, matching Story 2.2 spec) and pass `blockScroll: this.computedBlockScroll()` to `this.overlayService.create(config, this.destroyRef)`.
   - **And** `ModalComponent` (`packages/angular-renderer/src/components/primitives/modal/modal.component.ts`) MUST inherit `blockScroll` support automatically via its delegation to `DialogComponent` (with `blockScroll: true` by default and `blockScroll: false` respected when explicitly passed in `ModalProps`).
   - **And** `DrawerComponent` (`packages/angular-renderer/src/components/primitives/drawer/drawer.component.ts`), which also declares `blockScroll?: boolean` in `DrawerProps` and `DrawerContractSchema`, MUST compute `computedBlockScroll = computed(() => this.coercedProps().blockScroll !== false)` and pass `blockScroll: this.computedBlockScroll()` in `openDrawer()`.
   - **And** `BlockUIComponent.openFullScreenOverlay()` (`packages/angular-renderer/src/components/primitives/block-ui/block-ui.component.ts`) MUST pass `blockScroll: true` so full-screen blocking overlays also prevent background document scrolling.
   *(References: `AD-4`, `P1-AD-1`, `P1-AD-5`, `docs/guidelines/component-invariants.md`, `epic-2-retro-2026-12-02.md`)*

4. **[AC-4] SSR Safety & Hydration Guards (`Global System AC-2`, `Spike: retro-1`):**
   - **Given** an SSR / Node.js rendering context (`isPlatformBrowser(this.platformId) === false`),
   - **When** `OrigoOverlayService.create({ ..., blockScroll: true })` or `DialogComponent` / `DrawerComponent` / `BlockUIComponent` with `visible: true` / `blocked: true` runs on the server,
   - **Then** `OrigoOverlayService.create()` MUST immediately return `OrigoNoopOverlayRef` without invoking `this.overlay.scrollStrategies.block()` or touching `document.documentElement`, ensuring zero server-side crashes.
   *(References: `Global System AC-2`, `Spike: retro-1`, `docs/guidelines/overlay-portal-architecture.md`)*

5. **[AC-5] Living Admin Template Showcase & Automated Tests (`AD-11`, `AD-12`, `docs/definition-of-done.md`, `epic-2-retro-2026-12-02.md`):**
   - **Given** `apps/admin-showcase/src/app/pages/overlays/overlays-page.component.ts` and the unit test suites in `@origo/angular-renderer` and `admin-showcase`,
   - **When** verified via `npx nx test angular-renderer`, `npx nx test admin-showcase`, `npx nx lint angular-renderer`, `npx nx lint admin-showcase`, and `npm run validate:registry`,
   - **Then** unit tests in:
     - `packages/angular-renderer/src/lib/overlay/overlay.service.spec.ts` MUST verify `blockScroll: true` applies `.cdk-global-scrollblock` to `document.documentElement` on `open()` and removes it on `close()` / `dispose()`, and `blockScroll: false` does not apply it (plus SSR no-op safety).
     - `packages/angular-renderer/src/components/primitives/dialog/dialog.component.spec.ts` MUST verify `DialogComponent` blocks scroll by default (`visible: true`), respects `blockScroll: false`, and restores scroll on close/destroy.
     - `packages/angular-renderer/src/components/primitives/drawer/drawer.component.spec.ts` MUST verify `DrawerComponent` blocks scroll by default and respects `blockScroll: false`.
     - `apps/admin-showcase/src/app/pages/epic2-showcase.spec.ts` MUST verify opening the showcase Dialog applies `.cdk-global-scrollblock` and closing it restores scrolling cleanly.
   - **And** `overlays-page.component.ts` MUST include a `blockScroll` toggle or non-blocking dialog demonstration so visual inspection can compare `blockScroll: true` (default) vs `blockScroll: false`.
   - **And** `tools/test-registry/test-registry.yaml` MUST be updated (`affected_stories` including `retro-2-block-scroll-support` on updated specs) and `npm run validate:registry` MUST pass cleanly.
   *(References: `AD-11`, `AD-12`, `docs/definition-of-done.md`, `docs/guidelines/testing-primitives.md`, `epic-2-retro-2026-12-02.md`)*

---

## Tasks / Subtasks

- [x] **Task 1: Extend `OrigoOverlayConfig`, `OrigoOverlayService`, and `overlay.scss` (AC: 1, 2, 4)**
  - [x] 1.1 Add `blockScroll?: boolean;` to `OrigoOverlayConfig` in `packages/angular-renderer/src/lib/overlay/overlay.models.ts`.
  - [x] 1.2 In `packages/angular-renderer/src/lib/overlay/overlay.service.ts` (`create()`), compute `scrollStrategy`:
    - If `config.blockScroll === true`: `this.overlay.scrollStrategies.block()`
    - Else if `config.position.type === 'connected'`: `this.overlay.scrollStrategies.reposition()`
    - Else: `undefined`
  - [x] 1.3 In `packages/angular-renderer/src/styles/overlay.scss`, add `.cdk-global-scrollblock` rule using CSS Logical Properties (`position: fixed; inline-size: 100%; overflow-y: scroll;`).

- [x] **Task 2: Wire `blockScroll` in `DialogComponent`, `DrawerComponent`, and `BlockUIComponent` (AC: 3, 4)**
  - [x] 2.1 In `packages/angular-renderer/src/components/primitives/dialog/dialog.component.ts`:
    - Add `computedBlockScroll = computed(() => this.coercedProps().blockScroll !== false);`
    - Pass `blockScroll: this.computedBlockScroll()` in `config: OrigoOverlayConfig` inside `openDialog()`.
  - [x] 2.2 In `packages/angular-renderer/src/components/primitives/drawer/drawer.component.ts`:
    - Add `computedBlockScroll = computed(() => this.coercedProps().blockScroll !== false);`
    - Pass `blockScroll: this.computedBlockScroll()` in `config: OrigoOverlayConfig` inside `openDrawer()`.
  - [x] 2.3 In `packages/angular-renderer/src/components/primitives/block-ui/block-ui.component.ts`:
    - Pass `blockScroll: true` in `openFullScreenOverlay()`.
  - [x] 2.4 Verify `ModalComponent` (`packages/angular-renderer/src/components/primitives/modal/modal.component.ts`) inherits `blockScroll` from `DialogComponent` without needing duplicate logic.

- [x] **Task 3: Update Living Admin Template Showcase (`apps/admin-showcase`) (AC: 5)**
  - [x] 3.1 Update `apps/admin-showcase/src/app/pages/overlays/overlays-page.component.ts` to expose a `blockScroll` toggle (or demo button) on the Dialog demo so reviewers can interactively test `blockScroll: true` vs `blockScroll: false` against the scrollable page.

- [x] **Task 4: Unit & Showcase Tests + Central Test Registry + Verification (AC: 1, 2, 3, 4, 5)**
  - [x] 4.1 Add `blockScroll` unit tests (default `true`, explicit `false`, close/dispose cleanup, SSR safety) to `packages/angular-renderer/src/lib/overlay/overlay.service.spec.ts`.
  - [x] 4.2 Add `blockScroll` unit tests to `packages/angular-renderer/src/components/primitives/dialog/dialog.component.spec.ts` and `packages/angular-renderer/src/components/primitives/drawer/drawer.component.spec.ts`.
  - [x] 4.3 Add `blockScroll` verification in `apps/admin-showcase/src/app/pages/epic2-showcase.spec.ts`, ensuring `fixture.destroy()` / dialog close cleans up `.cdk-global-scrollblock` in `afterEach`.
  - [x] 4.4 Update `tools/test-registry/test-registry.yaml` (`affected_stories` adding `retro-2-block-scroll-support`) and run `npm run validate:registry`, `npx nx lint angular-renderer`, `npx nx test angular-renderer`, `npx nx lint admin-showcase`, `npx nx test admin-showcase`, and `npx nx build admin-showcase`.

### Review Findings

- [x] [Review][Patch] Add `blockScroll` unit test for `BlockUIComponent` full-screen overlay & update `test-registry.yaml` [`packages/angular-renderer/src/components/primitives/block-ui/block-ui.component.spec.ts`:1, `tools/test-registry/test-registry.yaml`:1186]
- [x] [Review][Patch] Clear `document.documentElement.style.top` and `left` in `afterEach` cleanup [`packages/angular-renderer/src/lib/overlay/overlay.service.spec.ts`:60, `apps/admin-showcase/src/app/pages/epic2-showcase.spec.ts`:34]
- [x] [Review][Patch] Add JSDoc comment on `OrigoOverlayConfig.blockScroll` [`packages/angular-renderer/src/lib/overlay/overlay.models.ts`:61]
- [x] [Review][Defer] `DialogComponent` and `DrawerComponent` `closeDialog()`/`closeDrawer()` call `close()` without `dispose()` across open/close cycles [`packages/angular-renderer/src/components/primitives/dialog/dialog.component.ts`:252, `packages/angular-renderer/src/components/primitives/drawer/drawer.component.ts`:221] — deferred, pre-existing
- [x] [Review][Defer] Dynamic contract prop updates while `Dialog`/`Drawer` is already open are not applied to existing `CdkOverlayRef` [`packages/angular-renderer/src/components/primitives/dialog/dialog.component.ts`:226, `packages/angular-renderer/src/components/primitives/drawer/drawer.component.ts`:194] — deferred, pre-existing

---

## Dev Notes

### Existing Code State (Read Before Editing)

1. **`OrigoOverlayService` (`packages/angular-renderer/src/lib/overlay/overlay.service.ts`):**
   - Lines 31–65: `create<T = unknown>(config: OrigoOverlayConfig, destroyRef?: DestroyRef)` already guards SSR via `if (!this.isBrowser || !this.overlay) return new OrigoNoopOverlayRef<T>(id);`.
   - Lines 41–42 currently hardcode:
     ```ts
     const scrollStrategy =
       config.position.type === 'connected' ? this.overlay.scrollStrategies.reposition() : undefined;
     ```
   - **What changes:** Check `config.blockScroll` first (`config.blockScroll ? this.overlay.scrollStrategies.block() : ...`).
   - **What must be preserved:** Connected overlays without `blockScroll: true` MUST keep `reposition()`; SSR must still return `OrigoNoopOverlayRef`.

2. **`OrigoOverlayRefImpl` (`packages/angular-renderer/src/lib/overlay/overlay-ref.ts`):**
   - `close()` (L276) calls `this.cdkOverlayRef.detach()`, and `dispose()` (L321) calls `this.close()` + `this.cdkOverlayRef.dispose()`.
   - Angular CDK's `BlockScrollStrategy` (`@angular/cdk@22.0.7`) automatically calls `disable()` on `detach()`/`dispose()`, removing `.cdk-global-scrollblock` from `document.documentElement`. No manual `document.documentElement.classList` manipulation is needed—and doing it manually would conflict with CDK's reference-counted/stateful `BlockScrollStrategy` when multiple overlays are stacked!

3. **Global Overlay Stylesheet (`packages/angular-renderer/src/styles/overlay.scss`):**
   - Currently defines `.cdk-overlay-container`, `.cdk-global-overlay-wrapper`, `.cdk-overlay-connected-position-bounding-box`, `.cdk-overlay-backdrop`, and `.origo-overlay-pane` — it is self-contained and does **not** import `@angular/cdk/overlay-prebuilt.css`.
   - Currently **missing** `.cdk-global-scrollblock`. Without it, CDK adds the class to `<html>` but scrolling is not actually blocked in the browser.
   - **Important (`NFR-I18N-001`):** Use `inline-size: 100%;` instead of `width: 100%;` in `.cdk-global-scrollblock`!

4. **`DialogComponent` (`packages/angular-renderer/src/components/primitives/dialog/dialog.component.ts`):**
   - Already has `blockScroll?: boolean;` in `DialogProps` (L49) and `blockScroll: 'boolean'` in `DialogContractSchema` (L81).
   - `openDialog()` (L197–226) builds `OrigoOverlayConfig` without `blockScroll`.
   - Add `computedBlockScroll = computed(() => this.coercedProps().blockScroll !== false);` and pass `blockScroll: this.computedBlockScroll()`.

5. **`DrawerComponent` (`packages/angular-renderer/src/components/primitives/drawer/drawer.component.ts`):**
   - Already has `blockScroll?: boolean;` in `DrawerProps` (L33) and `blockScroll: 'boolean'` in `DrawerContractSchema` (L57).
   - `openDrawer()` (L142–195) builds `OrigoOverlayConfig` without `blockScroll`.
   - Add `computedBlockScroll = computed(() => this.coercedProps().blockScroll !== false);` and pass `blockScroll: this.computedBlockScroll()`.

6. **Test Cleanup Guardrail (JSDOM):**
   - Because `BlockScrollStrategy` adds `.cdk-global-scrollblock` (and inline `top`/`left` styles) to `document.documentElement`, any test that opens a `Dialog`, `Modal`, `Drawer`, or `OrigoOverlayService` with `blockScroll: true` MUST ensure `fixture.destroy()` or `overlayRef.dispose()` runs in `afterEach` (note `epic2-showcase.spec.ts` currently only clears `document.body.innerHTML = ''` in `afterEach`, which does NOT dispose `ComponentFixture`s or clean `document.documentElement.classList`).

### Project Structure Notes

- All overlay changes stay within `packages/angular-renderer/src/lib/overlay/`, `packages/angular-renderer/src/styles/overlay.scss`, and `packages/angular-renderer/src/components/primitives/{dialog,drawer,block-ui}/`.
- Showcase update stays within `apps/admin-showcase/src/app/pages/overlays/overlays-page.component.ts` and `apps/admin-showcase/src/app/pages/epic2-showcase.spec.ts`.
- Do NOT introduce `@angular/cdk/overlay-prebuilt.css` imports anywhere; keep `overlay.scss` self-contained and token/logical-property compliant.

### References

- [Source: `_bmad-output/implementation-artifacts/epic-2-retro-2026-12-02.md`#Action Items (Item #2)]
- [Source: `_bmad-output/implementation-artifacts/deferred-work.md`#Deferred from: code review of 2-2-modal-and-overlay-components.md]
- [Source: `_bmad-output/implementation-artifacts/stories/2-2-modal-and-overlay-components.md`#DialogComponent]
- [Source: `docs/guidelines/overlay-portal-architecture.md`]
- [Source: `docs/guidelines/component-invariants.md`]
- [Source: `docs/guidelines/scss-and-tokens.md`]
- [Source: `docs/guidelines/testing-primitives.md`]
- [Source: `docs/definition-of-done.md`]

---

## Dev Agent Record

### Agent Model Used

Gemini 4 Hydrogen (Medium)

### Debug Log References

- JSDOM note: CDK `BlockScrollStrategy._canBeEnabled()` checks `document.documentElement.scrollHeight > viewport.height`, so unit/showcase tests configure `document.documentElement.scrollHeight = 2000` during `blockScroll` assertions and clean up in `afterEach`/`finally`.

### Completion Notes List

- Ultimate context engine analysis completed - comprehensive developer guide created
- Added `blockScroll?: boolean` to `OrigoOverlayConfig` and wired `this.overlay.scrollStrategies.block()` in `OrigoOverlayService.create()` while preserving `reposition()` for connected overlays and SSR `OrigoNoopOverlayRef` safety.
- Added self-contained `.cdk-global-scrollblock` CSS rule in `packages/angular-renderer/src/styles/overlay.scss` using CSS Logical Properties (`position: fixed; inline-size: 100%; overflow-y: scroll;`).
- Wired `computedBlockScroll` (default `true`, respects `false`) in `DialogComponent` (inherited by `ModalComponent`) and `DrawerComponent`, and `blockScroll: true` in `BlockUIComponent.openFullScreenOverlay()`.
- Added interactive `Block Scroll: ON/OFF` toggle (`toggle-block-scroll-btn`) in `OverlaysPageComponent` (`apps/admin-showcase`).
- Added unit and showcase tests across `overlay.service.spec.ts`, `dialog.component.spec.ts`, `drawer.component.spec.ts`, and `epic2-showcase.spec.ts`; updated `tools/test-registry/test-registry.yaml`.
- All verifications passed: `npm run validate:registry` (122 test cases), `npx nx lint angular-renderer`, `npx nx lint admin-showcase`, `npx nx test angular-renderer` (61/61 suites, 428/428 tests), `npx nx test admin-showcase` (4/4 files, 16/16 tests), `npx nx build admin-showcase`.

### File List

- `packages/angular-renderer/src/lib/overlay/overlay.models.ts`
- `packages/angular-renderer/src/lib/overlay/overlay.service.ts`
- `packages/angular-renderer/src/styles/overlay.scss`
- `packages/angular-renderer/src/components/primitives/dialog/dialog.component.ts`
- `packages/angular-renderer/src/components/primitives/drawer/drawer.component.ts`
- `packages/angular-renderer/src/components/primitives/block-ui/block-ui.component.ts`
- `apps/admin-showcase/src/app/pages/overlays/overlays-page.component.ts`
- `packages/angular-renderer/src/lib/overlay/overlay.service.spec.ts`
- `packages/angular-renderer/src/components/primitives/dialog/dialog.component.spec.ts`
- `packages/angular-renderer/src/components/primitives/drawer/drawer.component.spec.ts`
- `packages/angular-renderer/src/components/primitives/block-ui/block-ui.component.spec.ts`
- `apps/admin-showcase/src/app/pages/epic2-showcase.spec.ts`
- `tools/test-registry/test-registry.yaml`

### Change Log

- **2026-12-04:** Implemented `blockScroll` support across `OrigoOverlayService`, `overlay.scss`, `DialogComponent`, `DrawerComponent`, `BlockUIComponent`, and `OverlaysPageComponent` with full unit/showcase tests and test registry updates.
