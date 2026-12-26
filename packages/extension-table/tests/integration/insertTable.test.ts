import { Editor } from '@tiptap/core'
import CodeBlock from '@tiptap/extension-code-block'
import Document from '@tiptap/extension-document'
import Paragraph from '@tiptap/extension-paragraph'
import { TableCell, TableKit } from '@tiptap/extension-table'
import Text from '@tiptap/extension-text'
import { afterEach, describe, expect, it } from 'vite-plus/test'

const tableHtml = '<table><tr><th><p>a</p></th></tr><tr><td><p>b</p></td></tr></table>'

const findTextPos = (editor: Editor, text: string) => {
  let found = -1
  editor.state.doc.descendants((node, pos) => {
    if (found === -1 && node.isText && node.text === text) {
      found = pos
    }
  })
  return found
}

const countTables = (editor: Editor) => {
  let count = 0
  editor.state.doc.descendants(node => {
    if (node.type.name === 'table') {
      count += 1
    }
  })
  return count
}

describe('insertTable', () => {
  let editor: Editor

  afterEach(() => {
    editor.destroy()
  })

  it('can insert a table into an empty document', () => {
    editor = new Editor({ extensions: [Document, Paragraph, Text, TableKit] })

    expect(editor.can().insertTable()).toBe(true)
    expect(editor.commands.insertTable()).toBe(true)
    expect(countTables(editor)).toBe(1)
  })

  it('can insert a table in the middle of a paragraph', () => {
    editor = new Editor({
      extensions: [Document, Paragraph, Text, TableKit],
      content: '<p>abc</p>',
    })
    editor.commands.setTextSelection(2)

    expect(editor.can().insertTable()).toBe(true)
    expect(editor.commands.insertTable()).toBe(true)
    expect(countTables(editor)).toBe(1)
  })

  it('cannot insert a table inside a code block', () => {
    editor = new Editor({
      extensions: [Document, Paragraph, Text, CodeBlock, TableKit],
      content: '<pre><code>abc</code></pre>',
    })
    editor.commands.setTextSelection(2)
    const doc = editor.state.doc

    expect(editor.can().insertTable()).toBe(false)
    expect(editor.commands.insertTable()).toBe(false)
    expect(editor.state.doc.eq(doc)).toBe(true)
  })

  it('can insert a nested table when table cells allow blocks', () => {
    editor = new Editor({ extensions: [Document, Paragraph, Text, TableKit], content: tableHtml })
    editor.commands.setTextSelection(findTextPos(editor, 'b') + 1)

    expect(editor.can().insertTable()).toBe(true)
  })

  it('cannot insert a table inside a cell that only allows paragraphs', () => {
    editor = new Editor({
      extensions: [
        Document,
        Paragraph,
        Text,
        TableKit.configure({ tableCell: false }),
        TableCell.extend({ content: 'paragraph+' }),
      ],
      content: tableHtml,
    })
    editor.commands.setTextSelection(findTextPos(editor, 'b') + 1)
    const doc = editor.state.doc

    expect(editor.can().insertTable()).toBe(false)
    expect(editor.commands.insertTable()).toBe(false)
    expect(editor.state.doc.eq(doc)).toBe(true)
  })
})
