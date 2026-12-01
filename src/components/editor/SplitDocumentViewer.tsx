// src/components/editor/SplitDocumentViewer.tsx
'use client'

import React, { useState, useEffect } from 'react'
import { Columns, X, FileText, Loader2, ArrowLeftRight, Copy, Check } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import type { Document } from '@/types'

interface Props {
  workspaceId: string
  currentDocumentId: string
  isOpen: boolean
  onClose: () => void
  onInsertToMain?: (text: string) => void
}

export default function SplitDocumentViewer({
  workspaceId,
  currentDocumentId,
  isOpen,
  onClose,
  onInsertToMain,
}: Props) {
  const [documents, setDocuments] = useState<Document[]>([])
  const [selectedDocId, setSelectedDocId] = useState<string>('')
  const [selectedDoc, setSelectedDoc] = useState<Document | null>(null)
  const [loading, setLoading] = useState(false)
  const [copied, setCopied] = useState(false)
  const supabase = createClient()

  // Load other workspace documents
  useEffect(() => {
    if (!isOpen) return

    const loadDocs = async () => {
      const { data } = await supabase
        .from('documents')
        .select('*')
        .eq('workspace_id', workspaceId)
        .neq('id', currentDocumentId)
        .is('deleted_at', null)
        .order('updated_at', { ascending: false })

      if (data && data.length > 0) {
        setDocuments(data as Document[])
        setSelectedDocId(data[0].id)
        setSelectedDoc(data[0] as Document)
      }
    }

    loadDocs()
  }, [workspaceId, currentDocumentId, isOpen])

  const handleSelect = async (docId: string) => {
    setSelectedDocId(docId)
    setLoading(true)
    const { data } = await supabase
      .from('documents')
      .select('*')
      .eq('id', docId)
      .single()

    if (data) setSelectedDoc(data as Document)
    setLoading(false)
  }

  const handleCopy = () => {
    if (!selectedDoc?.content) return
    navigator.clipboard.writeText(selectedDoc.content)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  if (!isOpen) return null

  return (
    <div className="w-full lg:w-1/2 border-l border-gray-200 dark:border-gray-800 bg-gray-50/70 dark:bg-gray-900/60 flex flex-col h-full animate-in slide-in-from-right-10 duration-200 overflow-hidden">
      {/* Top Bar */}
      <div className="h-12 border-b border-gray-200 dark:border-gray-800 bg-white/90 dark:bg-gray-900/90 px-4 flex items-center justify-between gap-3 backdrop-blur-xs">
        <div className="flex items-center gap-2 min-w-0 flex-1">
          <Columns className="w-4 h-4 text-violet-600 shrink-0" />
          <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider shrink-0">
            Split View:
          </span>
          <select
            value={selectedDocId}
            onChange={(e) => handleSelect(e.target.value)}
            className="flex-1 max-w-xs text-xs font-semibold bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg px-2.5 py-1 text-gray-800 dark:text-gray-200 outline-none truncate"
          >
            {documents.length === 0 && <option>No other documents</option>}
            {documents.map((d) => (
              <option key={d.id} value={d.id}>
                {d.title}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {selectedDoc?.content && (
            <>
              <button
                onClick={handleCopy}
                title="Copy reference text"
                className="p-1.5 rounded-lg text-gray-500 hover:text-gray-900 hover:bg-gray-100 dark:hover:bg-gray-800 transition text-xs font-medium flex items-center gap-1"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
              </button>

              {onInsertToMain && (
                <button
                  onClick={() => onInsertToMain(selectedDoc.content || '')}
                  title="Insert reference content into current editor"
                  className="p-1.5 rounded-lg text-violet-600 hover:bg-violet-50 dark:hover:bg-violet-950 transition text-xs font-semibold flex items-center gap-1"
                >
                  <ArrowLeftRight className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Insert</span>
                </button>
              )}
            </>
          )}

          <button
            onClick={onClose}
            title="Close Split View"
            className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-6 md:p-8">
        {loading ? (
          <div className="flex items-center justify-center py-20 text-xs text-gray-400 gap-2">
            <Loader2 className="w-4 h-4 animate-spin text-violet-600" />
            Loading reference document...
          </div>
        ) : !selectedDoc ? (
          <div className="text-center py-20 text-xs text-gray-400">
            No document selected
          </div>
        ) : (
          <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-100 dark:border-gray-800 p-6 md:p-8 shadow-xs">
            <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-4 pb-2 border-b border-gray-100 dark:border-gray-800">
              {selectedDoc.title}
            </h2>
            <div className="prose prose-violet max-w-none text-xs text-gray-700 dark:text-gray-300 whitespace-pre-wrap leading-relaxed font-sans">
              {selectedDoc.content || 'This document has no content.'}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
