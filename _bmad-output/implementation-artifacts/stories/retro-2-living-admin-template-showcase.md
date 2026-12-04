---
story_id: "retro-2"
story_key: "retro-2-living-admin-template-showcase"
baseline_commit: "e7f4940"
epic: 2
status: "done"
---

# Story retro-2: Bootstrap Living Admin Template Showcase (Epics 1 & 2)

Status: done

<!-- Note: Validation is complete. Story is ready for dev-story. -->

## Story

As a Developer and Project Lead (Charlie, Elena, Patel),  
I want a Living Admin Template Showcase Angular application (`apps/admin-showcase`) covering real-world Epic 1 flows (Login and Registration forms) and all Epic 2 primitives with live Light/Dark theme and LTR/RTL direction switching,  
So that we can visually inspect, verify, and interact with every primitive through an end user's eyes before Epic 3 kickoff, eliminate JSDOM-only visual blind spots, and establish the routed showcase substrate for Playwright/axe-core checks and Epic 3+ stories.

---

## Acceptance Criteria

1. **[AC-1] Standalone Zoneless Nx Angular Application (`apps/admin-showcase`) (`P1-AD-1`, `AD-2`, `AD-4`):**
   - **Given** the Nx monorepo (`nx.json` `appsDir: "apps"`),
   - **When** the Living Admin Template Showcase is bootstrapped at `apps/admin-showcase/`,
   - **Then** it must be an Angular 22 standalone, zoneless application (`provideZonelessChangeDetection()`, `provideRouter(routes)`, `provideOrigo9Primitives()`, `provideHttpClient()`) configured with `@angular/build:application`, `@angular/build:dev-server`, `@nx/eslint:lint`, and Vitest unit tests (`@analogjs/vite-plugin-angular` + `jsdom`, matching `packages/playground`), tagged `"scope:admin-showcase"`, `"type:app"` in `apps/admin-showcase/project.json`.
   - **And** `packages/playground` (`@origostudio/playground`) MUST remain untouched and fully functional.
   - **And** root `package.json` must expose `"showcase": "nx serve admin-showcase"` alongside existing scripts, and `npx nx build admin-showcase`, `npx nx lint admin-showcase`, and `npx nx test admin-showcase` must all pass cleanly.
   *(References: `P1-AD-1`, `AD-2`, `AD-4`, `nx.json`, `eslint.config.js`)*

2. **[AC-2] Semantic Design Token Layer, Light/Dark Theme & LTR/RTL Switching (`AD-6`, `P1-AD-2`, `NFR-I18N-001`, `ADR 003`, `Spike: retro-1`):**
   - **Given** the persistent showcase header toolbar,
   - **When** the user toggles Theme (`Light` / `Dark`) or Direction (`LTR` / `RTL`),
   - **Then** Theme switching MUST update `.theme-light` / `.theme-dark` classes on BOTH `document.documentElement` and `document.body` (via `DOCUMENT` + `isPlatformBrowser` guard) so that `OrigoOverlayService.resolvePanelClasses()` propagates the active theme class onto CDK overlay panes projected outside Shadow DOM.
   - **And** Direction switching MUST update `dir="ltr"` / `dir="rtl"` on `document.documentElement` and `document.body` so that Shadow DOM components mirror via CSS Logical Properties AND `OrigoOverlayService.resolveDirection()` propagates `dir` onto floating overlays.
   - **And** `apps/admin-showcase/src/styles.scss` MUST import `packages/angular-renderer/src/styles/overlay.scss` and a complete Light/Dark `--origo-*` semantic token stylesheet (`apps/admin-showcase/src/styles/_tokens.scss`, layered over `@origo/design-tokens`) defining all surface, text, border, severity, spacing, radius, shadow, typography, motion, and z-index variables consumed by Epic 1 & Epic 2 primitives (plus `--color-*` / `--spacing-*` bridge variables for `SidebarComponent`) with WCAG 2.1 AA contrast (>= 4.5:1 for normal text).
   - **And** all showcase-authored `.scss` files MUST use `var(--origo-*)` semantic tokens and CSS Logical Properties (`padding-inline`, `margin-inline`, `inset-inline-start`, `border-inline-start`, `inline-size`, `block-size`) with zero hardcoded physical directional properties.
   *(References: `AD-6`, `P1-AD-2`, `NFR-I18N-001`, `ADR 003`, `Spike: retro-1`, `docs/guidelines/scss-and-tokens.md`, `docs/guidelines/overlay-portal-architecture.md`)*

3. **[AC-3] Enterprise Admin Shell & Routed Views (`P1-AD-1`, `P1-AD-5`, `P1-AD-6`, `AD-12`):**
   - **Given** a user visiting the Living Admin Template Showcase,
   - **When** navigating the application,
   - **Then** the app shell must render using Origo primitives:
     - `SidebarComponent` (`origo-sidebar`) navigating across showcase routes, synchronized with Angular `Router` (`NavigationEnd`) and `WebExperienceAdapterService`.
     - Persistent top bar (`<header>`) containing app title, active route indicator, **Light/Dark** theme toggle (`Switch` or `ButtonGroup`), **LTR/RTL** direction toggle, `Tooltip`-annotated utility controls, and status `Badge`.
     - `BreadcrumbsComponent` (`origo-breadcrumbs`) reflecting the current route hierarchy.
     - Optional dismissible system `BannerComponent` (`origo-banner`) toggleable from the shell/feedback view.
     - Global `<origo-toast>` host wired to `OrigoToastService` so any route can trigger toast notifications.
     - Quick-action `FloatingActionButtonComponent` (`origo-fab`) with accessible `aria-label`.
   - **And** the showcase must expose dedicated, bookmarkable routes:
     - `/overview` (default redirect from `/` and `**`): Showcase landing summary with Epic 1 & Epic 2 coverage cards and quick links.
     - `/auth/login`: Epic 1 Login Flow.
     - `/auth/register`: Epic 1 Registration & Onboarding Flow.
     - `/navigation`: Epic 2 Story 2.1 Navigation Showcase.
     - `/overlays`: Epic 2 Story 2.2 Modal & Overlay Showcase.
     - `/feedback`: Epic 2 Story 2.3 Messaging & Notification Showcase.
     - `/status`: Epic 2 Story 2.4 Status & Loading Showcase.
     - `/interactions`: Epic 2 Story 2.5 Utility & Interaction Showcase.
   - **And** every route must maintain semantic landmarks (`<header>`, `<nav>`, `<main>`), a single `<h1>` per view, and `[data-testid]` attributes for future Playwright smoke & `axe-core` verification.
   *(References: `P1-AD-1`, `P1-AD-5`, `P1-AD-6`, `AD-12`, `docs/guidelines/component-invariants.md`, `epic-2-retro-2026-12-02.md`)*

4. **[AC-4] Epic 1 Real-World Auth Flows — Login & Registration Forms (`FR1`, `FR2`, `FR14`, `P1-AD-1`, `P1-AD-4`, `P2-AD-2`):**
   - **Given** the `/auth/login` and `/auth/register` routes,
   - **When** rendered and interacted with by a user,
   - **Then** **`/auth/login`** must present a realistic Enterprise Sign-In flow built with `Container`, `Card`, `Stack`, `Grid`, `Divider`, `FormField`, and `Label` containing:
     - `TextInput` (email/username with live validation error state; password with `type: 'password'`), `Select` (workspace/tenant), `Checkbox` ("Remember device"), `Switch` ("Enforce SSO"), `Button` (Sign In demonstrating async `loading: true` idempotency + `OrigoToastService` result), `ButtonGroup` + `IconButton` (SSO/secondary actions), and `Alert` (inline validation/auth status).
   - **And** **`/auth/register`** must present a realistic Enterprise Account Registration & Onboarding flow (using `Card`, `Stack`, `Grid`, `VBox`, `HBox`, `FormField`, `Divider`) exercising all remaining Epic 1 primitives:
     - `TextInput`, `InputNumber` (team size), `Textarea` (organization notes), `RadioGroup` (account tier), `Select` (region), `MultiSelect` (roles/permissions), `Autocomplete` (country/timezone), `Combobox` (industry), `DatePicker` (start date), `TimePicker` (onboarding slot), `DateRangePicker` (trial window), `FileInput` (avatar/ID file), `Dropzone` (compliance document drop), `RichTextEditor` (workspace bio), `Chip` (selected tags), `Checkbox` (terms agreement), `Button` (Submit & Reset), and `Alert` (validation/submission summary).
   - **And** submitting either form must display live captured state/payload feedback without crashing on SSR, missing props, or `props: null` edge cases.
   *(References: `P1-AD-1`, `P1-AD-4`, `P1-AD-5`, `P2-AD-2`, `AD-6`, `AD-11`)*

5. **[AC-5] Epic 2 Interactive Primitives Showcases (`FR3`, `FR4`, `Spike: retro-1`, `P1-AD-6`, `NFR-I18N-001`):**
   - **Given** the `/navigation`, `/overlays`, `/feedback`, `/status`, and `/interactions` routes,
   - **When** each view is rendered and exercised interactively,
   - **Then** all **22 Epic 2 primitives** must be demonstrated in realistic interactive configurations:
     - **`/navigation`:** `Breadcrumbs` (interactive path), `Tabs` (horizontal + vertical, closable, lazy panels), `Stepper` (linear & non-linear steps with Next/Previous/Complete), `Pagination` (`Paginator` with `rowsPerPageOptions` updating a visible paged record list).
     - **`/overlays`:** `Dialog` (modal, draggable, resizable, maximizable), `Modal` (confirm dialog), `Drawer` (`left`, `right`, `top`, `bottom` / RTL mirroring), `Popover` (trigger projected via `[slot=trigger]` + interactive body), and `Tooltip` (`top`, `bottom`, `left`, `right` hover/focus targets) — including a demonstration inside an `overflow: hidden` `Card` proving `OrigoOverlayService` portal escape and Light/Dark/RTL inheritance.
     - **`/feedback`:** `Alert` (`info`, `success`, `warn`, `error`; `standard`, `outlined`, `filled`; closable & action buttons), `Toast` (interactive buttons calling `OrigoToastService.info/success/warn/error` + position selector), `Snackbar` (trigger with action button & duration), `Banner` (inline + sticky preview with actions).
     - **`/status`:** `Spinner` (sizes/variants), `ProgressBar` (determinate with interactive increment/decrement + indeterminate mode), `Skeleton` (text/rect/circle + toggle between loading skeleton and loaded `Card`), `Badge` (numeric, `max: 99`, dot, interactive click, severities), `Tag` (filled/outlined/rounded/removable with restore button), `BlockUI` (scoped container blocking toggle + full-screen overlay demo with automatic 2.5s safety release and manual dismiss so the UI cannot stay locked).
     - **`/interactions`:** `Accordion` (single-expand & multi-expand modes, disabled panel, badge), `Carousel` (multi-visible responsive cards, circular toggle, autoplay toggle, RTL swipe mirroring), `Slider` & `RangeSlider` (single-thumb & dual-thumb range `[min, max]`, step control, tooltip modes, live value readout, RTL drag mirroring).
   - **And** all routes must execute with zero Angular runtime errors (`NG0951`, `NG0100`, `ExpressionChangedAfterItHasBeenChecked`) and zero uncaught console errors.
   *(References: `Spike: retro-1`, `docs/guidelines/overlay-portal-architecture.md`, `P1-AD-1`, `P1-AD-5`, `P1-AD-6`, `AD-6`, `NFR-I18N-001`)*

6. **[AC-6] Unit Tests, Central Test Registry & Verification (`AD-11`, `AD-12`, `docs/definition-of-done.md`):**
   - **Given** the completed `apps/admin-showcase` application,
   - **When** verified in CI/local test runs,
   - **Then** unit/integration specs (`apps/admin-showcase/src/**/*.spec.ts`) must verify:
     - Showcase shell theme switching (`theme-light` / `theme-dark` on `documentElement` and `body`), RTL switching (`dir="ltr"` / `dir="rtl"`), and SSR-safe browser guards.
     - Router navigation and smoke rendering of every showcase route (`/overview`, `/auth/login`, `/auth/register`, `/navigation`, `/overlays`, `/feedback`, `/status`, `/interactions`).
     - Interactive Login & Registration flows (including Shadow DOM piercing `el.shadowRoot ?? el`) and Epic 2 interactive triggers (overlay visibility toggle, toast dispatch, tabs/stepper/slider/accordion interactions).
   - **And** `tools/test-registry/validate-registry.ts` (`VALID_PACKAGES`) and `tools/test-registry/test-registry.yaml` MUST be updated to include `'admin-showcase'` spec entries, and `npm run validate:registry` must pass cleanly.
   - **And** `npx nx lint admin-showcase`, `npx nx test admin-showcase`, `npx nx build admin-showcase`, and existing `@origo/angular-renderer` tests must pass with zero regressions.
   *(References: `AD-11`, `AD-12`, `docs/definition-of-done.md`, `docs/guidelines/testing-primitives.md`)*

---

## Tasks / Subtasks

- [x] **Task 1: Bootstrap Nx Angular 22 Showcase App (`apps/admin-showcase`) (AC: 1)**
  - [x] 1.1 Create `apps/admin-showcase/project.json` (`projectType: "application"`, `"tags": ["scope:admin-showcase", "type:app"]`, `@angular/build:application`, `@angular/build:dev-server`, `@nx/eslint:lint`, `vitest run` test target, `@nx/web:file-server` `serve-static` target).
  - [x] 1.2 Create `apps/admin-showcase/tsconfig.json`, `tsconfig.app.json`, `tsconfig.spec.json`, `eslint.config.cjs`, `vite.config.ts`, `vitest.config.mjs`, and `src/test-setup.ts` mirroring `packages/playground` conventions.
  - [x] 1.3 Create `apps/admin-showcase/src/index.html`, `src/main.ts`, `src/app/app.config.ts` (`provideZonelessChangeDetection()`, `provideBrowserGlobalErrorListeners()`, `provideRouter(routes)`, `provideOrigo9Primitives()`, `provideHttpClient()`), and `src/app/app.routes.ts`.
  - [x] 1.4 Add `"showcase": "nx serve admin-showcase"` script to root `package.json`.
  - [x] 1.5 Export missing `SwitchComponent` and `ChipComponent` from `packages/angular-renderer/src/index.ts` (currently registered in `primitives.provider.ts` but omitted from barrel exports) so standalone imports from `@origostudio/angular-renderer` compile cleanly.

- [x] **Task 2: Establish Semantic Token Theme Layer & Light/Dark/RTL Service (AC: 2)**
  - [x] 2.1 Create `apps/admin-showcase/src/styles/_tokens.scss` defining complete Light (`:root, .theme-light`) and Dark (`.theme-dark`) `--origo-*` semantic CSS custom properties covering all variables consumed by Epic 1 & Epic 2 primitives, plus `--color-*` / `--spacing-*` bridge variables for `SidebarComponent`.
  - [x] 2.2 Create `apps/admin-showcase/src/styles.scss` importing `@origo/design-tokens` base CSS/tokens, `_tokens.scss`, and `packages/angular-renderer/src/styles/overlay.scss`, configuring logical reset/base layout styles.
  - [x] 2.3 Create `apps/admin-showcase/src/app/services/showcase-theme.service.ts` managing `theme = signal<'light' | 'dark'>('light')` and `direction = signal<'ltr' | 'rtl'>('ltr')`, updating `documentElement` & `body` classes (`theme-light` / `theme-dark`) and `dir` attribute (`ltr` / `rtl`) guarded by `isPlatformBrowser(PLATFORM_ID)` + injected `DOCUMENT` (clean teardown via `DestroyRef`).

- [x] **Task 3: Build Admin Shell Layout & Persistent Chrome (AC: 2, 3)**
  - [x] 3.1 Create `apps/admin-showcase/src/app/app.component.ts/.html/.scss` hosting:
    - Persistent top `<header>` with brand title, **Light/Dark** toggle, **LTR/RTL** toggle, notification trigger (`BadgeComponent` + `OrigoToastService`), and `TooltipComponent`-wrapped toolbar actions.
    - Persistent `<nav>` wrapping `SidebarComponent` (`origo-sidebar`) synced bidirectionally with Angular `Router` (`NavigationEnd` + `WebExperienceAdapterService` state).
    - `<main>` area with `BreadcrumbsComponent`, toggleable system `BannerComponent`, `<router-outlet>`, global `<origo-toast>` host, and `FloatingActionButtonComponent`.
  - [x] 3.2 Create `/overview` landing page (`apps/admin-showcase/src/app/pages/overview/overview-page.component.ts`) summarizing Epic 1 & Epic 2 primitive coverage with quick-navigation `Card`s.

- [x] **Task 4: Implement Epic 1 Auth Flows — Login & Registration Pages (AC: 4)**
  - [x] 4.1 Create `/auth/login` (`apps/admin-showcase/src/app/pages/auth/login-page.component.ts`) exercising `Container`, `Card`, `Stack`, `Grid`, `Divider`, `FormField`, `Label`, `TextInput` (email + password), `Select`, `Checkbox`, `Switch`, `Button` (loading idempotency), `ButtonGroup`, `IconButton`, and `Alert`, wired to `OrigoToastService` and live state readout.
  - [x] 4.2 Create `/auth/register` (`apps/admin-showcase/src/app/pages/auth/register-page.component.ts`) exercising `TextInput`, `InputNumber`, `Textarea`, `RadioGroup`, `Select`, `MultiSelect`, `Autocomplete`, `Combobox`, `DatePicker`, `TimePicker`, `DateRangePicker`, `FileInput`, `Dropzone`, `RichTextEditor`, `Chip`, `Checkbox`, `VBox`, `HBox`, `Container`, `Card`, `Grid`, `Stack`, `FormField`, `Label`, `Divider`, `Button`, and `Alert`.

- [x] **Task 5: Implement Epic 2 Interactive Showcase Pages (AC: 5)**
  - [x] 5.1 Create `/navigation` (`apps/admin-showcase/src/app/pages/navigation/navigation-page.component.ts`): `Breadcrumbs`, `Tabs` (horizontal/vertical/closable/lazy), `Stepper` (linear & non-linear), and `Pagination` (`Paginator` paging a sample table/list).
  - [x] 5.2 Create `/overlays` (`apps/admin-showcase/src/app/pages/overlays/overlays-page.component.ts`): `Dialog` (draggable, resizable, maximizable), `Modal`, `Drawer` (start/end/top/bottom), `Popover` (with `[slot=trigger]` trigger element), and `Tooltip` (`top`/`bottom`/`left`/`right`), including an `overflow: hidden` container clip-escape demo.
  - [x] 5.3 Create `/feedback` (`apps/admin-showcase/src/app/pages/feedback/feedback-page.component.ts`): `Alert` (severities, variants, actions, closable), `Toast` (`OrigoToastService` corner/severity triggers), `Snackbar` (action + duration), and `Banner` (inline/sticky).
  - [x] 5.4 Create `/status` (`apps/admin-showcase/src/app/pages/status/status-page.component.ts`): `Spinner`, `ProgressBar` (determinate & indeterminate), `Skeleton` (loading toggle to real content), `Badge` (counts, max, dot, interactive), `Tag` (filled, outlined, rounded, removable + reset), and `BlockUI` (scoped container + auto-releasing 2.5s fullscreen safety demo).
  - [x] 5.5 Create `/interactions` (`apps/admin-showcase/src/app/pages/interactions/interactions-page.component.ts`): `Accordion` (single & multiple, disabled, badges), `Carousel` (multi-visible, circular, autoplay toggle, RTL swipe), `Slider` & `RangeSlider` (single & dual-thumb, step, tooltips, RTL drag).

- [x] **Task 6: Unit Tests, Central Test Registry & Full Verification (AC: 6)**
  - [x] 6.1 Author unit/integration tests in `apps/admin-showcase/src/app/`:
    - `services/showcase-theme.service.spec.ts` (Light/Dark class sync on `documentElement` & `body`, `dir="ltr" | "rtl"`, SSR safety).
    - `app.component.spec.ts` (shell landmarks, theme/RTL toggles, sidebar navigation, global toast host).
    - `pages/auth/auth-pages.spec.ts` (Login & Registration form rendering, Shadow DOM input/submit verification, validation feedback).
    - `pages/epic2-showcase.spec.ts` (smoke & interactive state checks across `/navigation`, `/overlays`, `/feedback`, `/status`, `/interactions` routes).
  - [x] 6.2 Update `tools/test-registry/validate-registry.ts` (`VALID_PACKAGES` to include `'admin-showcase'`) and register all new showcase specs in `tools/test-registry/test-registry.yaml`.
  - [x] 6.3 Run `npm run validate:registry`, `npx nx lint admin-showcase`, `npx nx test admin-showcase`, `npx nx build admin-showcase`, and `npx nx test angular-renderer` — confirm all pass with zero regressions.
  - [x] 6.4 Update `_bmad-output/implementation-artifacts/sprint-status.yaml` (`retro-2-living-admin-template-showcase` -> `review` and action item status as appropriate upon completion).

### Review Findings

- [x] [Review][Patch] Accept `@origo/angular-renderer` primitive/adapter fixes into `retro-2` scope: update Dev Note 1.2 & Story `File List` to match committed diff [_bmad-output/implementation-artifacts/stories/retro-2-living-admin-template-showcase.md:149]
- [x] [Review][Patch] Split `overlay.scss` Light-DOM portal rules into portal-only partials instead of `@use`ing full ShadowDOM `.component.scss` files [packages/angular-renderer/src/styles/overlay.scss:6]
- [x] [Review][Patch] Double-mirrored RTL positioning on `FloatingActionButtonComponent` [apps/admin-showcase/src/app/app.component.ts:224]
- [x] [Review][Patch] `RegistrationPageComponent.resetForm()` leaves 12+ form fields and file controls unreset [apps/admin-showcase/src/app/pages/auth/register-page.component.ts:864]
- [x] [Review][Patch] `RichTextEditorComponent` partial unwrap corrupts sibling text, `writeValue` leaves stale `savedRange`/`pendingHtml`, and `execCommand` lacks `isPlatformBrowser` guard [packages/angular-renderer/src/components/primitives/rich-text-editor/rich-text-editor.component.ts:121]
- [x] [Review][Patch] Central Test Registry missing `affected_stories` updates for 5 modified `@origo/angular-renderer` specs (`file-input`, `dropzone`, `rich-text-editor`, `slider`, `toast`) [tools/test-registry/test-registry.yaml:981]
- [x] [Review][Patch] Persistent `<header>` omits the active route indicator (`activeRouteMeta().label`) required by AC-3 [apps/admin-showcase/src/app/app.component.html:2]
- [x] [Review][Patch] `styles.scss` does not import `@origo/design-tokens` base CSS/tokens as required by AC-2 / Task 2.2 [apps/admin-showcase/src/styles.scss:1]
- [x] [Review][Patch] Hardcoded `1px` border-width literal violates AD-6 zero-literal rule [apps/admin-showcase/src/app/app.component.scss:84]
- [x] [Review][Patch] `DrawerComponent` uses `100vw` on top/bottom drawers causing horizontal scrollbar overflow [packages/angular-renderer/src/components/primitives/drawer/drawer.component.ts:163]
- [x] [Review][Patch] `FileInputComponent` & `DropzoneComponent` allow remove-button mutation when disabled, and `isImageFile` crashes on undefined `file.type` [packages/angular-renderer/src/components/primitives/file-input/file-preview-utils.ts:12]
- [x] [Review][Patch] `MultiSelectComponent` keydown bubbles from nested chip-remove/clear buttons [packages/angular-renderer/src/components/primitives/multi-select/multi-select.component.ts:308]
- [x] [Review][Patch] `SliderComponent` drag listeners lack disabled/readonly mid-drag guard [packages/angular-renderer/src/components/primitives/slider/slider.component.ts:329]
- [x] [Review][Patch] `NavigationPageComponent` tab-close can select disabled tab, and backward stepper marks abandoned step completed [apps/admin-showcase/src/app/pages/navigation/navigation-page.component.ts:394]
- [x] [Review][Patch] `LoginPageComponent` timer uses unvalidated mutated `email()` after 600ms delay [apps/admin-showcase/src/app/pages/auth/login-page.component.ts:515]
- [x] [Review][Patch] `AppComponent` nested `<nav>` landmark, unvalidated `effect()` router navigation, and `#` hash fragment stripping [apps/admin-showcase/src/app/app.component.html:31]
- [x] [Review][Patch] Secondary `<origo-button>` controls inside `<form>` lack explicit `type: 'button'` [apps/admin-showcase/src/app/pages/auth/login-page.component.ts:426]
- [x] [Review][Defer] `IconButtonComponent` & `FloatingActionButtonComponent` lack `(action)` output so hosts bind native `(click)` [packages/angular-renderer/src/components/primitives/icon-button/icon-button.component.ts:41] — deferred, pre-existing
- [x] [Review][Defer] `DropzoneComponent` wrapper `<div (click)>` keyboard accessibility gap and hardcoded English copy [packages/angular-renderer/src/components/primitives/dropzone/dropzone.component.html:2] — deferred, pre-existing
- [x] [Review][Defer] `_tokens.scss` token alias duplication and shallow showcase test assertions [apps/admin-showcase/src/styles/_tokens.scss:1] — deferred, pre-existing

---

## Dev Notes

### 1. Critical Architectural & Implementation Guardrails (Prevent Common LLM Mistakes)

1. **DO NOT Touch `packages/playground`:**
   `packages/playground` (`@origostudio/playground`) is the BADL Monaco editor + iframe preview tool built in Epic 7. Create the Living Admin Template Showcase as a **new Nx application** at `apps/admin-showcase/` matching `nx.json`'s `"workspaceLayout": { "appsDir": "apps", "libsDir": "packages" }`.
2. **`@origo/angular-renderer` Primitive & Adapter Scope (Updated via Review Decision 1):**
   - `DialogComponent`'s deferred `blockScroll` debt remains tracked in a **separate** Epic 2 action item (`Wire blockScroll support in OrigoOverlayService and DialogComponent`).
   - Barrel export gaps in `packages/angular-renderer/src/index.ts` (`SwitchComponent`, `ChipComponent`, `ContainerComponentInterface`) and visual/interaction bugs surfaced while building `apps/admin-showcase` (across `overlay.scss` portal partials, `dom-utils.ts`, `rich-text-editor`, `file-input`, `dropzone`, `drawer`, `slider`, `multi-select`, `toast`, and related primitive styles) were accepted into `retro-2` scope during code review.
3. **Why Custom `_tokens.scss` + `overlay.scss` Import Is Mandatory:**
   - Currently `packages/design-tokens/tokens.css` only compiles 5 semantic tokens (`--origo-color-surface-primary`, `--origo-color-surface-background`, `--origo-color-text-primary`, `--origo-color-text-inverse`, `--origo-spacing-container-padding`).
   - Meanwhile, Epic 1 & Epic 2 primitives consume ~80+ `--origo-*` tokens (e.g., `--origo-color-surface-default`, `--origo-color-surface-secondary`, `--origo-color-surface-subtle`, `--origo-color-surface-overlay`, `--origo-color-surface-inverse`, `--origo-color-surface-success/warning/danger`, `--origo-color-text-secondary/muted/disabled/info/success/warning/danger`, `--origo-color-border-default/subtle/hover/active/focus/strong/info/success/warning/danger`, `--origo-color-primary`, `--origo-color-primary-hover/active/light/dark/main`, `--origo-space-xxs/2xs/xs/sm/md/lg`, `--origo-spacing-xs/sm/md/lg/xl/element-gap/container-padding-block`, `--origo-radius-xs/sm/md/lg/xl/round/full/chip/switch-track`, `--origo-shadow-sm/md/lg/xl`, `--origo-font-size-xs/sm/md/lg`, `--origo-font-weight-normal/medium/semibold`, `--origo-line-height-tight/normal`, `--origo-duration-fast`, `--origo-motion-duration-short/fast/normal`, `--origo-motion-easing-standard`, `--origo-border-width-default/md/thick/focus/accent`, `--origo-z-backdrop/overlay/overlay-pane/sticky`, `--origo-opacity-disabled`).
   - Additionally, `SidebarComponent` (`packages/angular-renderer/src/components/primitives/sidebar/sidebar.component.scss`) consumes `--color-surface`, `--color-border`, `--color-text`, `--color-surface-hover`, `--color-primary-light`, `--color-primary`, `--spacing-sm`, `--spacing-md`.
   - Therefore, `apps/admin-showcase/src/styles/_tokens.scss` MUST define both Light (`:root, .theme-light`) and Dark (`.theme-dark`) palettes for all of these variables so Light/Dark switching visibly themes every primitive and CDK overlay!
4. **How `OrigoOverlayService` Resolves Theme & RTL Across Shadow DOM Boundaries:**
   - Verified in `packages/angular-renderer/src/lib/overlay/overlay.service.ts`:
     - `resolvePanelClasses()` checks `document.body.classList` and `document.documentElement.classList` for `'theme-dark'`, `'theme-light'`, or `'high-contrast'`.
     - `resolveDirection()` checks `document.documentElement.getAttribute('dir')` (falling back to `.closest('[dir]')`).
   - **Rule:** `ShowcaseThemeService` MUST apply `'theme-light'` / `'theme-dark'` to **both** `document.documentElement` and `document.body`, and `dir="ltr" | "rtl"` to `document.documentElement` (and `document.body`), guarded with `isPlatformBrowser(this.platformId)`.
   - Also import `packages/angular-renderer/src/styles/overlay.scss` in `apps/admin-showcase/src/styles.scss` (or `project.json` `styles`) so `.cdk-overlay-container`, `.cdk-overlay-backdrop`, and `.origo-overlay-pane` styles are loaded globally.
5. **Component-Specific Usage Gotchas Verified in Source:**
   - **`PopoverComponent`:** Trigger element MUST carry `slot="trigger"` or `trigger` attribute (`<button slot="trigger" type="button">...</button>`), while panel body goes in default `<ng-content>` (`popover.component.html:8,38`).
   - **`BlockUIComponent`:** When demonstrating `fullScreen: true`, ALWAYS attach a safety timer (`2500ms`) or `Escape`/click release in the showcase page so the user cannot accidentally lock themselves out of the app.
   - **`OrigoToastService`:** Place a single `<origo-toast [contract]="toastHostContract" />` in the shell (`AppComponent`), and inject `OrigoToastService` (`show`, `info`, `success`, `warn`, `error`, `clear`) in showcase pages.
   - **Angular `model()` vs `output()` bindings on primitives:**
     - Epic 1 controls using `model()`: `TextInput` (`value`), `Textarea` (`value`), `InputNumber` (`value`), `Checkbox` (`checked`), `RadioGroup` (`value`), `Switch` (`checked`), `Chip` (`selected`), `Select` (`value`), `MultiSelect` (`value`), `Autocomplete` (`value`), `Combobox` (`value`), `DatePicker` (`value`), `TimePicker` (`value`), `DateRangePicker` (`value`). Note `MultiSelect` and `Chip` `contractSchema`—verify `multi-select.component.ts` props when binding `value`!
     - `FileInput`, `Dropzone`, `RichTextEditor` implement `ControlValueAccessor` + `output()` events (`fileSelect`, `fileRemove`, `fileError`, etc.).
     - Epic 2 controls use `contract` input + `output()` events (`visibleChange`, `valueChange`, `pageChange`, `stepChange`, `tabChange`, `open`, `close`, etc.) — keep immutable `contract()` objects when updating parent signals (e.g. `this.dialogContract.update(c => ({ ...c, props: { ...c.props, visible: next } }))`) so `computed()` signals inside primitives re-evaluate cleanly under `OnPush` + Zoneless!

---

### 2. Verified Primitive Coverage Matrix (Epics 1 & 2)

| Story | Primitive | Selector | Showcase Route |
|---|---|---|---|
| **1.1** | `ButtonComponent` | `origo-button` | `/auth/login`, `/auth/register` |
| **1.1** | `IconButtonComponent` | `origo-icon-button` | `/auth/login`, Shell |
| **1.1** | `ButtonGroupComponent` | `origo-button-group` | `/auth/login`, Shell |
| **1.1** | `FloatingActionButtonComponent` | `origo-fab` | Shell |
| **1.2** | `TextInputComponent` | `origo-text-input` | `/auth/login`, `/auth/register` |
| **1.2** | `TextareaComponent` | `origo-textarea` | `/auth/register` |
| **1.2** | `InputNumberComponent` | `origo-input-number` | `/auth/register` |
| **1.2** | `CheckboxComponent` | `origo-checkbox` | `/auth/login`, `/auth/register` |
| **1.2** | `RadioGroupComponent` | `origo-radio-group` | `/auth/register` |
| **1.2** | `SwitchComponent` | `origo-switch` | `/auth/login`, Shell |
| **1.3** | `SelectComponent` | `origo-select` | `/auth/login`, `/auth/register` |
| **1.3** | `MultiSelectComponent` | `origo-multi-select` | `/auth/register` |
| **1.3** | `AutocompleteComponent` | `origo-autocomplete` | `/auth/register` |
| **1.3** | `ComboboxComponent` | `origo-combobox` | `/auth/register` |
| **1.4** | `DatePickerComponent` | `origo-date-picker` | `/auth/register` |
| **1.4** | `TimePickerComponent` | `origo-time-picker` | `/auth/register` |
| **1.4** | `DateRangePickerComponent` | `origo-date-range-picker` | `/auth/register` |
| **1.5** | `ContainerComponent` | `origo-container` | `/auth/login`, `/auth/register`, `/overview` |
| **1.5** | `GridComponent` | `origo-grid` | `/auth/login`, `/auth/register`, `/overview` |
| **1.5** | `StackComponent` | `origo-stack` | `/auth/login`, `/auth/register` |
| **1.5** | `DividerComponent` | `origo-divider` | `/auth/login`, `/auth/register` |
| **1.5** | `CardComponent` | `origo-card` | `/auth/login`, `/auth/register`, `/overview`, `/overlays` |
| **1.5+** | `FormFieldComponent`, `LabelComponent`, `VBoxComponent`, `HBoxComponent`, `ChipComponent` | `origo-form-field`, `origo-label`, `origo-vbox`, `origo-hbox`, `origo-chip` | `/auth/login`, `/auth/register` |
| **1.6** | `FileInputComponent` | `origo-file-input` | `/auth/register` |
| **1.6** | `DropzoneComponent` | `origo-dropzone` | `/auth/register` |
| **1.6** | `RichTextEditorComponent` | `origo-rich-text-editor` | `/auth/register` |
| **2.1** | `BreadcrumbsComponent` | `origo-breadcrumbs` | Shell, `/navigation` |
| **2.1** | `PaginationComponent` | `origo-pagination` | `/navigation` |
| **2.1** | `TabsComponent` | `origo-tabs` | `/navigation` |
| **2.1** | `StepperComponent` | `origo-stepper` | `/navigation` |
| **2.1+** | `SidebarComponent` | `origo-sidebar` | Shell |
| **2.2** | `DialogComponent` | `origo-dialog` | `/overlays` |
| **2.2** | `ModalComponent` | `origo-modal` | `/overlays` |
| **2.2** | `DrawerComponent` | `origo-drawer` | `/overlays` |
| **2.2** | `PopoverComponent` | `origo-popover` | `/overlays` |
| **2.2** | `TooltipComponent` | `origo-tooltip` | Shell, `/overlays` |
| **2.3** | `AlertComponent` | `origo-alert` | `/auth/login`, `/auth/register`, `/feedback` |
| **2.3** | `ToastComponent` + `OrigoToastService` | `origo-toast` | Shell, `/auth/login`, `/feedback` |
| **2.3** | `SnackbarComponent` | `origo-snackbar` | `/feedback` |
| **2.3** | `BannerComponent` | `origo-banner` | Shell, `/feedback` |
| **2.4** | `SpinnerComponent` | `origo-spinner` | `/status` |
| **2.4** | `ProgressBarComponent` | `origo-progress-bar` | `/status` |
| **2.4** | `SkeletonComponent` | `origo-skeleton` | `/status` |
| **2.4** | `BadgeComponent` | `origo-badge` | Shell, `/status` |
| **2.4** | `TagComponent` | `origo-tag` | `/status` |
| **2.4** | `BlockUIComponent` | `origo-block-ui` | `/status` |
| **2.5** | `AccordionComponent` | `origo-accordion` | `/interactions` |
| **2.5** | `CarouselComponent` | `origo-carousel` | `/interactions` |
| **2.5** | `SliderComponent` | `origo-slider` | `/interactions` |

---

### 3. Project Structure & Configuration Notes

- **App Topology (`apps/admin-showcase/`):**
  ```text
  apps/admin-showcase/
    project.json                  # tags: ["scope:admin-showcase", "type:app"]
    eslint.config.cjs             # @nx/eslint-plugin flat/angular + origo/admin selector rules
    tsconfig.json
    tsconfig.app.json
    tsconfig.spec.json
    vite.config.ts
    vitest.config.mjs
    src/
      index.html
      main.ts
      styles.scss                 # Imports design-tokens, _tokens.scss, and renderer overlay.scss
      styles/_tokens.scss         # Full Light (.theme-light) & Dark (.theme-dark) --origo-* token map
      test-setup.ts
      app/
        app.config.ts
        app.routes.ts
        app.component.ts/.html/.scss/.spec.ts
        services/
          showcase-theme.service.ts/.spec.ts
        pages/
          overview/overview-page.component.ts
          auth/
            login-page.component.ts
            register-page.component.ts
            auth-pages.spec.ts
          navigation/navigation-page.component.ts
          overlays/overlays-page.component.ts
          feedback/feedback-page.component.ts
          status/status-page.component.ts
          interactions/interactions-page.component.ts
          epic2-showcase.spec.ts
  ```
- **ESLint Boundary Compliance (`eslint.config.js`):**
  - `type:app` may depend on `type:ui` (`@origostudio/angular-renderer`), `type:util` (`@origostudio/core`, `@origostudio/design-tokens`), `type:tokens`.
  - Keep `angular-eslint` component selector prefix `'admin'` or `'origo'` configured in `apps/admin-showcase/eslint.config.cjs` so `nx lint admin-showcase` passes cleanly.
- **Test Registry (`tools/test-registry/`):**
  - `tools/test-registry/validate-registry.ts` validates `package` against a hardcoded `VALID_PACKAGES` `Set`. Add `'admin-showcase'` to `VALID_PACKAGES` alongside `'origo-e2e'`, and register the new showcase `.spec.ts` files in `tools/test-registry/test-registry.yaml` with `affected_stories: ['retro-2-living-admin-template-showcase']`.
- **Testing Standards (`docs/guidelines/testing-primitives.md`):**
  - Use `provideZonelessChangeDetection()` in `TestBed`.
  - Pierce Shadow DOM via `el.shadowRoot ?? el` when verifying encapsulated primitive DOM.
  - Include `beforeEach` spy initialization and `afterEach` cleanup (`vi.restoreAllMocks()` and `document.body.innerHTML = ''` / removing `theme-*` and `dir` attributes).

---

### References

- [Epic 2 Retrospective](file:///g:/OrigoStudio/Repositories/Origo-Design/origo-design/_bmad-output/implementation-artifacts/epic-2-retro-2026-12-02.md) — Action Item 1 & Pre-Epic 3 Critical Path.
- [Sprint Status](file:///g:/OrigoStudio/Repositories/Origo-Design/origo-design/_bmad-output/implementation-artifacts/sprint-status.yaml#L113-L116) — Open Epic 2 Action Item.
- [Overlay & Portal Architecture Guide](file:///g:/OrigoStudio/Repositories/Origo-Design/origo-design/docs/guidelines/overlay-portal-architecture.md) — `OrigoOverlayService` theme & RTL inheritance across CDK portals (`Spike: retro-1`).
- [Component Invariants & Shadow DOM Checklist](file:///g:/OrigoStudio/Repositories/Origo-Design/origo-design/docs/guidelines/component-invariants.md) — 6 Non-Negotiable Invariants (`P1-AD-1`, `P1-AD-4`, `P1-AD-5`, `P1-AD-6`, `AD-11`, `AD-12`).
- [Modular SCSS & Design Token Guide](file:///g:/OrigoStudio/Repositories/Origo-Design/origo-design/docs/guidelines/scss-and-tokens.md) — `AD-6` Zero-Literal & `NFR-I18N-001` CSS Logical Properties.
- [ADR 003: Accessibility & RTL Authoring Standard](file:///g:/OrigoStudio/Repositories/Origo-Design/origo-design/docs/src/content/docs/architecture-decisions/003-a11y-rtl-authoring-standard.md) — `P1-AD-6` and `NFR-I18N-001`.
- [Test Quality & Shadow DOM Interaction Guide](file:///g:/OrigoStudio/Repositories/Origo-Design/origo-design/docs/guidelines/testing-primitives.md) — Shadow DOM piercing, zoneless `TestBed`, and `test-registry.yaml` rules.
- [Definition of Done](file:///g:/OrigoStudio/Repositories/Origo-Design/origo-design/docs/definition-of-done.md) — ADR/Spike linking & Central Test Registry requirement.
- [Primitives Registry](file:///g:/OrigoStudio/Repositories/Origo-Design/origo-design/packages/angular-renderer/src/lib/primitives.provider.ts) & [Public Exports](file:///g:/OrigoStudio/Repositories/Origo-Design/origo-design/packages/angular-renderer/src/index.ts).
- [Playground Reference App](file:///g:/OrigoStudio/Repositories/Origo-Design/origo-design/packages/playground/project.json) — Nx Angular 22 + Vitest configuration reference.

---

## Dev Agent Record

### Agent Model Used

Gemini 4 Hydrogen (High)

### Debug Log References

- Analyzed `_bmad-output/implementation-artifacts/epic-2-retro-2026-12-02.md` and `sprint-status.yaml` Action Item 1.
- Verified all 49+ Epic 1 & Epic 2 primitives in `packages/angular-renderer/src/lib/primitives.provider.ts` and `packages/angular-renderer/src/index.ts`.
- Inspected `packages/design-tokens/src/tokens/` and `packages/angular-renderer/src/styles/overlay.scss` to surface missing semantic `--origo-*` Light/Dark token coverage and `OrigoOverlayService` `theme-light`/`theme-dark`/`dir` inheritance requirements.
- Inspected `tools/test-registry/validate-registry.ts` and identified `VALID_PACKAGES` whitelist requirement for new Nx apps.

### Completion Notes List

- Ultimate context engine analysis completed - comprehensive developer guide created.
- Bootstrapped standalone zoneless Angular 22 Nx application at `apps/admin-showcase/` (`showcase` script added to root `package.json`), leaving `packages/playground` untouched.
- Fixed barrel export gaps in `packages/angular-renderer/src/index.ts`: exported `SwitchComponent` and `ChipComponent` and aliased `ContainerComponent` interface to `ContainerComponentInterface` so runtime `ContainerComponent` exports cleanly under Vite/Vitest and esbuild.
- Authored complete Light/Dark `--origo-*` semantic token layer (`apps/admin-showcase/src/styles/_tokens.scss`), imported `overlay.scss`, and built `ShowcaseThemeService` with SSR guards syncing `.theme-light`/`.theme-dark` and `dir="ltr"|"rtl"` on `documentElement` and `body`.
- Built routed Admin Shell (`AppComponent`) and 8 routes (`/overview`, `/auth/login`, `/auth/register`, `/navigation`, `/overlays`, `/feedback`, `/status`, `/interactions`) exercising Epic 1 auth flows and all 22 Epic 2 primitives.
- Authored 4 Vitest unit/integration suites (15 tests passing), registered `'admin-showcase'` in `tools/test-registry/validate-registry.ts` and `tools/test-registry/test-registry.yaml`, and verified:
  - `npm.cmd run validate:registry`: 122 test cases verified (`admin-showcase: 4`).
  - `nx lint admin-showcase`: 0 errors, 0 warnings.
  - `nx test admin-showcase`: 4 files, 15/15 tests passed.
  - `nx build admin-showcase`: production bundle succeeded (`dist/apps/admin-showcase`).
  - `nx test angular-renderer --skip-nx-cache`: 61 suites, 418/418 tests passed (zero regressions).

### File List

- `.gitignore`
- `package.json`
- `packages/angular-renderer/src/index.ts`
- `packages/angular-renderer/src/styles/overlay.scss`
- `packages/angular-renderer/src/adapters/web/dom-utils.ts`
- `packages/angular-renderer/src/components/primitives/{accordion,autocomplete,button,card,carousel,combobox,date-picker,date-range-picker,dialog,drawer,dropzone,file-input,floating-action-button,form-field,hbox,icon-button,multi-select,popover,rich-text-editor,select,sidebar,slider,snackbar,switch,text-input,time-picker,toast}/*` (primitive fixes, portal-only SCSS partials, and updated specs accepted in `retro-2`)
- `tools/test-registry/validate-registry.ts`
- `tools/test-registry/test-registry.yaml`
- `_bmad-output/implementation-artifacts/sprint-status.yaml`
- `_bmad-output/implementation-artifacts/stories/retro-2-living-admin-template-showcase.md`
- `apps/admin-showcase/eslint.config.cjs`
- `apps/admin-showcase/netlify.toml`
- `apps/admin-showcase/project.json`
- `apps/admin-showcase/public/.gitkeep`
- `apps/admin-showcase/public/_redirects`
- `apps/admin-showcase/tsconfig.json`
- `apps/admin-showcase/tsconfig.app.json`
- `apps/admin-showcase/tsconfig.spec.json`
- `apps/admin-showcase/eslint.config.cjs`
- `apps/admin-showcase/vite.config.ts`
- `apps/admin-showcase/vitest.config.mjs`
- `apps/admin-showcase/public/.gitkeep`
- `apps/admin-showcase/src/index.html`
- `apps/admin-showcase/src/main.ts`
- `apps/admin-showcase/src/styles.scss`
- `apps/admin-showcase/src/styles/_tokens.scss`
- `apps/admin-showcase/src/test-setup.ts`
- `apps/admin-showcase/src/app/app.config.ts`
- `apps/admin-showcase/src/app/app.routes.ts`
- `apps/admin-showcase/src/app/app.component.ts`
- `apps/admin-showcase/src/app/app.component.html`
- `apps/admin-showcase/src/app/app.component.scss`
- `apps/admin-showcase/src/app/app.component.spec.ts`
- `apps/admin-showcase/src/app/services/showcase-theme.service.ts`
- `apps/admin-showcase/src/app/services/showcase-theme.service.spec.ts`
- `apps/admin-showcase/src/app/testing/shadow-dom-query.ts`
- `apps/admin-showcase/src/app/pages/overview/overview-page.component.ts`
- `apps/admin-showcase/src/app/pages/auth/login-page.component.ts`
- `apps/admin-showcase/src/app/pages/auth/register-page.component.ts`
- `apps/admin-showcase/src/app/pages/auth/auth-pages.spec.ts`
- `apps/admin-showcase/src/app/pages/navigation/navigation-page.component.ts`
- `apps/admin-showcase/src/app/pages/overlays/overlays-page.component.ts`
- `apps/admin-showcase/src/app/pages/feedback/feedback-page.component.ts`
- `apps/admin-showcase/src/app/pages/status/status-page.component.ts`
- `apps/admin-showcase/src/app/pages/interactions/interactions-page.component.ts`
- `apps/admin-showcase/src/app/pages/epic2-showcase.spec.ts`

### Change Log

- 2026-12-03: Implemented Story `retro-2` (`apps/admin-showcase`) covering Epic 1 Login/Registration forms and all 22 Epic 2 primitives with Light/Dark and LTR/RTL switching, semantic tokens, Vitest specs, and central test registry updates. Ready for code review.
