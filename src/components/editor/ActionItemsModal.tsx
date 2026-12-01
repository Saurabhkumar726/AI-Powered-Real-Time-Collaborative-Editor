// src/components/editor/ActionItemsModal.tsx
'use client'

import React, { useState } from 'react'
import type { Editor } from '@tiptap/react'
import {
  CheckSquare,
  X,
  Loader2,
  Sparkles,
  Check,
  ListTodo,
} from 'lucide-react'

interface Props {
  editor: Editor | null
  isOpen: boolean
  onClose: () => void
  currentContent: string
}

export default function ActionItemsModal({
  editor,
  isOpen,
  onClose,
  currentContent,
}: Props) {
  const [actionItems, setActionItems] = useState('')
  const [loading, setLoading] = useState(false)

  if (!isOpen) return null

  const handleExtract = async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/ai/action-items', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: currentContent }),
      })
      const data = await res.json()
      if (data.actionItems) {
        setActionItems(data.actionItems)
      }
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleInsert = () => {
    if (!editor || !actionItems) return
    editor.chain().focus().insertContent(`\n\n### 📋 Action Items & Deliverables\n${actionItems}\n\n`).run()
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
      <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl shadow-2xl w-full max-w-xl overflow-hidden flex flex-col max-h-[85vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 dark:border-gray-800">
          <div className="flex items-center gap-2 text-violet-600 dark:text-violet-400">
            <ListTodo className="w-5 h-5" />
            <h2 className="text-base font-semibold text-gray-900 dark:text-gray-100">
              AI Action Item & Task Extractor
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4 overflow-y-auto flex-1">
          <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
            Extract todos, commitments, assignees, and target completion dates directly from current meeting minutes or product specifications.
          </p>

          {!actionItems && (
            <div className="text-center py-6">
              <button
                onClick={handleExtract}
                disabled={loading}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-violet-600 hover:bg-violet-700 disabled:opacity-50 rounded-xl shadow-xs transition"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                Scan & Extract Action Items
              </button>
            </div>
          )}

          {actionItems && (
            <div className="space-y-2">
              <span className="text-xs font-semibold text-gray-600 dark:text-gray-300">
                Extracted Checklist Preview
              </span>
              <div className="p-4 rounded-xl border border-gray-200 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-800/50 font-mono text-xs whitespace-pre-wrap max-h-72 overflow-y-auto text-gray-800 dark:text-gray-200">
                {actionItems}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-2 px-6 py-3 border-t border-gray-100 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-800/50">
          <button
            onClick={onClose}
            className="px-4 py-1.5 text-xs font-medium text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg"
          >
            Cancel
          </button>
          {actionItems && (
            <button
              onClick={handleInsert}
              className="flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg shadow-xs transition"
            >
              <CheckSquare className="w-3.5 h-3.5" />
              Insert Tasks into Document
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
