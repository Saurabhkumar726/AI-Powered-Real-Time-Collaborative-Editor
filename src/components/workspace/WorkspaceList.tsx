// src/components/workspace/WorkspaceList.tsx
'use client'

import React, { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  Users,
  ArrowRight,
  MoreVertical,
  Pencil,
  Trash2,
  Copy,
  Check,
  ExternalLink,
  FolderPlus,
  Loader2,
  X,
  AlertTriangle,
} from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { timeAgo } from '@/lib/utils'
import type { Workspace } from '@/types'

interface Props {
  workspaces: Workspace[]
  currentUserId?: string
}

function getInitial(name: string): string {
  if (!name) return 'W'
  const chars = Array.from(name.trim())
  return chars.length > 0 ? chars[0] : 'W'
}

export default function WorkspaceList({ workspaces: initialWorkspaces, currentUserId }: Props) {
  const [workspaces, setWorkspaces] = useState<Workspace[]>(initialWorkspaces)
  const [openMenuId, setOpenMenuId] = useState<string | null>(null)
  const [copiedId, setCopiedId] = useState<string | null>(null)

  // Rename / Edit Modal state
  const [editingWs, setEditingWs] = useState<Workspace | null>(null)
  const [editName, setEditName] = useState('')
  const [isSavingEdit, setIsSavingEdit] = useState(false)

  // Delete Confirmation Modal state
  const [deletingWs, setDeletingWs] = useState<Workspace | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')

  // Duplicating state
  const [isDuplicatingId, setIsDuplicatingId] = useState<string | null>(null)

  const menuRef = useRef<HTMLDivElement>(null)
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    setWorkspaces(initialWorkspaces)
  }, [initialWorkspaces])

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpenMenuId(null)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleCopyLink = (wsId: string, e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    const url = `${window.location.origin}/workspace/${wsId}`
    navigator.clipboard.writeText(url)
    setCopiedId(wsId)
    setTimeout(() => {
      setCopiedId(null)
      setOpenMenuId(null)
    }, 1000)
  }

  const handleOpenEdit = (ws: Workspace, e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setEditingWs(ws)
    setEditName(ws.name)
    setErrorMsg('')
    setOpenMenuId(null)
  }

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingWs || !editName.trim()) return
    setIsSavingEdit(true)
    setErrorMsg('')

    const newName = editName.trim()
    const newSlug =
      newName
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '') +
      '-' +
      Math.random().toString(36).slice(2, 6)

    const { error } = await supabase
      .from('workspaces')
      .update({ name: newName, slug: newSlug, updated_at: new Date().toISOString() })
      .eq('id', editingWs.id)

    if (error) {
      setErrorMsg(error.message || 'Failed to rename workspace')
    } else {
      setWorkspaces((prev) =>
        prev.map((w) => (w.id === editingWs.id ? { ...w, name: newName, slug: newSlug } : w))
      )
      setEditingWs(null)
      window.dispatchEvent(new CustomEvent('devcollab-workspaces-updated'))
      router.refresh()
    }
    setIsSavingEdit(false)
  }

  const handleDuplicate = async (ws: Workspace, e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDuplicatingId(ws.id)
    setOpenMenuId(null)

    const ownerId = currentUserId || ws.owner_id
    const newName = `${ws.name} (Copy)`
    const newSlug =
      newName
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '') +
      '-' +
      Math.random().toString(36).slice(2, 6)

    const { data, error } = await supabase
      .from('workspaces')
      .insert({
        name: newName,
        slug: newSlug,
        owner_id: ownerId,
      })
      .select()
      .single()

    if (!error && data) {
      setWorkspaces((prev) => [data as Workspace, ...prev])
      window.dispatchEvent(new CustomEvent('devcollab-workspaces-updated'))
      router.refresh()
    }
    setIsDuplicatingId(null)
  }

  const handleOpenDelete = (ws: Workspace, e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDeletingWs(ws)
    setErrorMsg('')
    setOpenMenuId(null)
  }

  const executeDeleteWorkspace = async () => {
    if (!deletingWs) return
    setIsDeleting(true)
    setErrorMsg('')

    const { error } = await supabase
      .from('workspaces')
      .delete()
      .eq('id', deletingWs.id)

    if (error) {
      console.error('Delete workspace error:', error)
      setErrorMsg(error.message || 'Failed to delete workspace. Only workspace owners can delete.')
    } else {
      setWorkspaces((prev) => prev.filter((w) => w.id !== deletingWs.id))
      setDeletingWs(null)
      window.dispatchEvent(new CustomEvent('devcollab-workspaces-updated'))
      router.refresh()
    }
    setIsDeleting(false)
  }

  if (workspaces.length === 0) {
    return (
      <div className="text-center py-16 bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800">
        <div className="w-16 h-16 bg-violet-50 dark:bg-violet-950/60 rounded-2xl flex items-center justify-center mx-auto mb-4">
          <Users className="w-8 h-8 text-violet-400" />
        </div>
        <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-200 mb-2">No workspaces yet</h3>
        <p className="text-gray-400 text-sm max-w-sm mx-auto">
          Create your first workspace to start collaborating with your team.
        </p>
      </div>
    )
  }

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {workspaces.map((ws) => {
          const isMenuOpen = openMenuId === ws.id
          const isOwner = !currentUserId || ws.owner_id === currentUserId

          return (
            <div
              key={ws.id}
              className="group relative bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-5 hover:border-violet-300 dark:hover:border-violet-700 hover:shadow-md transition-all"
            >
              <div className="flex items-start justify-between mb-4">
                <Link
                  href={`/workspace/${ws.id}`}
                  className="w-10 h-10 bg-gradient-to-br from-violet-500 to-purple-600 rounded-xl flex items-center justify-center text-white font-bold text-lg shadow-xs hover:scale-105 transition-transform"
                >
                  {getInitial(ws.name)}
                </Link>

                {/* Three-Dot Menu Button */}
                <div className="relative" ref={isMenuOpen ? menuRef : undefined}>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault()
                      e.stopPropagation()
                      setOpenMenuId(isMenuOpen ? null : ws.id)
                    }}
                    className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 transition"
                    title="Workspace options"
                  >
                    {isDuplicatingId === ws.id ? (
                      <Loader2 className="w-4 h-4 animate-spin text-violet-600" />
                    ) : (
                      <MoreVertical className="w-4 h-4" />
                    )}
                  </button>

                  {isMenuOpen && (
                    <div className="absolute right-0 mt-1.5 w-48 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl shadow-xl p-1.5 z-30 animate-in fade-in zoom-in-95 duration-100">
                      <Link
                        href={`/workspace/${ws.id}`}
                        className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-gray-700 dark:text-gray-200 hover:bg-violet-50 dark:hover:bg-violet-950/50 hover:text-violet-700 dark:hover:text-violet-300 rounded-lg transition"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>Open Workspace</span>
                      </Link>

                      {isOwner && (
                        <button
                          type="button"
                          onClick={(e) => handleOpenEdit(ws, e)}
                          className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-gray-700 dark:text-gray-200 hover:bg-violet-50 dark:hover:bg-violet-950/50 hover:text-violet-700 dark:hover:text-violet-300 rounded-lg transition text-left"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          <span>Rename / Edit</span>
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={(e) => handleCopyLink(ws.id, e)}
                        className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-gray-700 dark:text-gray-200 hover:bg-violet-50 dark:hover:bg-violet-950/50 hover:text-violet-700 dark:hover:text-violet-300 rounded-lg transition text-left"
                      >
                        {copiedId === ws.id ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-500" />
                            <span className="text-emerald-600 dark:text-emerald-400">Link Copied!</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            <span>Copy Link</span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={(e) => handleDuplicate(ws, e)}
                        className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-gray-700 dark:text-gray-200 hover:bg-violet-50 dark:hover:bg-violet-950/50 hover:text-violet-700 dark:hover:text-violet-300 rounded-lg transition text-left"
                      >
                        <FolderPlus className="w-3.5 h-3.5" />
                        <span>Duplicate Workspace</span>
                      </button>

                      {isOwner && (
                        <>
                          <div className="my-1 border-t border-gray-100 dark:border-gray-800" />
                          <button
                            type="button"
                            onClick={(e) => handleOpenDelete(ws, e)}
                            className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/50 rounded-lg transition text-left"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Delete Workspace</span>
                          </button>
                        </>
                      )}
                    </div>
                  )}
                </div>
              </div>

              <Link href={`/workspace/${ws.id}`} className="block">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold text-gray-900 dark:text-gray-100 group-hover:text-violet-600 dark:group-hover:text-violet-400 transition truncate">
                    {ws.name}
                  </h3>
                  <ArrowRight className="w-4 h-4 text-gray-300 dark:text-gray-600 group-hover:text-violet-500 group-hover:translate-x-1 transition-all shrink-0" />
                </div>
                <p className="text-xs text-gray-400 mt-1" suppressHydrationWarning>
                  {timeAgo(ws.created_at)}
                </p>
              </Link>
            </div>
          )
        })}
      </div>

      {/* Rename / Edit Workspace Modal */}
      {editingWs && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4 animate-in fade-in duration-100">
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl shadow-2xl w-full max-w-md p-6 animate-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-violet-100 dark:bg-violet-950/60 flex items-center justify-center">
                  <Pencil className="w-4 h-4 text-violet-600 dark:text-violet-400" />
                </div>
                <h3 className="text-base font-bold text-gray-900 dark:text-gray-100">
                  Rename Workspace
                </h3>
              </div>
              <button
                onClick={() => setEditingWs(null)}
                className="p-1 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 mb-1.5">
                  Workspace Name
                </label>
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  required
                  autoFocus
                  className="w-full px-3.5 py-2 text-sm border border-gray-200 dark:border-gray-700 rounded-xl bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:outline-hidden focus:ring-2 focus:ring-violet-500"
                />
              </div>

              {errorMsg && (
                <div className="p-2.5 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-xs text-red-600 dark:text-red-400">
                  {errorMsg}
                </div>
              )}

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingWs(null)}
                  className="px-4 py-1.5 text-xs font-medium text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSavingEdit || !editName.trim()}
                  className="flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold text-white bg-violet-600 hover:bg-violet-700 disabled:opacity-50 rounded-lg shadow-xs transition"
                >
                  {isSavingEdit && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>Save Changes</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Workspace Confirmation Card Modal */}
      {deletingWs && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4 animate-in fade-in duration-100">
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl shadow-2xl w-full max-w-md p-6 animate-in zoom-in-95 duration-150">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-red-100 dark:bg-red-950/60 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5 text-red-600 dark:text-red-400" />
              </div>
              <div className="flex-1">
                <h3 className="text-base font-bold text-gray-900 dark:text-gray-100">
                  Delete Workspace?
                </h3>
                <p className="mt-1 text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
                  Are you sure you want to delete{' '}
                  <span className="font-semibold text-gray-800 dark:text-gray-200">
                    "{deletingWs.name}"
                  </span>
                  ? All documents, comments, members, and version history inside this workspace will be permanently deleted. This action cannot be undone.
                </p>

                {errorMsg && (
                  <div className="mt-3 p-2.5 rounded-lg bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 text-xs text-red-600 dark:text-red-400">
                    {errorMsg}
                  </div>
                )}

                <div className="mt-6 flex items-center justify-end gap-2.5">
                  <button
                    type="button"
                    onClick={() => setDeletingWs(null)}
                    disabled={isDeleting}
                    className="px-3.5 py-1.5 text-xs font-medium text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={executeDeleteWorkspace}
                    disabled={isDeleting}
                    className="flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 disabled:opacity-50 rounded-lg shadow-xs transition"
                  >
                    {isDeleting ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Trash2 className="w-3.5 h-3.5" />
                    )}
                    <span>Delete Workspace</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
