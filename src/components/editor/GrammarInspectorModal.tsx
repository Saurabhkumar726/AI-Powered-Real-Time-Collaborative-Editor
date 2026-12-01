// src/components/editor/GrammarInspectorModal.tsx
'use client'

import React, { useState } from 'react'
import type { Editor } from '@tiptap/react'
import {
  CheckCheck,
  X,
  Loader2,
  Sparkles,
  AlertCircle,
  Check,
  ArrowRight,
} from 'lucide-react'

interface Issue {
  original: string
  suggestion: string
  type: string
  reason: string
}

interface Props {
  editor: Editor | null
  isOpen: boolean
  onClose: () => void
  currentContent: string
}

export default function GrammarInspectorModal({
  editor,
  isOpen,
  onClose,
  currentContent,
}: Props) {
  const [issues, setIssues] = useState<Issue[]>([])
  const [improvedText, setImprovedText] = useState('')
  const [loading, setLoading] = useState(false)
  const [acceptedIndices, setAcceptedIndices] = useState<number[]>([])

  if (!isOpen) return null

  const handleInspect = async () => {
    setLoading(true)
    setAcceptedIndices([])
    try {
      const res = await fetch('/api/ai/grammar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ textToInspect: currentContent.slice(0, 4000) }),
      })
      const data = await res.json()
      if (data.issues) setIssues(data.issues)
      if (data.improvedText) setImprovedText(data.improvedText)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleApplySingle = (index: number, issue: Issue) => {
    if (!editor) return
    const text = editor.getText()
    if (text.includes(issue.original)) {
      const updated = text.replace(issue.original, issue.suggestion)
      editor.commands.setContent(updated)
      setAcceptedIndices((prev) => [...prev, index])
    }
  }

  const handleApplyAll = () => {
    if (!editor || !improvedText) return
    editor.commands.setContent(improvedText)
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
      <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[85vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 dark:border-gray-800">
          <div className="flex items-center gap-2 text-violet-600 dark:text-violet-400">
            <CheckCheck className="w-5 h-5" />
            <h2 className="text-base font-semibold text-gray-900 dark:text-gray-100">
              AI Grammar, Clarity & Spell-Check Inspector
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
        <div className="p-6 space-y-4 overflow-y-auto flex-1 text-xs">
          {issues.length === 0 && !loading && (
            <div className="text-center py-8 space-y-3">
              <p className="text-gray-500 dark:text-gray-400">
                Scan your document for spelling slips, awkward phrases, passive voice, or grammar issues with instant 1-click replacement.
              </p>
              <button
                onClick={handleInspect}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-violet-600 hover:bg-violet-700 rounded-xl shadow-xs transition"
              >
                <Sparkles className="w-4 h-4" />
                Run Grammar & Clarity Scan
              </button>
            </div>
          )}

          {loading && (
            <div className="flex flex-col items-center justify-center py-12 gap-3">
              <Loader2 className="w-6 h-6 animate-spin text-violet-600" />
              <span className="text-gray-500 dark:text-gray-400">Inspecting text for style and grammar improvements...</span>
            </div>
          )}

          {issues.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-gray-700 dark:text-gray-200">
                  Detected {issues.length} Suggestion{issues.length > 1 ? 's' : ''}:
                </span>
                <button
                  onClick={handleApplyAll}
                  className="px-3 py-1 font-semibold text-xs text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg shadow-xs transition"
                >
                  Accept All Corrections
                </button>
              </div>

              <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
                {issues.map((issue, idx) => {
                  const isAccepted = acceptedIndices.includes(idx)
                  return (
                    <div
                      key={idx}
                      className={`p-3 rounded-xl border transition ${
                        isAccepted
                          ? 'border-emerald-200 bg-emerald-50/40 dark:bg-emerald-950/20 opacity-60'
                          : 'border-gray-200 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-800/40'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="line-through text-red-500 font-medium">
                              {issue.original}
                            </span>
                            <ArrowRight className="w-3.5 h-3.5 text-gray-400" />
                            <span className="text-emerald-600 dark:text-emerald-400 font-bold">
                              {issue.suggestion}
                            </span>
                            <span className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 capitalize">
                              {issue.type}
                            </span>
                          </div>
                          <p className="text-[11px] text-gray-500 dark:text-gray-400">
                            {issue.reason}
                          </p>
                        </div>

                        <button
                          onClick={() => handleApplySingle(idx, issue)}
                          disabled={isAccepted}
                          className="flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-violet-700 bg-violet-100 hover:bg-violet-200 disabled:opacity-50 rounded-lg transition"
                        >
                          {isAccepted ? <Check className="w-3.5 h-3.5" /> : null}
                          {isAccepted ? 'Applied' : 'Accept'}
                        </button>
                      </div>
                    </div>
                  )
                })}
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
            Close
          </button>
        </div>
      </div>
    </div>
  )
}
