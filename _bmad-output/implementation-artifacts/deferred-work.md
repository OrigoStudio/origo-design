## ~~Deferred from: code review (2026-07-30) 1-1-nx-workspace-bootstrap.md~~

- ~~Specify correct app name in generic 'start' script [package.json]~~ — **resolved 2026-07-31**: Updated to `nx serve origo-design`.

## ~~Deferred from: code review (2026-07-30) 1-2-ci-pipeline-git-hooks-nfr-git-001.md~~

- ~~Path Resolution in GUI Clients [.husky/pre-commit:1]~~ — **resolved 2026-07-31**: Added `#!/usr/bin/env sh` + Husky init line so the hook sources the correct PATH in GUI Git clients.
- ~~Legacy Peer Deps in CI vs No-Audit [.github/workflows/ci.yml:30]~~ — **resolved 2026-07-31**: Replaced `--legacy-peer-deps` with `--no-audit`; `npm ci` reads the lockfile verbatim and never needs legacy peer dep resolution.

## Deferred from: code review of 2-2-token-compilation-pipeline.md (2026-08-06)

- Unconstrained Token Group Metadata [packages/design-tokens/src/schemas/base-tokens.schema.json:1] — `base-tokens.schema.json` permits any arbitrary string for `$type` inside a `tokenGroup`, creating schema loopholes.

## Deferred from: code review of 2-3-zero-code-theme-overrides.md (2026-08-08)

- Missing `theme.json` fetch mechanism — spec says "Create a mechanism to fetch, parse, and apply a `theme.json` file at runtime." Only parse+inject are implemented; no network/file fetch wrapper exists. Can be addressed in story 2.4 or as a follow-on fetch utility in `@origo/design-tokens/runtime`.

## Deferred from: code review of 2-4-token-resolution-consumption-contract.md (2026-08-08)

- Static Inflexible Theme Provider API [packages/angular-renderer/src/lib/theme.provider.ts:25] — `provideOrigoTheme` only accepts a static `themeUrl` string argument. Deferred as a dynamic string injection via DI tokens or factory is an enhancement over current requirements.

## Deferred from: code review of 2-5-1-versioning-management-strategy.md (2026-08-08)

- GitHub release creation lacks authentication config [nx.json:85] — deferred, pre-existing
- Unenforced CRLF/LF line-ending inconsistencies [epics.md] — deferred, pre-existing
- Package Name Mismatch for angular-renderer [packages/angular-renderer/package.json] — deferred, pre-existing

## Deferred from: code review of 2-5-2-design-tokens-use-case-documentation.md (2026-08-09)

- Concurrent `loadAndInjectTheme` calls produce undefined behavior (API tech debt) — deferred, pre-existing

## Deferred from: code review of 3-2-domain-entity-schema-parser.md (2026-08-10)

- Circular test uses custom circularRef instead of BADL schema reference [packages/core/src/validator/index.spec.ts] — deferred, pre-existing
- index.ts exports auto-generated files (committed to git) [packages/core/src/index.ts] — deferred, pre-existing
- generate-types.ts uses __dirname which fails under ESM [packages/core/scripts/generate-types.ts] — deferred, pre-existing
- domain.schema.json has redundant "domain" property [packages/core/src/schemas/domain.schema.json] — deferred, pre-existing
- entity.schema.json fields array allows zero items [packages/core/src/schemas/entity.schema.json] — deferred, pre-existing
- Field id empty string validates [packages/core/src/schemas/entity.schema.json] — deferred, pre-existing

## Deferred from: code review of 3-3-canonical-ast-serialization.md (2026-08-10)

- undefined Values Silently Dropped [packages/core/src/validator/serializer.ts:7] — deferred, pre-existing

## Deferred from: code review (3-4-ast-validation-engine) (2026-08-10)
- Lack of domain ID uniqueness checks across Canonical AST domains [packages/core/src/validator/ast-validator.ts:7]
- Deeply nested chain stack overflow [packages/core/src/validator/ast-validator.ts:38]

## Deferred from: code review of 3-5-1-establish-semantic-versioning.md (2026-08-11)
- Release workflow pushes directly to main without branch protection awareness [.github/workflows/release.yml:1-38] — pre-existing repo setup dependency

## Deferred from: code review of 3-5-2-define-monorepo-wide-json-import-standard.md (2026-08-12)
- `astro.config.mjs` docs site title is still `'My Docs'` and GitHub URL is default. — pre-existing
- ADR recommendation for `fs.readFileSync` has no helper/utility. — out of scope for this spec
- `docs/astro.config.mjs` Guides sidebar uses hardcoded links instead of autogenerate. — out of scope
- `sprint-status.yaml` no `story_file` field. — framework issue

## Deferred from: code review of 3-5-3-defensive-ast-traversal.md (2026-08-12)
- Inefficient `JSON.stringify` in Array Sorting [packages/core/src/validator/serializer.ts:63]
- Vague Error Typing with Generic `string` Type [packages/core/src/types/validation.ts:5]
- No Structural Schema Validation [packages/core/src/validator/ast-validator.ts:40]

## Deferred from: code review (4-2-contracts-and-implementations.md)
- Incomplete schema constraints for contract field types
- Overly restrictive top-level schema requirement
- Unoptimized quadratic lookup in contract field validation
- Unchecked cross-domain contract references

## Deferred from: code review of 4-4-extensibility-and-plugin-schema.md (2026-08-13)
- Unchecked Mutability in AST Parameter: \ alidateAST\ mutates input properties directly (e.g., \perm.role.trim()\), violating functional purity.

## Deferred from: code review of 4-5-behavior-validation-suite.md (2026-08-14)
- Explicit edge cases found in ast-validator.ts (e.g. Domain id missing, null elements) — deferred, pre-existing known edge cases

## Deferred from: code review of 4-6-formal-extension-manifest-lifecycle-fr-ext-008-to-013.md (2026-08-14)

- Manifest range validation without runtime version verification — deferred, pre-existing
- No rollback or failure recovery in loadAll — deferred, pre-existing
- Missing teardown and deactivation lifecycle — deferred, pre-existing
- Unhandled lifecycle rejection state poisoning — deferred, pre-existing
- Capability management lacks namespace, unregistration, and inspection — deferred, pre-existing
- Missing introspection and query APIs — deferred, pre-existing

## Deferred from: code review of 4-7-extension-security-sandboxing-fr-ext-014.md (2026-08-14)
- No Permission Revocation Mechanisms
- Untyped Magic Strings for Permissions
- No Batch Permission Granting API
- No Capability-to-Permission Mapping or Integration

## Deferred from: code review of 5-1-ast-traversal-and-dynamic-instantiation (2026-08-14)
- Suboptimal Yielding Mechanism: Yielding via setTimeout(resolve, 0) relies on timer macrotasks.
- Hardcoded Traversal Chunk Size: CHUNK_SIZE = 50 is hardcoded.
- Incomplete Test Coverage for Failure Modes: renderer.component.spec.ts only covers happy-path scenarios.
- Loose and Disconnected AST Core Types: ASTNode interface operates disconnected from CanonicalAST.

## Deferred from: code review (5-2-experience-adapter-interface.md)
- Architectural Bleed in AST Module: InteractionContract is placed in packages/core/src/types/ast.ts, coupling interaction translation semantics directly into the core AST syntax definitions instead of isolating them.

## Deferred from: code review of 5-3-core-primitive-implementation.md (2026-08-18)
- Missing <ng-content> fallback in VBoxComponent: Container only uses programmatic #vc insertion, breaking standard declarative usage.
- Fragile and naive deepClone implementation: deepClone risks stack overflow on circular references and corrupts instances.
- Superficial Playwright component accessibility coverage: Tests only verify static states, omitting disabled/focus states.
- Incomplete Recursive Schema Resolution for Nested Node Properties: prepareNode passes undefined schema for children, skipping validation.
- Unverified acceptance criteria FR-Rend-002 against Epic 3 fixture: No test validates rendering against the complex target page fixture.
- Permissive and silent error swallowing during coercion: Missing schema keys ignored, invalid objects become empty, etc.
- NaN undefined deletion regression: NaN now skipped entirely instead of setting undefined explicitly.

## Deferred from: code review of 5.5-3-resolve-recursive-schema-resolution-tech-debt.md (2026-08-22)

- Pre-existing missing string check and non-null assertion edge cases in ExtensionManager [packages/core/src/extension-api/extension-manager.ts:130] — `grantPermission` and `checkPermission` do not validate non-empty permission string, and `registerExtension` updates granted permissions before manifest validation finishes.

## Deferred from: code review of 5.5-5-define-secure-by-default-boilerplate-templates (2026-08-23)

- New `security` key added to config file callers didn't expect [packages/cli/src/commands/init.ts:20-24] — pre-existing config parser issue, not caused by template itself.

## Deferred from: code review of story 6-1-cli-initialization-and-scaffolding (2026-08-25)

- Missing strict-mode filter for aria-/data- attributes in Web Adapter [packages/angular-renderer/src/adapters/web/adapter.ts] — strict callers get unexpected passthrough of aria-/data- attributes.
- Unchecked Infinity handling in Web Adapter numeric coercion [packages/angular-renderer/src/adapters/web/adapter.ts] — Infinity passes Number() without isFinite guard, causing potential render issues.
- Unhandled whitespace trimming in Web Adapter boolean coercion (' 0 ', ' false ') [packages/angular-renderer/src/adapters/web/adapter.ts] — string ' false ' with whitespace evaluates to true instead of false.
- Null value coerced to empty object in Web Adapter object branch [packages/angular-renderer/src/adapters/web/adapter.ts] — typeof null === 'object' coerces null to {} silently.
- Non-plain object types (Date/Map/Set) stripped during deepClone in Web Adapter [packages/angular-renderer/src/adapters/web/adapter.ts] — non-plain objects cloned as empty plain object {}.
- Null value rendered as string 'null' in TextInput component effect [packages/angular-renderer/src/components/primitives/text-input/text-input.component.ts] — null value rendered as literal string 'null'.
- Numeric input '0' converted to empty string in TextInput component [packages/angular-renderer/src/components/primitives/text-input/text-input.component.ts] — sanitized value '0' falsy check wipes valid user input '0'.
- Event target null-check missing in TextInput onInput handler [packages/angular-renderer/src/components/primitives/text-input/text-input.component.ts] — event.target null dereference risk.
- Button component missing ID guard before capability dispatch [packages/angular-renderer/src/components/primitives/button/button.component.ts] — dispatchCapability called with empty/undefined nodeId.
- Potential circular reference error in ExperienceAdapterService debug logging [packages/angular-renderer/src/adapters/web/experience-adapter.service.ts] — console.debug with circular payload throws in some environments.
- Duplicate emission risk on Button component action output [packages/angular-renderer/src/components/primitives/button/button.component.ts] — onClick emits action.emit() and dispatches to adapter concurrently.
- Negative CSS gap/padding handling missing in VBox component [packages/angular-renderer/src/components/primitives/vbox/vbox.component.ts] — negative gap or padding produces invalid layout.
- Race condition between TextInput local model and external contract updates [packages/angular-renderer/src/components/primitives/text-input/text-input.component.ts] — contract effect untracked write can overwrite in-progress user input.


## Deferred from: code review of 6-2-local-schema-validation.md (2026-08-25)

- Directory exists but contains zero .json files [packages/cli/src/lib/validation.ts:325] — (confusing UX but not a bug)

## Deferred from: code review of retro-6-e2e-npm-verification.md (2026-08-31)

- Artificial Multi-Tarball Installation Masks Real Dependency Resolution [tools/scripts/verify-npm-pack.sh]
- Incomplete CLI Command Surface Testing (e.g. `origo init`) [tools/scripts/verify-npm-pack.sh]
- Redundant and Uncached Builds in CI Pipelines [.github/workflows/ci.yml]

## Deferred from: code review of retro-6-central-test-registry.md (2026-09-02)
## ~~Deferred from: code review (2026-07-30) 1-1-nx-workspace-bootstrap.md~~

- ~~Specify correct app name in generic 'start' script [package.json]~~ — **resolved 2026-07-31**: Updated to `nx serve origo-design`.

## ~~Deferred from: code review (2026-07-30) 1-2-ci-pipeline-git-hooks-nfr-git-001.md~~

- ~~Path Resolution in GUI Clients [.husky/pre-commit:1]~~ — **resolved 2026-07-31**: Added `#!/usr/bin/env sh` + Husky init line so the hook sources the correct PATH in GUI Git clients.
- ~~Legacy Peer Deps in CI vs No-Audit [.github/workflows/ci.yml:30]~~ — **resolved 2026-07-31**: Replaced `--legacy-peer-deps` with `--no-audit`; `npm ci` reads the lockfile verbatim and never needs legacy peer dep resolution.

## Deferred from: code review of 2-2-token-compilation-pipeline.md (2026-08-06)

- Unconstrained Token Group Metadata [packages/design-tokens/src/schemas/base-tokens.schema.json:1] — `base-tokens.schema.json` permits any arbitrary string for `$type` inside a `tokenGroup`, creating schema loopholes.

## Deferred from: code review of 2-3-zero-code-theme-overrides.md (2026-08-08)

- Missing `theme.json` fetch mechanism — spec says "Create a mechanism to fetch, parse, and apply a `theme.json` file at runtime." Only parse+inject are implemented; no network/file fetch wrapper exists. Can be addressed in story 2.4 or as a follow-on fetch utility in `@origo/design-tokens/runtime`.

## Deferred from: code review of 2-4-token-resolution-consumption-contract.md (2026-08-08)

- Static Inflexible Theme Provider API [packages/angular-renderer/src/lib/theme.provider.ts:25] — `provideOrigoTheme` only accepts a static `themeUrl` string argument. Deferred as a dynamic string injection via DI tokens or factory is an enhancement over current requirements.

## Deferred from: code review of 2-5-1-versioning-management-strategy.md (2026-08-08)

- GitHub release creation lacks authentication config [nx.json:85] — deferred, pre-existing
- Unenforced CRLF/LF line-ending inconsistencies [epics.md] — deferred, pre-existing
- Package Name Mismatch for angular-renderer [packages/angular-renderer/package.json] — deferred, pre-existing

## Deferred from: code review of 2-5-2-design-tokens-use-case-documentation.md (2026-08-09)

- Concurrent `loadAndInjectTheme` calls produce undefined behavior (API tech debt) — deferred, pre-existing

## Deferred from: code review of 3-2-domain-entity-schema-parser.md (2026-08-10)

- Circular test uses custom circularRef instead of BADL schema reference [packages/core/src/validator/index.spec.ts] — deferred, pre-existing
- index.ts exports auto-generated files (committed to git) [packages/core/src/index.ts] — deferred, pre-existing
- generate-types.ts uses __dirname which fails under ESM [packages/core/scripts/generate-types.ts] — deferred, pre-existing
- domain.schema.json has redundant "domain" property [packages/core/src/schemas/domain.schema.json] — deferred, pre-existing
- entity.schema.json fields array allows zero items [packages/core/src/schemas/entity.schema.json] — deferred, pre-existing
- Field id empty string validates [packages/core/src/schemas/entity.schema.json] — deferred, pre-existing

## Deferred from: code review of 3-3-canonical-ast-serialization.md (2026-08-10)

- undefined Values Silently Dropped [packages/core/src/validator/serializer.ts:7] — deferred, pre-existing

## Deferred from: code review (3-4-ast-validation-engine) (2026-08-10)
- Lack of domain ID uniqueness checks across Canonical AST domains [packages/core/src/validator/ast-validator.ts:7]
- Deeply nested chain stack overflow [packages/core/src/validator/ast-validator.ts:38]

## Deferred from: code review of 3-5-1-establish-semantic-versioning.md (2026-08-11)
- Release workflow pushes directly to main without branch protection awareness [.github/workflows/release.yml:1-38] — pre-existing repo setup dependency

## Deferred from: code review of 3-5-2-define-monorepo-wide-json-import-standard.md (2026-08-12)
- `astro.config.mjs` docs site title is still `'My Docs'` and GitHub URL is default. — pre-existing
- ADR recommendation for `fs.readFileSync` has no helper/utility. — out of scope for this spec
- `docs/astro.config.mjs` Guides sidebar uses hardcoded links instead of autogenerate. — out of scope
- `sprint-status.yaml` no `story_file` field. — framework issue

## Deferred from: code review of 3-5-3-defensive-ast-traversal.md (2026-08-12)
- Inefficient `JSON.stringify` in Array Sorting [packages/core/src/validator/serializer.ts:63]
- Vague Error Typing with Generic `string` Type [packages/core/src/types/validation.ts:5]
- No Structural Schema Validation [packages/core/src/validator/ast-validator.ts:40]

## Deferred from: code review (4-2-contracts-and-implementations.md)
- Incomplete schema constraints for contract field types
- Overly restrictive top-level schema requirement
- Unoptimized quadratic lookup in contract field validation
- Unchecked cross-domain contract references

## Deferred from: code review of 4-4-extensibility-and-plugin-schema.md (2026-08-13)
- Unchecked Mutability in AST Parameter: \ alidateAST\ mutates input properties directly (e.g., \perm.role.trim()\), violating functional purity.

## Deferred from: code review of 4-5-behavior-validation-suite.md (2026-08-14)
- Explicit edge cases found in ast-validator.ts (e.g. Domain id missing, null elements) — deferred, pre-existing known edge cases

## Deferred from: code review of 4-6-formal-extension-manifest-lifecycle-fr-ext-008-to-013.md (2026-08-14)

- Manifest range validation without runtime version verification — deferred, pre-existing
- No rollback or failure recovery in loadAll — deferred, pre-existing
- Missing teardown and deactivation lifecycle — deferred, pre-existing
- Unhandled lifecycle rejection state poisoning — deferred, pre-existing
- Capability management lacks namespace, unregistration, and inspection — deferred, pre-existing
- Missing introspection and query APIs — deferred, pre-existing

## Deferred from: code review of 4-7-extension-security-sandboxing-fr-ext-014.md (2026-08-14)
- No Permission Revocation Mechanisms
- Untyped Magic Strings for Permissions
- No Batch Permission Granting API
- No Capability-to-Permission Mapping or Integration

## Deferred from: code review of 5-1-ast-traversal-and-dynamic-instantiation (2026-08-14)
- Suboptimal Yielding Mechanism: Yielding via setTimeout(resolve, 0) relies on timer macrotasks.
- Hardcoded Traversal Chunk Size: CHUNK_SIZE = 50 is hardcoded.
- Incomplete Test Coverage for Failure Modes: renderer.component.spec.ts only covers happy-path scenarios.
- Loose and Disconnected AST Core Types: ASTNode interface operates disconnected from CanonicalAST.

## Deferred from: code review (5-2-experience-adapter-interface.md)
- Architectural Bleed in AST Module: InteractionContract is placed in packages/core/src/types/ast.ts, coupling interaction translation semantics directly into the core AST syntax definitions instead of isolating them.

## Deferred from: code review of 5-3-core-primitive-implementation.md (2026-08-18)
- Missing <ng-content> fallback in VBoxComponent: Container only uses programmatic #vc insertion, breaking standard declarative usage.
- Fragile and naive deepClone implementation: deepClone risks stack overflow on circular references and corrupts instances.
- Superficial Playwright component accessibility coverage: Tests only verify static states, omitting disabled/focus states.
- Incomplete Recursive Schema Resolution for Nested Node Properties: prepareNode passes undefined schema for children, skipping validation.
- Unverified acceptance criteria FR-Rend-002 against Epic 3 fixture: No test validates rendering against the complex target page fixture.
- Permissive and silent error swallowing during coercion: Missing schema keys ignored, invalid objects become empty, etc.
- NaN undefined deletion regression: NaN now skipped entirely instead of setting undefined explicitly.

## Deferred from: code review of 5.5-3-resolve-recursive-schema-resolution-tech-debt.md (2026-08-22)

- Pre-existing missing string check and non-null assertion edge cases in ExtensionManager [packages/core/src/extension-api/extension-manager.ts:130] — `grantPermission` and `checkPermission` do not validate non-empty permission string, and `registerExtension` updates granted permissions before manifest validation finishes.

## Deferred from: code review of 5.5-5-define-secure-by-default-boilerplate-templates (2026-08-23)

- New `security` key added to config file callers didn't expect [packages/cli/src/commands/init.ts:20-24] — pre-existing config parser issue, not caused by template itself.

## Deferred from: code review of story 6-1-cli-initialization-and-scaffolding (2026-08-25)

- Missing strict-mode filter for aria-/data- attributes in Web Adapter [packages/angular-renderer/src/adapters/web/adapter.ts] — strict callers get unexpected passthrough of aria-/data- attributes.
- Unchecked Infinity handling in Web Adapter numeric coercion [packages/angular-renderer/src/adapters/web/adapter.ts] — Infinity passes Number() without isFinite guard, causing potential render issues.
- Unhandled whitespace trimming in Web Adapter boolean coercion (' 0 ', ' false ') [packages/angular-renderer/src/adapters/web/adapter.ts] — string ' false ' with whitespace evaluates to true instead of false.
- Null value coerced to empty object in Web Adapter object branch [packages/angular-renderer/src/adapters/web/adapter.ts] — typeof null === 'object' coerces null to {} silently.
- Non-plain object types (Date/Map/Set) stripped during deepClone in Web Adapter [packages/angular-renderer/src/adapters/web/adapter.ts] — non-plain objects cloned as empty plain object {}.
- Null value rendered as string 'null' in TextInput component effect [packages/angular-renderer/src/components/primitives/text-input/text-input.component.ts] — null value rendered as literal string 'null'.
- Numeric input '0' converted to empty string in TextInput component [packages/angular-renderer/src/components/primitives/text-input/text-input.component.ts] — sanitized value '0' falsy check wipes valid user input '0'.
- Event target null-check missing in TextInput onInput handler [packages/angular-renderer/src/components/primitives/text-input/text-input.component.ts] — event.target null dereference risk.
- Button component missing ID guard before capability dispatch [packages/angular-renderer/src/components/primitives/button/button.component.ts] — dispatchCapability called with empty/undefined nodeId.
- Potential circular reference error in ExperienceAdapterService debug logging [packages/angular-renderer/src/adapters/web/experience-adapter.service.ts] — console.debug with circular payload throws in some environments.
- Duplicate emission risk on Button component action output [packages/angular-renderer/src/components/primitives/button/button.component.ts] — onClick emits action.emit() and dispatches to adapter concurrently.
- Negative CSS gap/padding handling missing in VBox component [packages/angular-renderer/src/components/primitives/vbox/vbox.component.ts] — negative gap or padding produces invalid layout.
- Race condition between TextInput local model and external contract updates [packages/angular-renderer/src/components/primitives/text-input/text-input.component.ts] — contract effect untracked write can overwrite in-progress user input.


## Deferred from: code review of 6-2-local-schema-validation.md (2026-08-25)

- Directory exists but contains zero .json files [packages/cli/src/lib/validation.ts:325] — (confusing UX but not a bug)

## Deferred from: code review of retro-6-e2e-npm-verification.md (2026-08-31)

- Artificial Multi-Tarball Installation Masks Real Dependency Resolution [tools/scripts/verify-npm-pack.sh]
- Incomplete CLI Command Surface Testing (e.g. `origo init`) [tools/scripts/verify-npm-pack.sh]
- Redundant and Uncached Builds in CI Pipelines [.github/workflows/ci.yml]

## Deferred from: code review of retro-6-central-test-registry.md (2026-09-02)
- [x] [Review][Defer] `validate-registry.ts` `__dirname` resolution might break if compiled differently in the future [tools/test-registry/validate-registry.ts:6] — deferred, pre-existing
- [x] [Review][Defer] Hardcoded `generated` date in yaml is prone to drift [tools/test-registry/test-registry.yaml:17] — deferred, pre-existing (mandated by AC)
- [x] [Review][Defer] Story key regex loosely accepts double-dash keys [tools/test-registry/validate-registry.ts:8] — deferred, pre-existing
 
## Deferred from: code review of 7-1-web-based-editor-component.md (2026-09-03)

- ~~Builder alignment: Angular application builder (`@angular/build:application`) vs pure Vite [packages/playground/project.json:10] — deferred, pre-existing (proven to emit standalone worker ES modules satisfying CSP)~~ — **resolved 2026-09-11**: Verified in retro-7-resolve-debt.
- ~~Reactive dynamic signal updates for `theme`/`readOnly` after editor mount [packages/playground/src/editor/badl-editor.component.ts:25] — deferred, pre-existing (Story 7.2 live pipeline scope)~~ — **resolved 2026-09-11**: Implemented in retro-7-resolve-debt.
- Tighten production build size budgets [packages/playground/project.json:34] — deferred, pre-existing (Story 7.3 performance optimization)

## Deferred from: code review of 7-2-live-compilation-rendering-pipeline.md (2026-09-08)
- loadSample called before ngAfterViewInit [packages/playground/src/editor/badl-editor.component.ts] — acceptable but surprising


## Deferred from: code review of retro-7-state-persistence.md (2026-09-11)
- Deduplicate Monaco editor mocks between spec files [packages/playground/src/app/app.component.spec.ts]
- ~~Add comment explaining intentional non-reactivity of initialValue() signal read outside Angular zone [packages/playground/src/editor/badl-editor.component.ts]~~ — **resolved 2026-09-11**: Resolved via retro-7-resolve-debt.

## Deferred from: code review (retro-7-resolve-debt)
- [ ] ADR verification lacks reproducibility — The Epic 7 Retro entry in adr-epic7-web-worker-csp.md lacks a commit SHA and toolchain versions.

## Deferred from: code review of retro-7-dod-update.md (2026-09-14)

- DoD has no versioning, date, or change history [docs/definition-of-done.md]
- Checklist boxes are not enforced by CI [.github/pull_request_template.md]


## Deferred from: code review of 8-1-diagnostics-api-runtime-hooks (2026-09-15)
- [x] [Review][Defer] Spec path typo — `packages/origo-angular-renderer` vs `packages/angular-renderer`. [packages/angular-renderer/src/devtools/devtools-bridge.ts] — deferred, pre-existing
- Unmemoized State Getter Causes Performance Overhead in Dev Mode [packages/angular-renderer/src/devtools/devtools-bridge.ts] — deferred, pre-existing

## Deferred from: code review of 9-1-form-layout-primitives-batch-1.md (2026-09-20)

- Playwright accessibility tests mock raw HTML rather than rendering actual Angular components [packages/angular-renderer/src/components/primitives/primitives.a11y.pw.ts] — Playwright component harness not set up yet.
- `primitives.provider.ts` named `provideOrigo9Primitives` might conflict in future batches [packages/angular-renderer/src/lib/primitives.provider.ts] — acceptable for now.
- `FormFieldComponent.spec.ts` asserts on shadow DOM custom elements in JSDOM [packages/angular-renderer/src/components/primitives/form-field/form-field.component.spec.ts] — acceptable for now.

## Deferred from: code review (2026-09-21)
- Playwright accessibility tests use raw HTML fixtures that bypass Shadow DOM [packages/angular-renderer/src/components/primitives/primitives.a11y.pw.ts:161] — pre-existing acceptable pattern per spec notes.

## Deferred from: code review of 9-3-navigation-shell-primitives-batch-3 (2026-09-22)

- [x] [Review][Defer] `outerHTML` navigation ARIA structure duplicated across two elements [sidebar.component.ts:686] — Architectural issue with Angular Shadow DOM + ARIA; pre-existing from previous components.

## Deferred from: code review of 9-4-accessibility-localization-enforcement.md (2026-09-23)
- aria-describedby ID references element outside component's Shadow DOM — deferred, pre-existing

## Deferred from: code review (2026-09-24) (9-5-advanced-form-primitives-batch-4.md)

- DataGrid `sortDir` is private [DataGridComponent] — deferred, pre-existing
- DataGrid `aria-sort` values [DataGridComponent] — deferred, pre-existing
- DataGrid simultaneous `aria-sort` [DataGridComponent] — deferred, pre-existing
- DataGrid missing `data-testid ?? ''` [DataGridComponent] — deferred, pre-existing
- `onRowSelect` HTML sanitization [DataGridComponent] — deferred, pre-existing
- `ListComponent.onItemSelect` HTML sanitization [ListComponent] — deferred, pre-existing
- `ListComponent` a11y fixture [ListComponent] — deferred, pre-existing
- DataGrid row tracking [DataGridComponent] — deferred, pre-existing
- CardComponent image URL test [CardComponent] — deferred, pre-existing

## Deferred from: code review of 10-3-developer-snippets-boilerplates (2026-09-30)

- Plugin `postGenerate` fires on output generated by the same plugin [packages/cli/src/lib/generator.ts] — deferred, pre-existing
- Concurrent `--force` overwrites could tear files [packages/cli/src/lib/generator.ts] — deferred, pre-existing

## Deferred from: code review of 10-4-benchmark-validation-execution.md (2026-09-30)
- Sprint Status ordering (10-3 still in review): 10-3 is in review while 10-4 advances to review, but 10-4 depends on 10-3's template.
- Benchmark Result Qualitative Rating: Marked as PASS despite encountering a blocking bug (wrong port) that delayed execution.

## Deferred from: code review of retro-10-renderer-ux (2026-10-01)
- domain.version referenced but missing from type [packages/playground/src/preview/preview-root.component.ts:200]
- Performance cliff with array spread [packages/playground/src/preview/preview-root.component.ts]

## Deferred from: code review of retro-10-badl-defaults.md (2026-10-02)

- Relative $ref in entity.schema.json [packages/playground/src/schemas/entity.schema.json] — deferred, pre-existing. Relative $ref 'capability.schema.json' might be unresolvable in strict parsers without a base URI.
- Missing uniqueItems for capabilities [packages/playground/src/schemas/entity.schema.json] — deferred, pre-existing. entity.schema.json does not enforce uniqueItems for the capabilities array, allowing duplicate capability IDs.




## Deferred from: code review (2026-10-07)
- [x] [Review][Defer] Zero automated axe-core accessibility assertions in test specifications — deferred, pre-existing

## Deferred from: code review (1-5-application-layout-primitives.md 2026-10-09)
- Dead Enterprise Metadata Hooks Across All Primitives — These hooks are declared but not consumed, usually handled by a base class or service layer in a later epic.

## Deferred from: code review of 1-6-file-input-and-rich-text-editor (2026-10-09)

- Unrelated Scope Creep in Diff
- Negative column breakpoint in GridComponent

## Deferred from: code review of retro-1-overlay-portal-architecture.md (2026-10-13)

- Angular CDK dependency version 22.0.7 used instead of 22.0.8 [package.json:26] — @angular/cdk@22.0.8 is unpublished on npm registry (HTTP 404); 22.0.7 is the latest available compatible release.

## Deferred from: code review of 2-2-modal-and-overlay-components.md (2026-10-13)

- blockScroll property accepted in props but not wired to overlay or document scroll blocking [packages/angular-renderer/src/components/primitives/dialog/dialog.component.ts:49] — deferred, pre-existing

## Deferred from: code review of retro-2-living-admin-template-showcase (2026-12-04)

- `IconButtonComponent` & `FloatingActionButtonComponent` lack `(action)` output so hosts bind native `(click)` [packages/angular-renderer/src/components/primitives/icon-button/icon-button.component.ts:41] — deferred, pre-existing
- `DropzoneComponent` wrapper `<div (click)>` keyboard accessibility gap and hardcoded English copy [packages/angular-renderer/src/components/primitives/dropzone/dropzone.component.html:2] — deferred, pre-existing
- `_tokens.scss` token alias duplication and shallow showcase test assertions [apps/admin-showcase/src/styles/_tokens.scss:1] — deferred, pre-existing

## Deferred from: code review of retro-2-block-scroll-support.md (2026-12-04)

- `DialogComponent` and `DrawerComponent` `closeDialog()`/`closeDrawer()` call `close()` without `dispose()` across open/close cycles [`packages/angular-renderer/src/components/primitives/dialog/dialog.component.ts:252`, `packages/angular-renderer/src/components/primitives/drawer/drawer.component.ts:221`] — pre-existing overlay lifecycle behavior from Story 2.2.
- Dynamic contract prop updates (including `blockScroll`) while `Dialog`/`Drawer` is already open are not applied to the existing `CdkOverlayRef` [`packages/angular-renderer/src/components/primitives/dialog/dialog.component.ts:226`, `packages/angular-renderer/src/components/primitives/drawer/drawer.component.ts:194`] — pre-existing pattern across overlay props (`modal`, `position`, `closeOnEscape`).


## Deferred from: code review of retro-2-epic-3-technical-spike.md (2026-12-05)

- 2D intra-column vs. cross-column Kanban keyboard reordering (`orderedZoneIds` 1D model in spike; full 2D grid navigation deferred to Story 3.4 `KanbanBoard`) [`tools/spikes/epic3-architecture/reflow-free-drag.ts`:193] — deferred, Story 3.4 scope.
