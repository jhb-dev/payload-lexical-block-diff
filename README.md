# payload-lexical-block-diff

Render custom Payload CMS **Lexical blocks** in the admin **version diff view**
as readable, field-by-field HTML — instead of showing only the block name/slug.

> Companion code for the blog post *"A custom Lexical DiffComponent for Payload
> CMS"*. Copy the files into your own project — this repo is not (yet) published
> as an npm package.

## The problem

Payload's version-history view diffs most fields nicely, but a rich-text field
full of custom Lexical **blocks** collapses each block down to an opaque name.
Editors comparing two versions of a document can't see *what actually changed*
inside a block.

## The approach

Payload lets you swap the `DiffComponent` for a rich-text field. This one:

1. Converts the **before** and **after** Lexical states to HTML with a converter
   map that understands your blocks (`convertLexicalToHTMLAsync`).
2. Feeds both HTML strings into Payload's own `getHTMLDiffComponents`, so the
   before/after highlighting is handled for you.
3. **Auto-generates** a converter for every block from its Payload field config,
   so new blocks show up in the diff with zero extra code. Blocks that need a
   bespoke layout opt into a hand-written override.

Tested with Payload v3 (`payload`, `@payloadcms/richtext-lexical`,
`@payloadcms/ui`).

## Files

```
src/
├── plugin/                              # generic, reusable — copy as-is
│   ├── types.ts                         # shared types
│   ├── helpers.ts                       # HTML helpers + styles (admin CSS vars)
│   ├── autoBlockConverter.ts            # walks a block's field config
│   ├── createLexicalBlocksDiffComponent.tsx  # the diff component factory
│   ├── lexicalEditorWithBlockDiff.ts    # wraps lexicalEditor(), wires import map
│   └── index.ts                         # barrel export
├── LexicalBlocksDiffComponent.tsx       # glue: instantiate the component
├── diffComponentPath.ts                 # glue: static import-map path
└── blockDiffConverters.ts               # glue: optional per-block overrides
```

The `plugin/` folder is project-agnostic. The three files beside it are **glue**
that reference your own types/blocks — adapt them.

## Usage

### 1. Instantiate the diff component

`src/LexicalBlocksDiffComponent.tsx` — must live in your project so Payload's
import map can resolve it by a static path.

```tsx
import { blockOverrides } from './blockDiffConverters'
import { createLexicalBlocksDiffComponent } from './plugin'

export const LexicalBlocksDiffComponent = createLexicalBlocksDiffComponent({
  overrides: blockOverrides, // omit if you don't need any overrides
})

export default LexicalBlocksDiffComponent
```

### 2. Declare the import-map path

`src/diffComponentPath.ts`

```ts
export const DIFF_COMPONENT_PATH =
  '/shared/lexical/LexicalBlocksDiffComponent#LexicalBlocksDiffComponent'
```

### 3. Wire the editor wrapper

Use it for **every** `lexicalEditor(...)` call that should render blocks in the
diff view — the root editor in `payload.config.ts` *and* any nested rich-text
fields inside blocks that define their own editor.

```ts
import { BlocksFeature } from '@payloadcms/richtext-lexical'
import { DIFF_COMPONENT_PATH } from './shared/lexical/diffComponentPath'
import { lexicalEditorWithBlockDiff } from './shared/lexical/plugin'

editor: lexicalEditorWithBlockDiff(
  {
    features: ({ defaultFeatures }) => [
      ...defaultFeatures,
      BlocksFeature({ blocks: [/* ... your blocks ... */] }),
    ],
  },
  { diffComponentPath: DIFF_COMPONENT_PATH },
)
```

### 4. Regenerate the import map

```bash
pnpm payload generate:importmap
```

### 5. (Optional) Override specific blocks

When the auto layout isn't good enough — e.g. side-by-side columns — supply an
override. See `src/blockDiffConverters.ts` for a worked example.

## Auto-walker field support

| Payload field type | Rendered as |
| ------------------ | ----------- |
| `text`, `textarea`, `email`, `number`, `code`, `date` | `field(label, value)` with italic `(empty)` fallback. |
| `checkbox` | `Yes` / `No`. |
| `select`, `radio` | Option label (localized), joined by `, ` if `hasMany`. |
| `point` | `lat, lng` formatted to 5 decimal places. |
| `upload` | Payload-native `upload-diff` markup with thumbnail + filename. |
| `relationship` | `title` / `name` / `slug` / `id` of the populated doc. |
| `richText` | Recursively converted HTML (nested blocks resolve via the same map). |
| `array` | Numbered list, each row rendered recursively. |
| `group` | Indented block with a left border. |
| `blocks` | Each item rendered via its top-level block config. |
| `row`, `collapsible`, `tabs` | Structural — children flattened into parent. |
| `ui`, `join`, `admin.hidden`, `admin.disabled` | Skipped. |
| `json` | `JSON.stringify(value)`. |

## License

MIT © JHB Software
