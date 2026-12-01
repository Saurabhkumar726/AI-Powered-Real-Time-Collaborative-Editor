// src/components/editor/TagManager.tsx
'use client'

import React, { useState } from 'react'
import { Tag, Plus, X } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'

interface Props {
  documentId: string
  initialTags?: string[]
  canEdit?: boolean
}

export default function TagManager({
  documentId,
  initialTags = [],
  canEdit = true,
}: Props) {
  const [tags, setTags] = useState<string[]>(initialTags)
  const [isAdding, setIsAdding] = useState(false)
  const [newTag, setNewTag] = useState('')
  const supabase = createClient()

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault()
    const clean = newTag.trim().replace(/^#/, '').toLowerCase()
    if (!clean || tags.includes(clean)) {
      setIsAdding(false)
      setNewTag('')
      return
    }

    const updated = [...tags, clean]
    setTags(updated)
    setIsAdding(false)
    setNewTag('')

    await supabase.from('documents').update({ tags: updated }).eq('id', documentId)
  }

  const handleRemove = async (tagToRemove: string) => {
    if (!canEdit) return
    const updated = tags.filter((t) => t !== tagToRemove)
    setTags(updated)
    await supabase.from('documents').update({ tags: updated }).eq('id', documentId)
  }

  return (
    <div className="flex flex-wrap items-center gap-1.5 py-1">
      {tags.map((tag) => (
        <span
          key={tag}
          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium bg-violet-50 text-violet-700 border border-violet-200 dark:bg-violet-950/60 dark:text-violet-300 dark:border-violet-800"
        >
          <span>#{tag}</span>
          {canEdit && (
            <button
              onClick={() => handleRemove(tag)}
              className="text-violet-400 hover:text-violet-700 dark:hover:text-violet-200"
            >
              <X className="w-2.5 h-2.5" />
            </button>
          )}
        </span>
      ))}

      {canEdit && (
        isAdding ? (
          <form onSubmit={handleAdd} className="inline-flex items-center">
            <input
              type="text"
              autoFocus
              value={newTag}
              onChange={(e) => setNewTag(e.target.value)}
              onBlur={() => setIsAdding(false)}
              placeholder="tag-name..."
              className="text-[11px] border border-violet-300 rounded-md px-1.5 py-0.5 outline-none w-20 bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-200"
            />
          </form>
        ) : (
          <button
            onClick={() => setIsAdding(true)}
            className="inline-flex items-center gap-1 text-[11px] text-gray-400 hover:text-violet-600 px-1.5 py-0.5 rounded-md hover:bg-gray-100 dark:hover:bg-gray-800 transition"
          >
            <Plus className="w-3 h-3" />
            <span>Tag</span>
          </button>
        )
      )}
    </div>
  )
}
