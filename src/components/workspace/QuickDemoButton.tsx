// src/components/workspace/QuickDemoButton.tsx
'use client'

import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Sparkles, Loader2 } from 'lucide-react'

export default function QuickDemoButton() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  const handleSeed = async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/demo/seed', { method: 'POST' })
      const data = await res.json()
      if (data.workspaceId && data.documentId) {
        window.dispatchEvent(new CustomEvent('devcollab-workspaces-updated'))
        router.push(`/workspace/${data.workspaceId}/document/${data.documentId}`)
      } else {
        router.refresh()
      }
    } catch (err) {
      console.error('Failed to create demo:', err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <button
      onClick={handleSeed}
      disabled={loading}
      className="flex items-center gap-2 bg-gradient-to-r from-violet-600 to-indigo-600 text-white px-3.5 py-2 rounded-lg text-sm font-semibold hover:from-violet-700 hover:to-indigo-700 shadow-xs transition disabled:opacity-60"
      title="Create pre-populated demo document with sample notes for real-time & AI testing"
    >
      {loading ? (
        <Loader2 className="w-4 h-4 animate-spin" />
      ) : (
        <Sparkles className="w-4 h-4 text-amber-300" />
      )}
      <span>Create Demo Tour</span>
    </button>
  )
}
