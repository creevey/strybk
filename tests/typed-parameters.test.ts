import { afterAll, describe, expect, it } from "bun:test";
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = join(dirname(fileURLToPath(import.meta.url)), "..");
const tscPath = join(repoRoot, "node_modules/typescript/bin/tsc");
const fixtureRoot = mkdtempSync(join(repoRoot, ".typed-parameters-"));

afterAll(() => {
  rmSync(fixtureRoot, { recursive: true, force: true });
});

interface TypecheckResult {
  status: number | null;
  output: string;
}

const writeFixture = (name: string, files: Record<string, string>): string => {
  const fixtureDir = join(fixtureRoot, name);

  for (const [fileName, content] of Object.entries(files)) {
    const filePath = join(fixtureDir, fileName);

    mkdirSync(dirname(filePath), { recursive: true });
    writeFileSync(filePath, content);
  }

  return fixtureDir;
};

const typecheck = (fixtureDir: string, files: string[]): TypecheckResult => {
  const tsconfigPath = join(fixtureDir, "tsconfig.json");

  writeFileSync(
    tsconfigPath,
    JSON.stringify(
      {
        compilerOptions: {
          target: "ES2022",
          module: "NodeNext",
          moduleResolution: "NodeNext",
          strict: true,
          skipLibCheck: true,
          noEmit: true,
          baseUrl: ".",
          paths: { "@crvy/strybk": ["../../src/index.ts"] },
          types: ["node"],
        },
        files: files.map((file) => `./${file}`),
      },
      null,
      2,
    ),
  );

  const result = spawnSync(process.execPath, [tscPath, "--project", tsconfigPath], {
    encoding: "utf8",
  });

  return { status: result.status, output: `${result.stdout}${result.stderr}` };
};

const generatedSpec = `import { test } from "@crvy/strybk";

void test;
`;

describe("story parameter types", () => {
  it("rejects invalid creevey parameters in a story with a generated spec in the program", () => {
    const fixtureDir = writeFixture("invalid", {
      "generated.spec.ts": generatedSpec,
      "story.ts": `import type { ComponentAnnotations, StoryAnnotations } from "storybook/internal/types";

const meta: ComponentAnnotations = {
  title: "Example/Button",
  parameters: { creevey: { captureElement: 123 } },
};

const story: StoryAnnotations = {
  parameters: { creevey: { delay: "soon" } },
};

void meta;
void story;
`,
    });
    const { status, output } = typecheck(fixtureDir, ["generated.spec.ts", "story.ts"]);

    expect(status).not.toBe(0);
    expect(output).toMatch(
      /story\.ts\(5,\d+\): error TS2322: Type 'number' is not assignable to type 'string'/u,
    );
    expect(output).toMatch(
      /story\.ts\(9,\d+\): error TS2322: Type 'string' is not assignable to type 'number'/u,
    );
  });

  it("accepts valid creevey parameters and the exported type from the package root", () => {
    const fixtureDir = writeFixture("valid", {
      "generated.spec.ts": generatedSpec,
      "story.ts": `import type { CreeveyStoryParams } from "@crvy/strybk";
import type { ComponentAnnotations, StoryAnnotations } from "storybook/internal/types";

const params: CreeveyStoryParams = {
  captureElement: "#storybook-root",
  ignoreElements: [".timestamp"],
  skip: { "not supported": { in: "chromium", stories: /^Play/ } },
  delay: 250,
};

const meta: ComponentAnnotations = {
  title: "Example/Button",
  parameters: { creevey: { captureElement: null, delay: 100 }, other: { anyValue: true } },
};

const story: StoryAnnotations = {
  parameters: { creevey: params },
};

void meta;
void story;
`,
    });
    const { status, output } = typecheck(fixtureDir, ["generated.spec.ts", "story.ts"]);

    expect(output).toBe("");
    expect(status).toBe(0);
  });
});

const builtTypesPath = join(repoRoot, "dist/src/storybook/types.d.ts");

describe.skipIf(!existsSync(builtTypesPath))("built declarations", () => {
  it("ships the Storybook Parameters augmentation without a Storybook import", () => {
    const typesDts = readFileSync(builtTypesPath, "utf8");

    expect(typesDts).toContain('declare module "storybook/internal/types"');
    expect(typesDts).toContain("creevey?: CreeveyStoryParams");
    expect(typesDts).not.toMatch(/\bfrom\s+["']storybook|require\(\s*["']storybook/u);
    expect(typesDts).not.toMatch(/\bimport\s+["']storybook/u);
  });

  it("keeps Storybook out of the root JavaScript entries", () => {
    for (const entry of ["dist/src/index.js", "dist/src/vitest/index.js"]) {
      const js = readFileSync(join(repoRoot, entry), "utf8");

      expect(js).not.toMatch(/\bfrom\s+["']storybook|require\(\s*["']storybook/u);
      expect(js).not.toMatch(/\bimport\s+["']storybook/u);
    }
  });
});
