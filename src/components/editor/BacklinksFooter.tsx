// src/components/editor/BacklinksFooter.tsx
'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import { Link2, FileText, ArrowRight } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'

interface Props {
  documentId: string
  workspaceId: string
}

export default function BacklinksFooter({ documentId, workspaceId }: Props) {
  const [backlinks, setBacklinks] = useState<any[]>([])
  const supabase = createClient()

  useEffect(() => {
    const fetchBacklinks = async () => {
      const { data } = await supabase
        .from('document_links')
        .select('source_document_id, documents!document_links_source_document_id_fkey(id, title)')
        .eq('target_document_id', documentId)

      if (data) {
        setBacklinks(data.map((d: any) => d.documents).filter(Boolean))
      }
    }

    fetchBacklinks()
  }, [documentId])

  if (backlinks.length === 0) return null

  return (
    <div className="no-print max-w-3xl mx-auto mt-6 pt-6 border-t border-gray-200 dark:border-gray-800">
      <div className="flex items-center gap-1.5 text-xs font-semibold text-gray-500 mb-3">
        <Link2 className="w-3.5 h-3.5 text-violet-600" />
        <span>Referenced in {backlinks.length} other document{backlinks.length !== 1 ? 's' : ''}:</span>
      </div>

      <div className="flex flex-wrap gap-2">
        {backlinks.map((doc) => (
          <Link
            key={doc.id}
            href={`/workspace/${workspaceId}/document/${doc.id}`}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-xs text-gray-700 dark:text-gray-300 hover:border-violet-300 hover:text-violet-600 transition shadow-2xs group"
          >
            <FileText className="w-3 h-3 text-gray-400 group-hover:text-violet-500" />
            <span className="font-medium truncate max-w-[200px]">{doc.title}</span>
            <ArrowRight className="w-2.5 h-2.5 text-gray-300 group-hover:text-violet-500" />
          </Link>
        ))}
      </div>
    </div>
  )
}
