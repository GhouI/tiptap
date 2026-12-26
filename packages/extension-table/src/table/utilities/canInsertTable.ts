import type { NodeType } from '@tiptap/pm/model'
import type { Selection } from '@tiptap/pm/state'

/**
 * Checks if a table can be inserted at the selection.
 * Text blocks may be split to make room, except code blocks.
 */
export function canInsertTable(selection: Selection, tableType: NodeType): boolean {
  const { $from } = selection

  if ($from.parent.type.spec.code) {
    return false
  }

  for (let depth = $from.depth; depth >= 0; depth -= 1) {
    const node = $from.node(depth)
    const index = $from.indexAfter(depth)

    if (node.canReplaceWith(index, index, tableType)) {
      return true
    }

    if (!node.isTextblock) {
      return false
    }
  }

  return false
}
