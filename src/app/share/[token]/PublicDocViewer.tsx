// src/app/share/[token]/PublicDocViewer.tsx
'use client'

import React, { useState } from 'react'
import { FileText, Clock, Globe, Lock, KeyRound, ArrowRight, ShieldAlert } from 'lucide-react'
import { formatDate } from '@/lib/utils'

interface Props {
  document: {
    id: string
    title: string
    content: string
    updated_at: string
    share_password?: string | null
    profiles?: {
      display_name: string
      avatar_url?: string
    } | null
  }
}

export default function PublicDocViewer({ document }: Props) {
  const [passwordInput, setPasswordInput] = useState('')
  const [isUnlocked, setIsUnlocked] = useState(!document.share_password)
  const [error, setError] = useState(false)

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault()
    if (passwordInput === document.share_password) {
      setIsUnlocked(true)
      setError(false)
    } else {
      setError(true)
    }
  }

  const words = document.content ? document.content.trim().split(/\s+/).length : 0
  const readingTime = Math.max(1, Math.ceil(words / 200))

  if (!isUnlocked) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-xl max-w-sm w-full p-8 text-center border border-gray-100">
          <div className="w-12 h-12 bg-violet-50 rounded-2xl flex items-center justify-center mx-auto mb-4 text-violet-600">
            <Lock className="w-6 h-6" />
          </div>
          <h2 className="text-lg font-bold text-gray-900 mb-1">Protected Document</h2>
          <p className="text-xs text-gray-500 mb-6">
            The author has set a password to view &quot;{document.title}&quot;.
          </p>

          <form onSubmit={handleUnlock} className="space-y-4">
            {error && (
              <div className="bg-red-50 text-red-600 text-xs px-3 py-2 rounded-lg border border-red-200">
                Incorrect passcode. Please try again.
              </div>
            )}
            <div>
              <input
                type="password"
                required
                autoFocus
                placeholder="Enter password..."
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                className="w-full text-xs border border-gray-200 rounded-xl px-3.5 py-2.5 focus:ring-2 focus:ring-violet-500 outline-none"
              />
            </div>
            <button
              type="submit"
              className="w-full flex items-center justify-center gap-2 bg-violet-600 hover:bg-violet-700 text-white py-2.5 rounded-xl text-xs font-semibold transition"
            >
              <span>Unlock Document</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50/60 text-gray-900 py-10 px-4">
      <div className="max-w-3xl mx-auto">
        {/* Top Header */}
        <div className="flex items-center justify-between pb-6 mb-8 border-b border-gray-200">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-violet-600 flex items-center justify-center text-white">
              <FileText className="w-4 h-4" />
            </div>
            <span className="font-bold text-gray-900 text-lg">DevCollab</span>
          </div>

          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-medium border border-emerald-200">
            <Globe className="w-3.5 h-3.5 text-emerald-600" />
            <span>Public Document</span>
          </div>
        </div>

        {/* Document Card */}
        <div className="bg-white rounded-2xl shadow-xs border border-gray-100 p-8 md:p-14">
          <h1 className="text-3xl font-bold text-gray-900 mb-3">{document.title}</h1>
          <div className="flex items-center gap-4 text-xs text-gray-400 pb-6 mb-6 border-b border-gray-100">
            <span>By {document.profiles?.display_name || 'Collaborator'}</span>
            <span>·</span>
            <span className="flex items-center gap-1">
              <Clock className="w-3 h-3" />
              {formatDate(document.updated_at)}
            </span>
            <span>·</span>
            <span>~{readingTime} min read</span>
          </div>

          {/* Formatted Content */}
          <div className="prose prose-violet max-w-none whitespace-pre-wrap leading-relaxed text-gray-800">
            {document.content || 'This document has no content yet.'}
          </div>
        </div>
      </div>
    </div>
  )
}
