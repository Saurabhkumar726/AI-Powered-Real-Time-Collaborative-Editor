// src/components/editor/CalloutModal.tsx
'use client'

import React, { useState } from 'react'
import type { Editor } from '@tiptap/react'
import {
  Info,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Lightbulb,
  X,
  Megaphone,
} from 'lucide-react'

interface Props {
  editor: Editor | null
  isOpen: boolean
  onClose: () => void
}

const CALLOUT_TYPES = [
  { id: 'info', label: 'Info Note', icon: Info, emoji: '💡', bg: 'bg-blue-50 border-blue-200 text-blue-900', border: 'border-l-4 border-l-blue-500' },
  { id: 'warning', label: 'Warning', icon: AlertTriangle, emoji: '⚠️', bg: 'bg-amber-50 border-amber-200 text-amber-900', border: 'border-l-4 border-l-amber-500' },
  { id: 'success', label: 'Success', icon: CheckCircle2, emoji: '✅', bg: 'bg-emerald-50 border-emerald-200 text-emerald-900', border: 'border-l-4 border-l-emerald-500' },
  { id: 'danger', label: 'Critical / Danger', icon: XCircle, emoji: '🚨', bg: 'bg-rose-50 border-rose-200 text-rose-900', border: 'border-l-4 border-l-rose-500' },
  { id: 'tip', label: 'Pro Tip', icon: Lightbulb, emoji: '✨', bg: 'bg-violet-50 border-violet-200 text-violet-900', border: 'border-l-4 border-l-violet-500' },
]

export default function CalloutModal({ editor, isOpen, onClose }: Props) {
  const [selectedType, setSelectedType] = useState(CALLOUT_TYPES[0].id)
  const [calloutText, setCalloutText] = useState('Important technical context or prerequisite note goes here.')

  if (!isOpen) return null

  const currentType = CALLOUT_TYPES.find((t) => t.id === selectedType) || CALLOUT_TYPES[0]

  const handleInsert = () => {
    if (!editor || !calloutText.trim()) return
    // Insert blockquote with emoji and type formatting
    const formatted = `> ${currentType.emoji} **${currentType.label.toUpperCase()}**  \n> ${calloutText}`
    editor.chain().focus().insertContent(`\n\n${formatted}\n\n`).run()
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
      <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 dark:border-gray-800">
          <div className="flex items-center gap-2 text-violet-600 dark:text-violet-400">
            <Megaphone className="w-5 h-5" />
            <h2 className="text-base font-semibold text-gray-900 dark:text-gray-100">
              Insert Notion-Style Callout Box
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-gray-700 dark:text-gray-200 mb-2">
              Select Callout Style:
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {CALLOUT_TYPES.map((t) => {
                const Icon = t.icon
                const isSelected = selectedType === t.id
                return (
                  <button
                    key={t.id}
                    onClick={() => setSelectedType(t.id)}
                    className={`flex items-center gap-2 p-2.5 rounded-xl border text-left transition ${
                      isSelected
                        ? 'border-violet-500 bg-violet-50 dark:bg-violet-950/40 text-violet-700 dark:text-violet-300 font-semibold'
                        : 'border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300'
                    }`}
                  >
                    <span>{t.emoji}</span>
                    <span>{t.label}</span>
                  </button>
                )
              })}
            </div>
          </div>

          <div>
            <label className="block font-semibold text-gray-700 dark:text-gray-200 mb-1">
              Callout Content:
            </label>
            <textarea
              rows={3}
              value={calloutText}
              onChange={(e) => setCalloutText(e.target.value)}
              className="w-full p-3 border border-gray-200 dark:border-gray-700 rounded-xl bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:outline-hidden focus:ring-2 focus:ring-violet-500"
            />
          </div>

          {/* Live Preview */}
          <div>
            <span className="block font-semibold text-gray-700 dark:text-gray-200 mb-1">
              Live Preview:
            </span>
            <div className={`p-4 rounded-xl border ${currentType.bg} ${currentType.border}`}>
              <div className="flex items-start gap-2.5">
                <span className="text-base select-none">{currentType.emoji}</span>
                <div>
                  <div className="font-bold tracking-wide uppercase text-[10px]">
                    {currentType.label}
                  </div>
                  <p className="mt-0.5 text-xs opacity-90">{calloutText}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-2 px-6 py-3 border-t border-gray-100 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-800/50">
          <button
            onClick={onClose}
            className="px-4 py-1.5 text-xs font-medium text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg"
          >
            Cancel
          </button>
          <button
            onClick={handleInsert}
            className="px-4 py-1.5 text-xs font-semibold text-white bg-violet-600 hover:bg-violet-700 rounded-lg shadow-xs transition"
          >
            Insert Callout
          </button>
        </div>
      </div>
    </div>
  )
}
