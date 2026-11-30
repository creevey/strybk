# Spec Delta

## Purpose

Makes `parameters.creevey` a typed Storybook parameter in consumer story files and exposes the runtime parameter shape as a public type, without adding a Storybook addon or changing generated specs.

## ADDED Requirements

### Requirement: Public CreeveyStoryParams export

`@crvy/strybk` SHALL export the `CreeveyStoryParams` type from its root entry for both the default and `browser` type conditions, and from the `./storybook` types entry. The exported type SHALL describe the runtime-accepted shape: optional `captureElement` (`string | null`), `ignoreElements` (`string | string[] | null`), `skip` (the normalization input shape), and `delay` (`number`). Consumers SHALL be able to use the type without importing Storybook or any runtime module.

#### Scenario: Type resolves from the package root

- **WHEN** a consumer writes `import type { CreeveyStoryParams } from "@crvy/strybk"` in a project typechecked under the default or `browser` condition
- **THEN** TypeScript resolves the type and an object literal annotated with it accepts the documented creevey fields

#### Scenario: Invalid parameter values are rejected

- **WHEN** a consumer annotates `{ captureElement: 123 }` or `{ delay: "soon" }` with `CreeveyStoryParams`
- **THEN** TypeScript reports a type error at the invalid property

#### Scenario: Type does not require Storybook

- **WHEN** a consumer imports only the declared type for a non-Storybook annotation in a project without Storybook installed
- **THEN** the import typechecks because the root type surface does not depend on Storybook declarations

### Requirement: Storybook Parameters augmentation

The `./storybook` types entry SHALL augment Storybook's `Parameters` interface with `creevey?: CreeveyStoryParams`, targeting the core `storybook/internal/types` module that supported frameworks re-export. On Storybook 8.6 and newer, object literals assigned to `Meta` and `StoryObj` parameters SHALL be checked against the exported shape.

#### Scenario: Invalid creevey value in a story

- **WHEN** a story declares `parameters: { creevey: { captureElement: 123 } }` under `Meta` or `StoryObj` on Storybook 8.6, 9.x, or 10.x
- **THEN** TypeScript reports the `captureElement` type error in the story file

#### Scenario: Misspelled creevey field

- **WHEN** a story declares a creevey field that is not part of `CreeveyStoryParams`
- **THEN** the excess property is reported

#### Scenario: Valid creevey values are accepted

- **WHEN** a story sets `captureElement: "#storybook-root"`, `captureElement: null`, `ignoreElements: [".timestamp"]`, `skip`, and `delay` within their documented types
- **THEN** the story typechecks without errors

#### Scenario: Unknown top-level parameters stay allowed

- **WHEN** a story sets a parameter key other than `creevey`
- **THEN** it remains accepted, because Storybook's `Parameters` keeps its open index signature

### Requirement: Zero-config activation from the root type surface

The package root declaration SHALL type-re-export `CreeveyStoryParams` from the `./storybook` types entry, so loading either root type entry loads the augmentation for the entire TypeScript program. When a generated spec or `strybk.config.ts` already imports `@crvy/strybk` in the same program as the stories, no consumer tsconfig, story import, or generated-file change SHALL be required for checking to apply.

#### Scenario: Generated spec activates story checking

- **WHEN** a generated spec imports `test` from `@crvy/strybk` and a sibling story uses `Meta` or `StoryObj`, with both files in one TypeScript program
- **THEN** the story's `parameters.creevey` is checked without any additional import or configuration

#### Scenario: Browser type condition

- **WHEN** a consumer typechecks with the `browser` export condition and the package root resolves to the Vitest type entry
- **THEN** that entry also loads the augmentation and story checking applies

#### Scenario: Program without a package import

- **WHEN** stories are typechecked in a program that contains no `@crvy/strybk` import, for example because generated specs are excluded from that tsconfig
- **THEN** checking does not apply until the consumer adds `"types": ["@crvy/strybk/storybook"]` or an equivalent triple-slash reference, which the README documents as the fallback

### Requirement: No Storybook runtime coupling in published types

The published declarations SHALL contain the module augmentation without a bare runtime import of Storybook, and the package JavaScript SHALL NOT import Storybook. `storybook` SHALL be a devDependency for building and typechecking the package only; no runtime dependency and no required peer SHALL be added. When Storybook is absent, the augmentation SHALL be inert and SHALL NOT produce a typecheck error from the package declarations. When Storybook is older than the supported floor, the declarations SHALL NOT produce an error on valid parameters.

#### Scenario: Built declaration shape

- **WHEN** the package is built and the published `dist` declarations are inspected
- **THEN** the types entry contains the `declare module "storybook/internal/types"` augmentation and no `import` of Storybook, and the root JavaScript contains no Storybook import

#### Scenario: Missing Storybook

- **WHEN** a consumer typechecks a program containing `@crvy/strybk` with `skipLibCheck: false` and no Storybook package installed
- **THEN** the package declarations do not introduce a missing-module error and the augmentation has no effect

#### Scenario: Dependency surface

- **WHEN** the published `package.json` is inspected
- **THEN** `glob` is still the only runtime dependency and no required Storybook peer is present

### Requirement: Supported Storybook versions

The augmented story checking SHALL be supported on Storybook 8.6 and newer. The README SHALL state that floor and that older versions are outside the supported window; the declarations SHALL NOT produce an error on valid parameters there.

#### Scenario: Supported version matrix

- **WHEN** a fixture typechecks a story with an invalid creevey value against Storybook 8.6, 9.x, and 10.x
- **THEN** each version reports the type error

#### Scenario: Below the floor

- **WHEN** a consumer uses Storybook 8.5 or older
- **THEN** the package declarations produce no error on valid story parameters, and the README states that typed story parameters require 8.6+ and that older versions are unsupported

### Requirement: Generated specs and runtime behavior unchanged

`crvy-strybk generate` SHALL emit byte-identical spec files: the same `describe`, `test`, `expect`, and `switchStory` imports from `@crvy/strybk`, the same nested describes and creevey fixture wiring, and no added type-only import or reference. CLI flags, help text, config, and runtime `creevey.params` resolution SHALL be unchanged.

#### Scenario: Generation output is unchanged

- **WHEN** `crvy-strybk generate` runs after upgrading
- **THEN** generated spec files are byte-identical to the previous version's output and contain no typed-parameter scaffolding

#### Scenario: Runtime behavior is unchanged

- **WHEN** previously generated specs run under Playwright or Vitest
- **THEN** skip, captureElement, ignoreElements, and delay behavior is identical to before the change

#### Scenario: CLI contract is unchanged

- **WHEN** `crvy-strybk --help` is inspected and the CLI is invoked
- **THEN** no type-related flag, option, or config field is present
