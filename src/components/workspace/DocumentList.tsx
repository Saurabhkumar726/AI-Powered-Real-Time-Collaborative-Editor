// src/components/workspace/DocumentList.tsx
'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  FileText,
  Clock,
  ArrowRight,
  Trash2,
  RotateCcw,
  AlertTriangle,
  Archive,
  Layers,
  X,
  Loader2,
} from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { timeAgo } from '@/lib/utils'

interface Document {
  id: string
  title: string
  created_at: string
  updated_at: string
  deleted_at?: string | null
  is_archived?: boolean | null
  created_by?: string
}

interface Props {
  documents: Document[]
  workspaceId: string
  currentUserId: string
  userRole: 'owner' | 'editor' | 'viewer'
}

export default function DocumentList({
  documents: initialDocs,
  workspaceId,
  currentUserId,
  userRole,
}: Props) {
  const [documents, setDocuments] = useState(initialDocs)
  const [activeTab, setActiveTab] = useState<'active' | 'trash'>('active')
  const [isProcessing, setIsProcessing] = useState<string | null>(null)
  const [confirmDeleteDoc, setConfirmDeleteDoc] = useState<Document | null>(null)
  const [isPermanent, setIsPermanent] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')
  const supabase = createClient()

  const activeDocuments = documents.filter((d) => !d.deleted_at && !d.is_archived)
  const trashDocuments = documents.filter((d) => Boolean(d.deleted_at) || Boolean(d.is_archived))

  // Soft Delete (move to Trash) using deleted_at, or is_archived fallback so it always goes to Trash
  const executeSoftDelete = async (docId: string) => {
    setIsProcessing(docId)
    setErrorMsg('')
    const now = new Date().toISOString()

    const { error } = await supabase
      .from('documents')
      .update({ deleted_at: now })
      .eq('id', docId)

    if (error) {
      console.warn('deleted_at unavailable, using is_archived fallback for Trash:', error.message)
      const { error: archiveError } = await supabase
        .from('documents')
        .update({ is_archived: true })
        .eq('id', docId)

      if (archiveError) {
        console.error('Archive/Trash error:', archiveError)
        setErrorMsg(archiveError.message || 'Failed to move document to Trash')
      } else {
        setDocuments((prev) =>
          prev.map((d) => (d.id === docId ? { ...d, is_archived: true } : d))
        )
        setConfirmDeleteDoc(null)
      }
    } else {
      setDocuments((prev) =>
        prev.map((d) => (d.id === docId ? { ...d, deleted_at: now } : d))
      )
      setConfirmDeleteDoc(null)
    }
    setIsProcessing(null)
  }

  // Restore from Trash
  const handleRestore = async (docId: string, e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsProcessing(docId)

    const targetDoc = documents.find((d) => d.id === docId)
    let restoreError: any = null

    if (targetDoc?.deleted_at) {
      const { error } = await supabase
        .from('documents')
        .update({ deleted_at: null })
        .eq('id', docId)
      restoreError = error
    }

    if (!targetDoc?.deleted_at || restoreError) {
      const { error } = await supabase
        .from('documents')
        .update({ is_archived: false })
        .eq('id', docId)
      restoreError = error
    }

    if (!restoreError) {
      setDocuments((prev) =>
        prev.map((d) =>
          d.id === docId ? { ...d, deleted_at: null, is_archived: false } : d
        )
      )
    } else {
      console.error('Restore error:', restoreError)
    }
    setIsProcessing(null)
  }

  // Permanent Delete
  const executePermanentDelete = async (docId: string) => {
    setIsProcessing(docId)
    setErrorMsg('')

    const { error } = await supabase.from('documents').delete().eq('id', docId)
    if (error) {
      console.error('Permanent delete error:', error)
      setErrorMsg(error.message || 'Failed to permanently delete document')
    } else {
      setDocuments((prev) => prev.filter((d) => d.id !== docId))
      setConfirmDeleteDoc(null)
    }
    setIsProcessing(null)
  }

  const openDeleteModal = (doc: Document, permanent: boolean, e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setConfirmDeleteDoc(doc)
    setIsPermanent(permanent)
    setErrorMsg('')
  }

  const currentList = activeTab === 'active' ? activeDocuments : trashDocuments

  return (
    <div className="space-y-4">
      {/* Tabs */}
      <div className="flex items-center justify-between border-b border-gray-200 dark:border-gray-800 pb-2">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab('active')}
            className={`flex items-center gap-2 px-3 py-1.5 text-xs font-semibold rounded-lg transition ${
              activeTab === 'active'
                ? 'bg-violet-100 dark:bg-violet-950/60 text-violet-700 dark:text-violet-300'
                : 'text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100 hover:bg-gray-100 dark:hover:bg-gray-800'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Active Documents ({activeDocuments.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('trash')}
            className={`flex items-center gap-2 px-3 py-1.5 text-xs font-semibold rounded-lg transition ${
              activeTab === 'trash'
                ? 'bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300 border border-red-200 dark:border-red-900/60'
                : 'text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100 hover:bg-gray-100 dark:hover:bg-gray-800'
            }`}
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Trash ({trashDocuments.length})</span>
          </button>
        </div>
      </div>

      {currentList.length === 0 ? (
        <div className="text-center py-16 bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800">
          <div className="w-14 h-14 bg-gray-50 dark:bg-gray-800 rounded-2xl flex items-center justify-center mx-auto mb-3">
            {activeTab === 'active' ? (
              <FileText className="w-7 h-7 text-gray-300 dark:text-gray-600" />
            ) : (
              <Archive className="w-7 h-7 text-gray-300 dark:text-gray-600" />
            )}
          </div>
          <h3 className="text-base font-semibold text-gray-700 dark:text-gray-200 mb-1">
            {activeTab === 'active' ? 'No active documents yet' : 'Trash is empty'}
          </h3>
          <p className="text-gray-400 text-xs">
            {activeTab === 'active'
              ? 'Create your first document using the button above to get started.'
              : 'Deleted documents will appear here for recovery.'}
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {currentList.map((doc) => {
            const isTrashed = Boolean(doc.deleted_at) || Boolean(doc.is_archived)
            return (
              <div
                key={doc.id}
                className={`group flex items-center gap-4 bg-white dark:bg-gray-900 rounded-xl border px-5 py-4 transition-all ${
                  isTrashed
                    ? 'border-gray-200 dark:border-gray-800 bg-gray-50/70 dark:bg-gray-900/60 opacity-80'
                    : 'border-gray-200 dark:border-gray-800 hover:border-violet-300 dark:hover:border-violet-700 hover:shadow-xs'
                }`}
              >
                <div
                  className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                    isTrashed ? 'bg-gray-100 dark:bg-gray-800' : 'bg-violet-50 dark:bg-violet-950/60'
                  }`}
                >
                  <FileText
                    className={`w-4 h-4 ${isTrashed ? 'text-gray-400' : 'text-violet-600 dark:text-violet-400'}`}
                  />
                </div>

                <div className="flex-1 min-w-0">
                  {isTrashed ? (
                    <span className="font-medium text-gray-600 dark:text-gray-400 line-through truncate block">
                      {doc.title}
                    </span>
                  ) : (
                    <Link
                      href={`/workspace/${workspaceId}/document/${doc.id}`}
                      className="font-medium text-gray-900 dark:text-gray-100 hover:text-violet-600 dark:hover:text-violet-400 truncate block transition"
                    >
                      {doc.title}
                    </Link>
                  )}
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <Clock className="w-3 h-3 text-gray-400" />
                    <span className="text-xs text-gray-400" suppressHydrationWarning>
                      {doc.deleted_at
                        ? `Deleted ${timeAgo(doc.deleted_at)}`
                        : doc.is_archived
                          ? `Moved to trash · Updated ${timeAgo(doc.updated_at)}`
                          : `Updated ${timeAgo(doc.updated_at)}`}
                    </span>
                  </div>
                </div>

              {/* Action buttons */}
              <div className="flex items-center gap-2">
                {activeTab === 'active' ? (
                  <>
                    {(userRole === 'owner' || !doc.created_by || doc.created_by === currentUserId) && (
                      <button
                        onClick={(e) => openDeleteModal(doc, false, e)}
                        disabled={isProcessing === doc.id}
                        className="p-1.5 rounded-lg bg-red-50/80 hover:bg-red-100 dark:bg-red-950/40 dark:hover:bg-red-900/60 text-red-500 hover:text-red-700 transition"
                        title="Move to trash"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                    <Link
                      href={`/workspace/${workspaceId}/document/${doc.id}`}
                      className="p-1.5 text-gray-300 dark:text-gray-600 group-hover:text-violet-500 group-hover:translate-x-1 transition-all"
                    >
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </>
                ) : (
                  <div className="flex items-center gap-2">
                    <button
                      onClick={(e) => handleRestore(doc.id, e)}
                      disabled={isProcessing === doc.id}
                      className="flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-emerald-700 bg-emerald-50 dark:bg-emerald-950/40 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 border border-emerald-200 dark:border-emerald-800 rounded-lg transition"
                      title="Restore document"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>Restore</span>
                    </button>
                    {(userRole === 'owner' || !doc.created_by || doc.created_by === currentUserId) && (
                      <button
                        onClick={(e) => openDeleteModal(doc, true, e)}
                        disabled={isProcessing === doc.id}
                        className="flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-red-600 bg-red-50 dark:bg-red-950/40 hover:bg-red-100 dark:hover:bg-red-900/60 border border-red-200 dark:border-red-900 rounded-lg transition"
                        title="Delete permanently"
                      >
                        <AlertTriangle className="w-3 h-3" />
                        <span>Delete Forever</span>
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
            )
          })}
        </div>
      )}

      {/* Confirmation Delete Card Modal */}
      {confirmDeleteDoc && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4 animate-in fade-in duration-100">
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl shadow-2xl w-full max-w-md p-6 overflow-hidden animate-in zoom-in-95 duration-150">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-red-100 dark:bg-red-950/60 flex items-center justify-center shrink-0">
                <Trash2 className="w-5 h-5 text-red-600 dark:text-red-400" />
              </div>
              <div className="flex-1">
                <h3 className="text-base font-bold text-gray-900 dark:text-gray-100">
                  {isPermanent ? 'Permanently Delete Document?' : 'Move Document to Trash?'}
                </h3>
                <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                  {isPermanent ? (
                    <>
                      Are you sure you want to delete <span className="font-semibold text-gray-800 dark:text-gray-200">"{confirmDeleteDoc.title}"</span>? This will permanently erase all text, versions, comments, and links. This action <span className="font-semibold text-red-600">cannot be undone</span>.
                    </>
                  ) : (
                    <>
                      Move <span className="font-semibold text-gray-800 dark:text-gray-200">"{confirmDeleteDoc.title}"</span> to the trash? You can recover it anytime from the Trash tab.
                    </>
                  )}
                </p>

                {errorMsg && (
                  <div className="mt-3 p-2.5 rounded-lg bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 text-xs text-red-600 dark:text-red-400">
                    {errorMsg}
                  </div>
                )}

                <div className="mt-6 flex items-center justify-end gap-2.5">
                  <button
                    onClick={() => setConfirmDeleteDoc(null)}
                    disabled={Boolean(isProcessing)}
                    className="px-3.5 py-1.5 text-xs font-medium text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() =>
                      isPermanent
                        ? executePermanentDelete(confirmDeleteDoc.id)
                        : executeSoftDelete(confirmDeleteDoc.id)
                    }
                    disabled={Boolean(isProcessing)}
                    className="flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 disabled:opacity-50 rounded-lg shadow-xs transition"
                  >
                    {isProcessing ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Trash2 className="w-3.5 h-3.5" />
                    )}
                    <span>{isPermanent ? 'Delete Forever' : 'Move to Trash'}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
