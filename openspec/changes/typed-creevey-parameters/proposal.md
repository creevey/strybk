# Proposal: typed-creevey-parameters

## Why

`CreeveyStoryParams` exists at `src/storybook/creeveyParams.ts:77` but is not exported from any package entrypoint, and story files' `parameters.creevey` is untyped: `captureElement: 123` and misspelled keys compile today. Consumers who want checking must hand-write a Storybook module augmentation, copying the runtime shape and letting it drift.

## What Changes

- Export `CreeveyStoryParams` from the package root in both the default and `browser` type entries, and from a new types-only `./storybook` export.
- The types-only entry augments Storybook's `Parameters` with `creevey?: CreeveyStoryParams` by targeting `storybook/internal/types`.
- The root d.ts type-re-exports from that entry, so any TS program that already imports `@crvy/strybk` (generated specs, `strybk.config.ts`) loads the augmentation with no consumer configuration. The published d.ts carries only the module augmentation, no Storybook runtime import.
- The augmentation applies on Storybook 8.6+ (verified against 8.6.19, 9.1.20, 10.6.9); without Storybook it is inert rather than an error, and 8.5 is outside the supported window (the manual harness observed checking there too). Split tsconfigs can opt in with `"types": ["@crvy/strybk/storybook"]`.
- Generated spec bytes, CLI, config, and runtime behavior stay unchanged.
- README documents the zero-config path, the fallback, and the Storybook 8.6+ scope.

## Capabilities

### New Capabilities

- `story-parameter-types`: the public `CreeveyStoryParams` surface, its Storybook `Parameters` augmentation, and the activation/fallback contract for story typechecking. Without it, invalid `parameters.creevey` values keep compiling and every consumer must copy the type shape by hand. No existing capability covers the package's type surface (`storybook-vite-proxy` and `vitest-browser-runtime` are runtime-only); this extends the existing `src/storybook/creeveyParams.ts`, which remains the single source of truth for the runtime shape.

### Modified Capabilities

None. The existing `storybook-vite-proxy` and `vitest-browser-runtime` requirements are unaffected because generated files, CLI behavior, and runtime parameter resolution do not change.

## Impact

- `package.json`: new `./storybook` export; `storybook` moves into devDependencies for build/typecheck only; no runtime dependency and no new peer.
- `src/`: new `src/storybook/types.ts`; type-only re-exports from `src/index.ts` and `src/vitest/index.ts`; `knip.jsonc` entry.
- `dist/`: one new types entry and its no-op JS; existing layout unchanged.
- `README.md`: new typed story parameters section; "Generated tests" points to it.
- Tests: built-`dist` assertion for the augmentation (and absence of a runtime import) plus a consumer fixture that typechecks a story and generated spec against Storybook 8.6+.

## Non-goals

- Zero-config coverage when stories are typechecked in a TS program that contains no `@crvy/strybk` import (the one-line `types` entry is the documented fallback; no generated `.d.ts` next to stories in this change).
- Storybook 8.5 and older, or a legacy `@storybook/csf` entrypoint.
- Rejecting unknown top-level parameter keys; Storybook's `Parameters` keeps its `[name: string]: any` index signature.
- Runtime parameter validation, a Storybook addon, or any CLI/generator change.
- Exporting serialized-regex internals (`SerializedRegExp`).
