// src/components/editor/InlineAiMenu.tsx
'use client'

import React, { useState, useRef } from 'react'
import type { Editor } from '@tiptap/react'
import {
  Sparkles,
  Wand2,
  Check,
  X,
  Send,
  Loader2,
  FileText,
  AlignLeft,
  Scissors,
  ArrowDown,
} from 'lucide-react'

interface Props {
  editor: Editor | null
  isOpen: boolean
  onClose: () => void
}

export default function InlineAiMenu({ editor, isOpen, onClose }: Props) {
  const [customPrompt, setCustomPrompt] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [generatedText, setGeneratedText] = useState('')
  const abortControllerRef = useRef<AbortController | null>(null)

  if (!isOpen || !editor) return null

  // Get selected text or nearby paragraph
  const { from, to } = editor.state.selection
  const selectedText = editor.state.doc.textBetween(from, to, ' ') || editor.getText().slice(-500)

  const handleAction = async (action: string, custom?: string) => {
    setIsLoading(true)
    setGeneratedText('')

    const controller = new AbortController()
    abortControllerRef.current = controller

    try {
      const res = await fetch('/api/ai/inline', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action,
          text: selectedText || 'Collaborative real-time editing and software development.',
          customPrompt: custom || customPrompt,
        }),
        signal: controller.signal,
      })

      if (!res.ok) throw new Error('AI request failed')

      const reader = res.body?.getReader()
      if (!reader) return

      const decoder = new TextDecoder()
      let streamAccumulator = ''

      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        const chunk = decoder.decode(value, { stream: true })
        streamAccumulator += chunk
        setGeneratedText(streamAccumulator)
      }
    } catch (err: any) {
      if (err.name !== 'AbortError') {
        console.error('Inline AI error:', err)
      }
    } finally {
      setIsLoading(false)
      abortControllerRef.current = null
    }
  }

  const handleApplyReplace = () => {
    if (!editor || !generatedText) return
    if (!editor.state.selection.empty) {
      editor.chain().focus().insertContent(generatedText).run()
    } else {
      editor.chain().focus().insertContent(`\n\n${generatedText}\n\n`).run()
    }
    handleClose()
  }

  const handleApplyInsertBelow = () => {
    if (!editor || !generatedText) return
    editor.chain().focus().insertContent(`\n\n${generatedText}\n\n`).run()
    handleClose()
  }

  const handleClose = () => {
    abortControllerRef.current?.abort()
    setGeneratedText('')
    setCustomPrompt('')
    setIsLoading(false)
    onClose()
  }

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-black/25 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-violet-100 overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 bg-gradient-to-r from-violet-600 to-purple-600 text-white">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4" />
            <h3 className="font-semibold text-sm">Notion AI Assistant</h3>
          </div>
          <button
            onClick={handleClose}
            className="text-white/80 hover:text-white p-1 rounded-lg transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Custom prompt input */}
        <div className="p-3 border-b border-gray-100 bg-violet-50/40">
          <form
            onSubmit={(e) => {
              e.preventDefault()
              if (customPrompt.trim()) handleAction('custom', customPrompt)
            }}
            className="flex items-center gap-2"
          >
            <input
              type="text"
              value={customPrompt}
              onChange={(e) => setCustomPrompt(e.target.value)}
              placeholder="Ask AI to write, draft, explain, or edit..."
              className="flex-1 text-xs bg-white border border-gray-200 rounded-xl px-3 py-2 focus:outline-hidden focus:ring-2 focus:ring-violet-500/30 focus:border-violet-500"
              autoFocus
            />
            <button
              type="submit"
              disabled={isLoading || !customPrompt.trim()}
              className="p-2 bg-violet-600 hover:bg-violet-700 text-white rounded-xl text-xs font-medium transition disabled:opacity-50"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>

        {/* Quick actions palette */}
        {!generatedText && !isLoading && (
          <div className="p-3 grid grid-cols-2 gap-1.5 bg-gray-50/50">
            <button
              onClick={() => handleAction('continue')}
              className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium text-gray-700 bg-white border border-gray-200 hover:border-violet-300 hover:bg-violet-50/50 transition text-left"
            >
              <Wand2 className="w-3.5 h-3.5 text-violet-600" />
              Continue writing
            </button>
            <button
              onClick={() => handleAction('improve-writing')}
              className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium text-gray-700 bg-white border border-gray-200 hover:border-violet-300 hover:bg-violet-50/50 transition text-left"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              Improve writing
            </button>
            <button
              onClick={() => handleAction('fix-grammar')}
              className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium text-gray-700 bg-white border border-gray-200 hover:border-violet-300 hover:bg-violet-50/50 transition text-left"
            >
              <Check className="w-3.5 h-3.5 text-emerald-500" />
              Fix spelling & grammar
            </button>
            <button
              onClick={() => handleAction('summarize')}
              className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium text-gray-700 bg-white border border-gray-200 hover:border-violet-300 hover:bg-violet-50/50 transition text-left"
            >
              <FileText className="w-3.5 h-3.5 text-blue-500" />
              Summarize
            </button>
            <button
              onClick={() => handleAction('make-shorter')}
              className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium text-gray-700 bg-white border border-gray-200 hover:border-violet-300 hover:bg-violet-50/50 transition text-left col-span-2"
            >
              <Scissors className="w-3.5 h-3.5 text-rose-500" />
              Make shorter & concise
            </button>
          </div>
        )}

        {/* Live streaming preview */}
        {(isLoading || generatedText) && (
          <div className="p-4 max-h-64 overflow-y-auto bg-gray-50 border-t border-gray-100 text-xs leading-relaxed text-gray-800">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider flex items-center gap-1.5">
                {isLoading ? (
                  <>
                    <Loader2 className="w-3 h-3 animate-spin text-violet-600" />
                    Generating response...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3 h-3 text-emerald-500" />
                    Ready to insert
                  </>
                )}
              </span>
            </div>
            <div className="bg-white p-3 rounded-xl border border-gray-200 shadow-xs whitespace-pre-wrap">
              {generatedText}
              {isLoading && (
                <span className="inline-block w-1.5 h-3 bg-violet-600 animate-pulse ml-0.5" />
              )}
            </div>
          </div>
        )}

        {/* Action Buttons */}
        {generatedText && !isLoading && (
          <div className="flex items-center justify-end gap-2 p-3 bg-white border-t border-gray-100">
            <button
              onClick={handleClose}
              className="px-3 py-1.5 text-xs text-gray-600 hover:bg-gray-100 rounded-lg transition"
            >
              Discard
            </button>
            <button
              onClick={handleApplyInsertBelow}
              className="flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition"
            >
              <ArrowDown className="w-3 h-3" />
              Insert below
            </button>
            <button
              onClick={handleApplyReplace}
              className="flex items-center gap-1 px-3.5 py-1.5 text-xs font-semibold text-white bg-violet-600 hover:bg-violet-700 rounded-lg shadow-xs transition"
            >
              <Check className="w-3 h-3" />
              Replace selection
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
