// src/components/editor/CommentsSidebar.tsx
'use client'

import React, { useState, useEffect } from 'react'
import { MessageSquare, Send, Check, X, Trash2, CheckCircle2 } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { timeAgo } from '@/lib/utils'

export interface CommentItem {
  id: string
  document_id: string
  user_id: string
  author_name: string
  author_avatar?: string
  content: string
  selected_text?: string
  resolved: boolean
  created_at: string
}

interface Props {
  documentId: string
  isOpen: boolean
  onClose: () => void
  currentUser: { id: string; name: string; avatarUrl?: string }
  selectedText?: string
}

export default function CommentsSidebar({
  documentId,
  isOpen,
  onClose,
  currentUser,
  selectedText,
}: Props) {
  const [comments, setComments] = useState<CommentItem[]>([])
  const [newComment, setNewComment] = useState('')
  const [loading, setLoading] = useState(false)
  const supabase = createClient()

  // Load existing comments & subscribe to Realtime updates
  useEffect(() => {
    if (!isOpen) return

    const fetchComments = async () => {
      const { data } = await supabase
        .from('document_comments')
        .select('*')
        .eq('document_id', documentId)
        .order('created_at', { ascending: true })

      if (data) setComments(data as CommentItem[])
    }

    fetchComments()

    // Realtime subscription
    const channel = supabase
      .channel(`comments-${documentId}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'document_comments', filter: `document_id=eq.${documentId}` },
        () => {
          fetchComments()
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [documentId, isOpen])

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newComment.trim() || loading) return

    setLoading(true)
    const { error } = await supabase.from('document_comments').insert({
      document_id: documentId,
      user_id: currentUser.id,
      author_name: currentUser.name,
      author_avatar: currentUser.avatarUrl,
      content: newComment.trim(),
      selected_text: selectedText || null,
      resolved: false,
    })

    if (!error) {
      setNewComment('')
      // Optimistic update
      const fakeComment: CommentItem = {
        id: Date.now().toString(),
        document_id: documentId,
        user_id: currentUser.id,
        author_name: currentUser.name,
        author_avatar: currentUser.avatarUrl,
        content: newComment.trim(),
        selected_text: selectedText || undefined,
        resolved: false,
        created_at: new Date().toISOString(),
      }
      setComments((prev) => [...prev, fakeComment])
    }
    setLoading(false)
  }

  const handleToggleResolved = async (commentId: string, currentResolved: boolean) => {
    await supabase
      .from('document_comments')
      .update({ resolved: !currentResolved })
      .eq('id', commentId)

    setComments((prev) =>
      prev.map((c) => (c.id === commentId ? { ...c, resolved: !currentResolved } : c))
    )
  }

  const handleDeleteComment = async (commentId: string) => {
    await supabase.from('document_comments').delete().eq('id', commentId)
    setComments((prev) => prev.filter((c) => c.id !== commentId))
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-y-0 right-0 w-88 bg-white dark:bg-gray-900 border-l border-gray-200 dark:border-gray-800 shadow-2xl flex flex-col z-30 animate-in slide-in-from-right duration-150">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-100 dark:border-gray-800 bg-gray-50/70 dark:bg-gray-800/40">
        <div className="flex items-center gap-2">
          <MessageSquare className="w-4 h-4 text-violet-600 dark:text-violet-400" />
          <h3 className="font-semibold text-gray-800 dark:text-gray-100 text-sm">
            Comments & Discussions
          </h3>
        </div>
        <button
          onClick={onClose}
          className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 p-1 rounded-md transition"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Selected text context badge */}
      {selectedText && (
        <div className="px-4 py-2 bg-violet-50/60 dark:bg-violet-950/40 border-b border-violet-100 dark:border-violet-900/40 text-xs text-violet-800 dark:text-violet-200">
          <span className="font-semibold text-[10px] uppercase tracking-wider block text-violet-500">
            Commenting on:
          </span>
          <p className="line-clamp-2 italic mt-0.5">&quot;{selectedText}&quot;</p>
        </div>
      )}

      {/* Comments List */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {comments.length === 0 ? (
          <div className="text-center py-12 text-gray-400 text-sm">
            <MessageSquare className="w-8 h-8 mx-auto mb-2 opacity-30 text-violet-400" />
            <p className="font-medium text-gray-600 dark:text-gray-300">No comments yet</p>
            <p className="text-xs text-gray-400 mt-1">
              Highlight text or type a comment below to start a thread with collaborators.
            </p>
          </div>
        ) : (
          comments.map((c) => (
            <div
              key={c.id}
              className={`p-3 rounded-xl border text-xs transition ${
                c.resolved
                  ? 'bg-gray-50 dark:bg-gray-800/30 border-gray-100 dark:border-gray-800 opacity-60'
                  : 'bg-white dark:bg-gray-850 border-gray-200 dark:border-gray-800 shadow-xs'
              }`}
            >
              <div className="flex items-center justify-between mb-1.5">
                <span className="font-semibold text-gray-800 dark:text-gray-200">
                  {c.author_name}
                </span>
                <span className="text-[10px] text-gray-400" suppressHydrationWarning>
                  {timeAgo(c.created_at)}
                </span>
              </div>

              {c.selected_text && (
                <div className="border-l-2 border-violet-400 pl-2 my-1 text-[11px] text-gray-500 dark:text-gray-400 italic line-clamp-2">
                  &quot;{c.selected_text}&quot;
                </div>
              )}

              <p className="text-gray-700 dark:text-gray-300 whitespace-pre-wrap leading-relaxed mt-1">
                {c.content}
              </p>

              <div className="flex items-center justify-between mt-2.5 pt-2 border-t border-gray-100 dark:border-gray-800 text-[11px]">
                <button
                  type="button"
                  onClick={() => handleToggleResolved(c.id, c.resolved)}
                  className={`flex items-center gap-1 font-medium transition ${
                    c.resolved
                      ? 'text-gray-400 hover:text-gray-600'
                      : 'text-emerald-600 hover:text-emerald-700'
                  }`}
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>{c.resolved ? 'Reopen' : 'Resolve'}</span>
                </button>

                {c.user_id === currentUser.id && (
                  <button
                    type="button"
                    onClick={() => handleDeleteComment(c.id)}
                    className="text-gray-400 hover:text-red-500 transition p-1 rounded"
                    title="Delete comment"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* New Comment Input */}
      <form onSubmit={handleAddComment} className="p-3 border-t border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900">
        <div className="flex items-center gap-2 border border-gray-200 dark:border-gray-700 rounded-xl p-1.5 focus-within:ring-2 focus-within:ring-violet-500/20 focus-within:border-violet-500 transition">
          <input
            type="text"
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            placeholder="Add a comment..."
            className="flex-1 bg-transparent px-2 py-1 text-xs text-gray-800 dark:text-gray-200 placeholder:text-gray-400 focus:outline-hidden"
          />
          <button
            type="submit"
            disabled={loading || !newComment.trim()}
            className="p-1.5 bg-violet-600 hover:bg-violet-700 text-white rounded-lg transition disabled:opacity-40 shadow-xs"
          >
            <Send className="w-3.5 h-3.5" />
          </button>
        </div>
      </form>
    </div>
  )
}
