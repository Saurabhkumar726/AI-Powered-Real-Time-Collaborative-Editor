// src/components/editor/VersionHistory.tsx
'use client'

import React, { useEffect, useState, useMemo } from 'react'
import { createClient } from '@/lib/supabase/client'
import { History, X, RotateCcw, Clock, Loader2, GitCompare, Eye, FileText } from 'lucide-react'
import { formatDate, timeAgo } from '@/lib/utils'
import type { DocumentVersion } from '@/types'

interface Props {
  documentId: string
  isOpen: boolean
  onClose: () => void
  onRestore: (content: string) => void
  currentContent?: string
}

interface DiffLine {
  type: 'added' | 'removed' | 'unchanged'
  text: string
}

function computeLineDiff(oldText: string, newText: string): DiffLine[] {
  const oldLines = oldText.split('\n')
  const newLines = newText.split('\n')
  const diff: DiffLine[] = []

  let i = 0
  let j = 0

  while (i < oldLines.length || j < newLines.length) {
    if (i < oldLines.length && j < newLines.length) {
      if (oldLines[i] === newLines[j]) {
        diff.push({ type: 'unchanged', text: oldLines[i] })
        i++
        j++
      } else {
        // Look ahead
        if (newLines.slice(j).includes(oldLines[i])) {
          diff.push({ type: 'added', text: newLines[j] })
          j++
        } else if (oldLines.slice(i).includes(newLines[j])) {
          diff.push({ type: 'removed', text: oldLines[i] })
          i++
        } else {
          diff.push({ type: 'removed', text: oldLines[i] })
          diff.push({ type: 'added', text: newLines[j] })
          i++
          j++
        }
      }
    } else if (i < oldLines.length) {
      diff.push({ type: 'removed', text: oldLines[i] })
      i++
    } else if (j < newLines.length) {
      diff.push({ type: 'added', text: newLines[j] })
      j++
    }
  }

  return diff.slice(0, 150) // Keep preview performant
}

export default function VersionHistory({
  documentId,
  isOpen,
  onClose,
  onRestore,
  currentContent = '',
}: Props) {
  const [versions, setVersions] = useState<DocumentVersion[]>([])
  const [loading, setLoading] = useState(false)
  const [selectedVersion, setSelectedVersion] = useState<DocumentVersion | null>(null)
  const [viewMode, setViewMode] = useState<'content' | 'diff'>('diff')
  const supabase = createClient()

  useEffect(() => {
    if (!isOpen) return

    async function fetchVersions() {
      setLoading(true)
      const { data, error } = await supabase
        .from('document_versions')
        .select('*, profiles(display_name, avatar_url)')
        .eq('document_id', documentId)
        .order('version_number', { ascending: false })

      if (!error && data) {
        setVersions(data as unknown as DocumentVersion[])
        if (data.length > 0) setSelectedVersion(data[0] as unknown as DocumentVersion)
      }
      setLoading(false)
    }

    fetchVersions()
  }, [documentId, isOpen])

  const diffLines = useMemo(() => {
    if (!selectedVersion) return []
    return computeLineDiff(selectedVersion.content, currentContent)
  }, [selectedVersion, currentContent])

  if (!isOpen) return null

  return (
    <div className="fixed inset-y-0 right-0 w-96 md:w-[420px] bg-white border-l border-gray-200 shadow-2xl flex flex-col z-30 animate-in slide-in-from-right duration-200">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-100 bg-gray-50/70">
        <div className="flex items-center gap-2">
          <History className="w-5 h-5 text-violet-600" />
          <h3 className="font-semibold text-gray-800 text-sm">Version History & Diff</h3>
        </div>
        <button
          onClick={onClose}
          className="text-gray-400 hover:text-gray-600 p-1 rounded-md transition"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Mode switch */}
      <div className="flex items-center justify-between px-4 py-2 bg-gray-100/70 border-b border-gray-200 text-xs">
        <span className="font-medium text-gray-500">Inspection Mode:</span>
        <div className="flex bg-white rounded-lg p-0.5 border border-gray-200">
          <button
            onClick={() => setViewMode('diff')}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-md transition ${
              viewMode === 'diff'
                ? 'bg-violet-600 text-white font-semibold'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <GitCompare className="w-3.5 h-3.5" />
            <span>Visual Diff</span>
          </button>
          <button
            onClick={() => setViewMode('content')}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-md transition ${
              viewMode === 'content'
                ? 'bg-violet-600 text-white font-semibold'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Raw Text</span>
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {loading ? (
          <div className="flex items-center justify-center py-12 text-gray-400 text-sm gap-2">
            <Loader2 className="w-4 h-4 animate-spin text-violet-600" />
            Loading versions...
          </div>
        ) : versions.length === 0 ? (
          <div className="text-center py-12 text-gray-400 text-sm">
            <Clock className="w-8 h-8 mx-auto mb-2 opacity-40 text-violet-400" />
            <p>No saved versions yet.</p>
            <p className="text-xs text-gray-400 mt-1">
              Click &quot;Save&quot; in the toolbar to create a snapshot.
            </p>
          </div>
        ) : (
          versions.map((ver) => {
            const isSelected = selectedVersion?.id === ver.id
            const author = ver.profiles?.display_name || 'Collaborator'

            return (
              <div
                key={ver.id}
                onClick={() => setSelectedVersion(ver)}
                className={`p-3.5 rounded-xl border text-sm transition cursor-pointer ${
                  isSelected
                    ? 'border-violet-300 bg-violet-50/40 shadow-xs'
                    : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="font-semibold text-gray-800">
                    Version {ver.version_number}
                  </span>
                  <span className="text-xs text-gray-400">
                    {timeAgo(ver.created_at)}
                  </span>
                </div>
                <p className="text-xs text-gray-500 mb-2 truncate">
                  Saved by {author} · {formatDate(ver.created_at)}
                </p>

                {isSelected ? (
                  viewMode === 'diff' ? (
                    <div className="bg-gray-900 rounded-lg p-2.5 text-[11px] font-mono max-h-48 overflow-y-auto space-y-0.5">
                      <div className="text-gray-400 pb-1 mb-1 border-b border-gray-800 text-[10px]">
                        Diff vs Current (green = added, red = removed):
                      </div>
                      {diffLines.length === 0 ? (
                        <div className="text-gray-400 italic">No differences from current</div>
                      ) : (
                        diffLines.map((line, idx) => (
                          <div
                            key={idx}
                            className={`px-1 rounded-xs truncate ${
                              line.type === 'added'
                                ? 'bg-emerald-950 text-emerald-300'
                                : line.type === 'removed'
                                ? 'bg-red-950 text-red-300 line-through opacity-80'
                                : 'text-gray-400'
                            }`}
                          >
                            <span className="mr-1 select-none font-bold">
                              {line.type === 'added' ? '+' : line.type === 'removed' ? '-' : ' '}
                            </span>
                            {line.text || ' '}
                          </div>
                        ))
                      )}
                    </div>
                  ) : (
                    <div className="bg-white border border-gray-200 rounded-lg p-2.5 text-xs text-gray-600 line-clamp-4 font-mono">
                      {ver.content || '(Empty snapshot)'}
                    </div>
                  )
                ) : (
                  <div className="bg-white border border-gray-100 rounded-md p-2 text-xs text-gray-500 truncate font-mono">
                    {ver.content.slice(0, 100) || '(Empty version)'}
                  </div>
                )}

                {isSelected && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      if (
                        confirm(
                          `Restore version ${ver.version_number}? Current changes will be overwritten.`
                        )
                      ) {
                        onRestore(ver.content)
                      }
                    }}
                    className="mt-2.5 w-full flex items-center justify-center gap-1.5 py-1.5 bg-violet-600 hover:bg-violet-700 text-white rounded-lg text-xs font-semibold transition shadow-xs"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Restore this version
                  </button>
                )}
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}
