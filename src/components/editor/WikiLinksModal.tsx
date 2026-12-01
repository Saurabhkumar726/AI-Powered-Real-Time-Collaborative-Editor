// src/components/editor/WikiLinksModal.tsx
'use client'

import React, { useState, useEffect } from 'react'
import type { Editor } from '@tiptap/react'
import { Link2, X, Search, FileText, ArrowRight } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import type { Document } from '@/types'

interface Props {
  editor: Editor | null
  workspaceId: string
  currentDocumentId: string
  isOpen: boolean
  onClose: () => void
}

export default function WikiLinksModal({
  editor,
  workspaceId,
  currentDocumentId,
  isOpen,
  onClose,
}: Props) {
  const [documents, setDocuments] = useState<Document[]>([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(false)
  const supabase = createClient()

  useEffect(() => {
    if (!isOpen) return

    const fetchDocs = async () => {
      setLoading(true)
      const { data } = await supabase
        .from('documents')
        .select('*')
        .eq('workspace_id', workspaceId)
        .neq('id', currentDocumentId)
        .is('deleted_at', null)
        .order('updated_at', { ascending: false })

      if (data) setDocuments(data as Document[])
      setLoading(false)
    }

    fetchDocs()
  }, [workspaceId, currentDocumentId, isOpen])

  if (!isOpen) return null

  const filtered = documents.filter((d) =>
    d.title.toLowerCase().includes(search.toLowerCase())
  )

  const handleLink = async (targetDoc: Document) => {
    if (!editor) return

    // 1. Insert into document_links relation table
    await supabase.from('document_links').upsert(
      {
        source_document_id: currentDocumentId,
        target_document_id: targetDoc.id,
      },
      { onConflict: 'source_document_id,target_document_id' }
    )

    // 2. Insert formatted markdown link into editor
    const linkMarkup = ` [📄 ${targetDoc.title}](/workspace/${workspaceId}/document/${targetDoc.id}) `
    editor.chain().focus().insertContent(linkMarkup).run()
    onClose()
  }

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95 duration-150 flex flex-col max-h-[85vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <Link2 className="w-4 h-4 text-violet-600" />
            <h3 className="text-sm font-semibold text-gray-900">Insert Wiki Link</h3>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Search Input */}
        <div className="p-3 border-b border-gray-100 bg-gray-50/50">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-2.5" />
            <input
              type="text"
              autoFocus
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search document title to link..."
              className="w-full bg-white border border-gray-200 rounded-xl pl-9 pr-3 py-2 text-xs focus:ring-2 focus:ring-violet-500 outline-none"
            />
          </div>
        </div>

        {/* Results */}
        <div className="flex-1 overflow-y-auto p-3 space-y-1">
          {filtered.length === 0 ? (
            <div className="py-8 text-center text-xs text-gray-400">
              No matching documents found.
            </div>
          ) : (
            filtered.map((doc) => (
              <button
                key={doc.id}
                onClick={() => handleLink(doc)}
                className="w-full text-left p-2.5 rounded-xl hover:bg-violet-50 hover:text-violet-700 transition flex items-center justify-between group border border-transparent hover:border-violet-200"
              >
                <div className="flex items-center gap-2 truncate">
                  <FileText className="w-3.5 h-3.5 text-gray-400 group-hover:text-violet-600 shrink-0" />
                  <span className="text-xs font-medium text-gray-800 group-hover:text-violet-900 truncate">
                    {doc.title}
                  </span>
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-gray-300 group-hover:text-violet-500 group-hover:translate-x-0.5 transition-all shrink-0" />
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
