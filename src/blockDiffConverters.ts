import {
  type BlockDiffConverter,
  blockContainer,
  defineBlockConverters,
  field,
  richText,
  styles,
} from './plugin'

// Replace this with your Payload-generated block type, e.g.:
// import type { TwoColumnRichTextBlock } from '../payload-types'
type TwoColumnRichTextBlock = {
  blockType: 'twoColumnRichText'
  desktopColumnWidth?: string | null
  firstContent?: unknown
  reverseOrderDesktop?: boolean | null
  reverseOrderMobile?: boolean | null
  secondContent?: unknown
}

/**
 * Example override. Custom layout for `twoColumnRichText`: render
 * `firstContent` and `secondContent` side-by-side rather than as two stacked
 * rich-text fields. Every other block uses the auto-generated converter derived
 * from its field config, so you only write overrides for the blocks that need
 * a bespoke layout.
 */
const TwoColumnRichTextOverride: BlockDiffConverter<TwoColumnRichTextBlock> = async (args) => {
  const { fields } = args.node
  const [firstColumnHtml, secondColumnHtml] = await Promise.all([
    richText(args, fields.firstContent as Parameters<typeof richText>[1]),
    richText(args, fields.secondContent as Parameters<typeof richText>[1]),
  ])

  return blockContainer(
    'Two-Column Text',
    `
      ${field('Desktop Column Width', fields.desktopColumnWidth)}
      ${field('Reverse on Desktop', fields.reverseOrderDesktop)}
      ${field('Reverse on Mobile', fields.reverseOrderMobile)}
      <div style="${styles.columns}">
        <div style="${styles.column}">
          <div style="${styles.columnLabel}">First Content</div>
          <div>${firstColumnHtml}</div>
        </div>
        <div style="${styles.column}">
          <div style="${styles.columnLabel}">Second Content</div>
          <div>${secondColumnHtml}</div>
        </div>
      </div>
    `,
  )
}

export const blockOverrides = defineBlockConverters({
  twoColumnRichText: TwoColumnRichTextOverride,
})
