# Tasks

## 1. Public type surface and augmentation

- [x] 1.1 Write the failing type-contract test first: a fixture story and spec typechecked through a root `@crvy/strybk` import must reject `parameters.creevey.captureElement: 123`, and a valid creevey literal must pass. Then add `storybook` to devDependencies, create `src/storybook/types.ts` with the `CreeveyStoryParams` re-export and the `storybook/internal/types` augmentation, and add the type-only re-exports to `src/index.ts` and `src/vitest/index.ts`. Verification: `bun test tests/typed-parameters.test.ts && bun run typecheck`
- [x] 1.2 Extend `tests/package-surface.test.ts` with the `./storybook` export shape, the `storybook` devDependency, and the absence of a Storybook peer or runtime dependency; then update `package.json` and `knip.jsonc` so the new entrypoint is published and tracked. Verification: `bun test tests/package-surface.test.ts && bun run knip`
- [x] 1.3 Add the build-output assertion: after `bun run build`, `dist/src/storybook/types.d.ts` contains the `declare module "storybook/internal/types"` augmentation and no Storybook `import`/`require`, and the root JS has no Storybook import. Verification: `bun run build && bun test tests/typed-parameters.test.ts`
- [x] 1.4 Confirm the unchanged surfaces: existing generator, CLI, creevey-params, and package-surface suites pass without output or behavior updates. Verification: `bun test tests/generate.test.ts tests/cli.test.ts tests/creeveyParams.test.ts tests/package-surface.test.ts`
- [x] 1.5 Run the manual Storybook version matrix outside the repo: a scratch project with real `@storybook/react` on 8.6.19, 9.1.20, and 10.6.9, plus an 8.5 conservative-floor check, verifying `Meta`/`StoryObj` reject invalid `creevey` values and that the package declarations introduce no error without Storybook. Record results next to this checkbox. Verification: `bun run typecheck`
  - Results (built `dist` copied into each scratch project): 8.6.19, 9.1.20, and 10.6.9 reject `{ captureElement: 123 }` and `{ delay: "soon" }`; valid fixtures typecheck. 8.5.0 and 8.5.8 also reject, so they are outside the documented 8.6+ floor but not inert. With no Storybook installed, `tsc` with `skipLibCheck: false` reports no package error.

## 2. Docs and full gate

- [x] 2.1 Update `README.md`: add the typed story parameters section (zero-config activation through generated specs, `"types": ["@crvy/strybk/storybook"]` fallback for split tsconfigs, Storybook 8.6+ floor, index-signature caveat, migration note for existing hand-written augmentations) and link it from "Generated tests". Verification: `bun run format:check`
- [x] 2.2 Run the full gate with a fresh dist so publint validates the new export, and fix anything it surfaces (lint, typecheck, format, knip, tests, duplication, publint). Verification: `bun run build && bun run check`
