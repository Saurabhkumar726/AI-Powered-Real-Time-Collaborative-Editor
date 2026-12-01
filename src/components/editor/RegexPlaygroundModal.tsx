// src/components/editor/RegexPlaygroundModal.tsx
'use client'

import React, { useState } from 'react'
import type { Editor } from '@tiptap/react'
import {
  Code,
  X,
  Loader2,
  Sparkles,
  CheckCircle2,
  XCircle,
  Play,
} from 'lucide-react'

interface Props {
  editor: Editor | null
  isOpen: boolean
  onClose: () => void
}

export default function RegexPlaygroundModal({
  editor,
  isOpen,
  onClose,
}: Props) {
  const [promptText, setPromptText] = useState('')
  const [pattern, setPattern] = useState('')
  const [flags, setFlags] = useState('g')
  const [explanation, setExplanation] = useState('')
  const [testString, setTestString] = useState('')
  const [loading, setLoading] = useState(false)

  if (!isOpen) return null

  const handleGenerate = async () => {
    if (!promptText.trim()) return
    setLoading(true)
    try {
      const res = await fetch('/api/ai/regex', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ promptText }),
      })
      const data = await res.json()
      if (data.pattern) {
        setPattern(data.pattern)
        setFlags(data.flags || 'g')
        setExplanation(data.explanation || '')
        if (data.examples?.matching?.[0]) {
          setTestString(data.examples.matching[0])
        }
      }
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  // Live test matching
  let matches: string[] = []
  let isValid = true
  let errorMessage = ''

  if (pattern && testString) {
    try {
      const regex = new RegExp(pattern, flags)
      const found = testString.match(regex)
      if (found) matches = Array.from(found)
    } catch (err: any) {
      isValid = false
      errorMessage = err.message
    }
  }

  const handleInsert = () => {
    if (!editor || !pattern) return
    const md = `\`\`\`javascript\n// Regex: /${pattern}/${flags}\n// Explanation: ${explanation}\nconst regex = /${pattern}/${flags};\n\`\`\``
    editor.chain().focus().insertContent(`\n\n${md}\n\n`).run()
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
      <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl shadow-2xl w-full max-w-xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 dark:border-gray-800">
          <div className="flex items-center gap-2 text-violet-600 dark:text-violet-400">
            <Code className="w-5 h-5" />
            <h2 className="text-base font-semibold text-gray-900 dark:text-gray-100">
              AI Regex Generator & Live Tester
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
        <div className="p-6 space-y-4 overflow-y-auto flex-1 text-xs">
          <div>
            <label className="block font-semibold text-gray-700 dark:text-gray-200 mb-1">
              Describe what you want to match:
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={promptText}
                onChange={(e) => setPromptText(e.target.value)}
                placeholder="e.g. valid semver versions, ISO 8601 timestamps, emails"
                className="flex-1 px-3 py-2 border border-gray-200 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:outline-hidden focus:ring-2 focus:ring-violet-500"
                onKeyDown={(e) => e.key === 'Enter' && handleGenerate()}
              />
              <button
                onClick={handleGenerate}
                disabled={loading || !promptText.trim()}
                className="flex items-center gap-1.5 px-3.5 py-2 font-semibold text-white bg-violet-600 hover:bg-violet-700 disabled:opacity-50 rounded-lg shadow-xs transition"
              >
                {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                Generate
              </button>
            </div>
          </div>

          {pattern && (
            <div className="space-y-3 pt-2 border-t border-gray-100 dark:border-gray-800">
              <div>
                <label className="block font-semibold text-gray-700 dark:text-gray-200 mb-1">
                  Generated Pattern & Flags
                </label>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-gray-400">/</span>
                  <input
                    type="text"
                    value={pattern}
                    onChange={(e) => setPattern(e.target.value)}
                    className="flex-1 font-mono px-3 py-1.5 border border-gray-200 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-800 text-violet-600 dark:text-violet-400 font-bold"
                  />
                  <span className="font-mono text-gray-400">/</span>
                  <input
                    type="text"
                    value={flags}
                    onChange={(e) => setFlags(e.target.value)}
                    className="w-16 font-mono px-2 py-1.5 border border-gray-200 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-800 text-gray-800 dark:text-gray-200 text-center"
                  />
                </div>
                {explanation && (
                  <p className="mt-1 text-[11px] text-gray-500 dark:text-gray-400">
                    {explanation}
                  </p>
                )}
              </div>

              {/* Live Interactive Tester */}
              <div>
                <label className="block font-semibold text-gray-700 dark:text-gray-200 mb-1">
                  Live Test String
                </label>
                <input
                  type="text"
                  value={testString}
                  onChange={(e) => setTestString(e.target.value)}
                  placeholder="Enter sample text to test matches..."
                  className="w-full px-3 py-1.5 border border-gray-200 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-gray-100 font-mono"
                />
              </div>

              {/* Match Result */}
              <div className="p-3 rounded-xl border border-gray-200 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-800/50 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {matches.length > 0 ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                      <span className="text-emerald-700 dark:text-emerald-400 font-medium">
                        Matched ({matches.length}): {matches.join(', ')}
                      </span>
                    </>
                  ) : isValid ? (
                    <>
                      <XCircle className="w-4 h-4 text-amber-500" />
                      <span className="text-amber-600 dark:text-amber-400">No match detected</span>
                    </>
                  ) : (
                    <>
                      <XCircle className="w-4 h-4 text-red-500" />
                      <span className="text-red-600 dark:text-red-400">Syntax Error: {errorMessage}</span>
                    </>
                  )}
                </div>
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
          {pattern && (
            <button
              onClick={handleInsert}
              className="px-4 py-1.5 text-xs font-semibold text-white bg-violet-600 hover:bg-violet-700 rounded-lg shadow-xs transition"
            >
              Insert Regex Snippet
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
