# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.0.12] - 2026-11-30

### Added

- Add typed creevey story parameters

### Miscellaneous

- **openspec:** Archive typed-creevey-parameters and sync specs

### Other

- Update openspec 2.0
## [0.0.11] - 2026-11-30
## [0.0.10] - 2026-10-19

### Fixed

- Wait for Storybook preview readiness before extracting stories
## [0.0.9] - 2026-09-22

### Added

- Assemble the vitest test collector independent of collector shape
- Own describe in generated specs and both runtimes
- Portable locator subset on the vitest shared page

### Documentation

- Document the portable vitest locator subset

### Miscellaneous

- **specs:** Archive vitest-runtime-agnostic-tests

### Testing

- Record the vitest 4.0.18 and 4.1.11 browser harness runs
## [0.0.8] - 2026-09-21

### Added

- Extract runner-agnostic in-page storybook functions
- Add vitest browser-mode runtime branch
- Add @crvy/strybk/vite storybook proxy plugin
- Normalize parameters.creevey.delay
- Wait for parameters.creevey.delay before capture in generated specs

### Documentation

- Add vitest browser mode guide to readme

### Fixed

- Harden vitest runtime from manual browser harness findings
- Support waitForTimeout in the vitest shared page adapter

### Miscellaneous

- Set up openspec workflow and agent configs

### Other

- Merge pull request #1 from creevey/feat/delay-param

feat: support parameters.creevey.delay before capture
## [0.0.7] - 2026-08-26

### Added

- Nest one describe per story title segment

### Documentation

- Add nested describe titles design spec
- Add nested describe titles implementation plan
- Note nested describes and --grep caveat

### Fixed

- Escape backslashes in generated titles and story names

### Miscellaneous

- Upgrade bun to 1.4.0
## [0.0.6] - 2026-08-24

### Added

- Add creevey regex deserialization helpers
- Add creevey skip-option matching
- Resolve creevey story params from extracted stories
- Extract merged storybook params at runtime
- Render captureElement/skip-aware generated tests
- Add creevey fixture and worker story cache

### Changed

- Drop generate-time creevey source-parsing
- Unexport shouldSkipByOption helper

### Documentation

- Add captureElement + runtime creevey resolution design spec
- Add captureElement runtime-resolution implementation plan
- Document creevey capture/skip/ignoreElements and Playwright prerequisite
- Add migration note and clarify skip in-dimension matching

### Testing

- Cover _stories and creevey fixture wiring
## [0.0.5] - 2026-07-06

### Added

- **cli:** Add --help/-h flag to print usage and exit 0
## [0.0.4] - 2026-07-03

### Other

- Update README.md
## [0.0.3] - 2026-06-18

### Added

- Match stories by importPath and resolve globs via configDir
## [0.0.2] - 2026-06-11
## [0.0.1] - 2026-06-11

### Added

- Add lean config and generator core
- Support creevey skip metadata extraction
- Add Storybook channel driver and switchStory helper
- Add shared-page Playwright fixtures
- Add strybk CLI
- Simplify generated spec imports to use @crvy/strybk directly

### Documentation

- Correct Yarn 4 local link instructions
- Add minimal config example and improve fetch error message

### Fixed

- Default generated region marker in renderer
- Harden creevey metadata filtering
- Support meta-level creevey skip
- Harden Storybook channel driver
- Keep switch timeout through font readiness
- Preserve sharedPage fixture typing
- Hide internal worker page fixture
- Preserve built-in playwright fixture types
- Harden linked playwright runtime and generation

### Miscellaneous

- Bootstrap strybk package
- Align strybk bootstrap with plan
- Fix strybk bin entry
- Make strybk bootstrap manifest honest
- Tighten strybk bootstrap packaging
- Ignore strybk build artifacts
- Sync strybk lockfile
- Build strybk before packing
- Sync current workspace
- Align publish setup with crvy-rprtr
- Bump version to 0.0.1 and update bin field format
## [Unreleased]
