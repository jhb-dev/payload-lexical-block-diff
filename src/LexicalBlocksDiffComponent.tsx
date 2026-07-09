import { blockOverrides } from './blockDiffConverters'
import { createLexicalBlocksDiffComponent } from './plugin'

/**
 * The diff component Payload renders in the version-history view. It must live
 * inside your project so Payload's import map can resolve it by a static path
 * (see `diffComponentPath.ts`).
 *
 * Drop the `overrides` option if you don't need any per-block overrides.
 */
export const LexicalBlocksDiffComponent = createLexicalBlocksDiffComponent({
  overrides: blockOverrides,
})

export default LexicalBlocksDiffComponent
