import type {} from "storybook/internal/types";

import type { CreeveyStoryParams } from "./creeveyParams.js";

export type { CreeveyStoryParams } from "./creeveyParams.js";

declare module "storybook/internal/types" {
  interface Parameters {
    creevey?: CreeveyStoryParams;
  }
}
