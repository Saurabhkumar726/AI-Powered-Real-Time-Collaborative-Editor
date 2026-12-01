// src/components/editor/DocumentOutline.tsx
'use client'

import React, { useMemo } from 'react'
import type { Editor } from '@tiptap/react'
import { ListTree, X, ChevronRight, Hash } from 'lucide-react'

interface Props {
  editor: Editor | null
  isOpen: boolean
  onClose: () => void
}

interface OutlineItem {
  id: string
  text: string
  level: number
  pos: number
}

export default function DocumentOutline({ editor, isOpen, onClose }: Props) {
  const headings = useMemo(() => {
    if (!editor) return []
    const items: OutlineItem[] = []

    editor.state.doc.descendants((node, pos) => {
      if (node.type.name === 'heading') {
        const text = node.textContent
        const level = node.attrs.level || 1
        if (text.trim()) {
          items.push({
            id: `heading-${pos}`,
            text,
            level,
            pos,
          })
        }
      }
    })

    return items
  }, [editor?.state.doc])

  if (!isOpen) return null

  const handleScrollToHeading = (item: OutlineItem) => {
    if (!editor) return
    editor.chain().focus().setTextSelection(item.pos).run()

    // Find heading element by text and scroll
    const headingElements = Array.from(
      document.querySelectorAll('.ProseMirror h1, .ProseMirror h2, .ProseMirror h3')
    )
    const targetEl = headingElements.find((el) => el.textContent?.trim() === item.text.trim())
    if (targetEl) {
      targetEl.scrollIntoView({ behavior: 'smooth', block: 'center' })
      targetEl.classList.add('bg-violet-50', 'dark:bg-violet-950/60', 'transition-colors', 'duration-500')
      setTimeout(() => {
        targetEl.classList.remove('bg-violet-50', 'dark:bg-violet-950/60')
      }, 1500)
    }
  }

  return (
    <div className="fixed inset-y-0 right-0 w-80 bg-white dark:bg-gray-900 border-l border-gray-200 dark:border-gray-800 shadow-2xl flex flex-col z-30 animate-in slide-in-from-right duration-200">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-100 dark:border-gray-800 bg-gray-50/70 dark:bg-gray-950/50">
        <div className="flex items-center gap-2">
          <ListTree className="w-4 h-4 text-violet-600" />
          <h3 className="font-semibold text-gray-800 dark:text-gray-200 text-xs">
            Document Outline & Navigation
          </h3>
        </div>
        <button
          onClick={onClose}
          className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 p-1 rounded-md transition"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Headings List */}
      <div className="flex-1 overflow-y-auto p-4 space-y-1">
        {headings.length === 0 ? (
          <div className="py-12 text-center text-xs text-gray-400">
            <Hash className="w-6 h-6 mx-auto mb-2 text-gray-300" />
            <p>No headings found.</p>
            <p className="text-[11px] text-gray-400 mt-1">
              Add H1, H2, or H3 headings to auto-generate a table of contents.
            </p>
          </div>
        ) : (
          headings.map((h, i) => (
            <button
              key={`${h.id}-${i}`}
              onClick={() => handleScrollToHeading(h)}
              style={{ paddingLeft: `${(h.level - 1) * 14 + 10}px` }}
              className={`w-full text-left py-2 pr-2.5 rounded-lg text-xs transition flex items-center gap-1.5 hover:bg-violet-50 dark:hover:bg-violet-950/40 hover:text-violet-700 dark:hover:text-violet-300 group ${
                h.level === 1
                  ? 'font-bold text-gray-900 dark:text-gray-100'
                  : h.level === 2
                  ? 'font-medium text-gray-700 dark:text-gray-300'
                  : 'text-gray-500 dark:text-gray-400'
              }`}
            >
              <ChevronRight className="w-3 h-3 text-gray-400 group-hover:text-violet-600 shrink-0" />
              <span className="truncate">{h.text}</span>
            </button>
          ))
        )}
      </div>

      {/* Footer */}
      <div className="p-3 border-t border-gray-100 dark:border-gray-800 text-[11px] text-gray-400 text-center bg-gray-50/50 dark:bg-gray-950/30">
        {headings.length} heading{headings.length !== 1 ? 's' : ''} in document
      </div>
    </div>
  )
}
