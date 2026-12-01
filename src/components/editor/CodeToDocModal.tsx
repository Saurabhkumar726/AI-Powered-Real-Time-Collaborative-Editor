// src/components/editor/CodeToDocModal.tsx
'use client'

import React, { useState } from 'react'
import type { Editor } from '@tiptap/react'
import {
  FileCode2,
  X,
  Loader2,
  Check,
  ArrowRight,
  Sparkles,
  Copy,
} from 'lucide-react'

interface Props {
  editor: Editor | null
  isOpen: boolean
  onClose: () => void
}

const SAMPLE_CODE = `export async function processWebhook(payload: WebhookPayload): Promise<Result> {
  const verified = await verifyHmacSignature(payload.signature, process.env.SECRET)
  if (!verified) throw new UnauthorizedError("Invalid HMAC signature")
  
  const record = await db.events.upsert({
    where: { idempotencyKey: payload.id },
    create: { status: 'PENDING', data: payload.body }
  })
  
  await queue.enqueue('process-job', { eventId: record.id })
  return { success: true, eventId: record.id }
}`

export default function CodeToDocModal({ editor, isOpen, onClose }: Props) {
  const [code, setCode] = useState(SAMPLE_CODE)
  const [docText, setDocText] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)

  if (!isOpen) return null

  const handleGenerate = async () => {
    if (!code.trim()) return
    setLoading(true)
    setError('')

    try {
      const res = await fetch('/api/ai/code-to-doc', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code }),
      })

      if (!res.ok) throw new Error('Failed to generate technical docs')
      const data = await res.json()
      setDocText(data.docText)
    } catch (err: any) {
      setError(err.message || 'Generation failed')
    } finally {
      setLoading(false)
    }
  }

  const handleInsert = () => {
    if (!editor || !docText) return
    editor.chain().focus().insertContent(`\n\n${docText}\n\n`).run()
    onClose()
  }

  const handleCopy = () => {
    navigator.clipboard.writeText(docText)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-violet-100 flex items-center justify-center">
              <FileCode2 className="w-4 h-4 text-violet-600" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-gray-900">
                Code-to-Doc Reverse Engineer
              </h2>
              <p className="text-xs text-gray-500">
                Turn source code, queries, or schemas into comprehensive technical documentation
              </p>
            </div>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content split */}
        <div className="flex-1 overflow-auto p-6 space-y-4">
          {error && (
            <div className="bg-red-50 text-red-600 text-xs px-3.5 py-2.5 rounded-lg border border-red-200">
              {error}
            </div>
          )}

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-semibold text-gray-700">
                Paste Source Code / SQL / API Handler
              </label>
              <button
                type="button"
                onClick={() => setCode(SAMPLE_CODE)}
                className="text-[11px] text-violet-600 hover:underline font-medium"
              >
                Insert Sample
              </button>
            </div>
            <textarea
              rows={6}
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="Paste code or database schema here..."
              className="w-full font-mono text-xs p-3.5 bg-gray-900 text-gray-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500 resize-none"
            />
          </div>

          <div className="flex justify-end">
            <button
              onClick={handleGenerate}
              disabled={loading || !code.trim()}
              className="flex items-center gap-2 bg-violet-600 hover:bg-violet-700 disabled:opacity-50 text-white px-5 py-2 rounded-xl text-xs font-semibold transition shadow-xs"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Sparkles className="w-4 h-4" />
              )}
              <span>{loading ? 'Analyzing Code...' : 'Generate Technical Documentation'}</span>
            </button>
          </div>

          {docText && (
            <div className="space-y-2 pt-2 border-t border-gray-100">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-gray-700">Generated Documentation</span>
                <button
                  onClick={handleCopy}
                  className="flex items-center gap-1 text-[11px] font-medium text-gray-500 hover:text-gray-800"
                >
                  {copied ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                  <span>{copied ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
              <div className="max-h-56 overflow-y-auto bg-gray-50 p-4 rounded-xl border border-gray-200 text-xs text-gray-800 whitespace-pre-wrap font-sans leading-relaxed">
                {docText}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        {docText && (
          <div className="flex items-center justify-between px-6 py-3.5 border-t border-gray-100 bg-gray-50/50">
            <span className="text-[11px] text-gray-400">Ready to append to document</span>
            <div className="flex gap-2">
              <button
                onClick={onClose}
                className="px-4 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-100 rounded-xl transition"
              >
                Cancel
              </button>
              <button
                onClick={handleInsert}
                className="flex items-center gap-1.5 bg-violet-600 hover:bg-violet-700 text-white px-5 py-2 rounded-xl text-xs font-semibold transition"
              >
                <span>Insert into Document</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
