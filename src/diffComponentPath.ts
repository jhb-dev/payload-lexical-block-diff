/**
 * Static import-map path to the diff component. Kept in its own file so both
 * the component and `payload.config.ts` can import it without a circular
 * dependency. Adjust the path to wherever `LexicalBlocksDiffComponent.tsx`
 * lives relative to your Payload admin import-map root.
 */
export const DIFF_COMPONENT_PATH =
  '/shared/lexical/LexicalBlocksDiffComponent#LexicalBlocksDiffComponent'
