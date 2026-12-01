// src/components/workspace/CommandPalette.tsx
'use client'

import React, { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import {
  Search,
  FileText,
  Folders,
  Plus,
  Sparkles,
  Moon,
  Sun,
  X,
  ArrowRight,
  Command,
} from 'lucide-react'
import { useThemeStore } from '@/stores/theme.store'
import { createClient } from '@/lib/supabase/client'

export default function CommandPalette() {
  const router = useRouter()
  const [isOpen, setIsOpen] = useState(false)
  const [search, setSearch] = useState('')
  const [documents, setDocuments] = useState<any[]>([])
  const [workspaces, setWorkspaces] = useState<any[]>([])
  const [selectedIndex, setSelectedIndex] = useState(0)
  const { isDark, toggleTheme } = useThemeStore()
  const supabase = createClient()

  // Listen for Cmd+K or Ctrl+K
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        setIsOpen((prev) => !prev)
      }
      if (e.key === 'Escape') {
        setIsOpen(false)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  // Fetch recent documents & workspaces when opened
  useEffect(() => {
    if (!isOpen) return

    const fetchData = async () => {
      const { data: docs } = await supabase
        .from('documents')
        .select('id, title, workspace_id, updated_at')
        .order('updated_at', { ascending: false })
        .limit(8)

      const { data: ws } = await supabase
        .from('workspaces')
        .select('id, name, slug')
        .limit(5)

      setDocuments(docs || [])
      setWorkspaces(ws || [])
    }

    fetchData()
  }, [isOpen])

  // Filter items
  const filteredDocs = documents.filter((d) =>
    d.title.toLowerCase().includes(search.toLowerCase())
  )
  const filteredWorkspaces = workspaces.filter((w) =>
    w.name.toLowerCase().includes(search.toLowerCase())
  )

  const actions = [
    {
      id: 'quick-demo',
      title: 'Generate Demo Tour Document',
      icon: <Sparkles className="w-4 h-4 text-violet-500" />,
      run: async () => {
        const res = await fetch('/api/demo/seed', { method: 'POST' })
        const data = await res.json()
        if (data.workspaceId && data.documentId) {
          router.push(`/workspace/${data.workspaceId}/document/${data.documentId}`)
        }
      },
    },
    {
      id: 'toggle-dark',
      title: isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode',
      icon: isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-gray-500" />,
      run: () => toggleTheme(),
    },
  ]

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 p-4 bg-black/40 backdrop-blur-xs animate-in fade-in duration-100">
      <div className="w-full max-w-xl bg-white dark:bg-gray-900 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-800 overflow-hidden flex flex-col">
        {/* Search Input */}
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-gray-100 dark:border-gray-800">
          <Search className="w-4 h-4 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search documents, workspaces, or actions... (Cmd+K)"
            className="flex-1 bg-transparent text-sm text-gray-900 dark:text-gray-100 placeholder:text-gray-400 focus:outline-hidden"
            autoFocus
          />
          <kbd className="hidden sm:inline-block px-1.5 py-0.5 text-[10px] font-semibold text-gray-400 bg-gray-100 dark:bg-gray-800 rounded border border-gray-200 dark:border-gray-700">
            ESC
          </kbd>
        </div>

        {/* Results List */}
        <div className="max-h-80 overflow-y-auto p-2 space-y-4">
          {/* Documents */}
          {filteredDocs.length > 0 && (
            <div>
              <p className="px-2 py-1 text-[11px] font-semibold text-gray-400 uppercase tracking-wider">
                Documents
              </p>
              <div className="space-y-0.5">
                {filteredDocs.map((doc) => (
                  <button
                    key={doc.id}
                    onClick={() => {
                      router.push(`/workspace/${doc.workspace_id}/document/${doc.id}`)
                      setIsOpen(false)
                    }}
                    className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm text-gray-700 dark:text-gray-200 hover:bg-violet-50 dark:hover:bg-violet-950/60 hover:text-violet-600 transition text-left"
                  >
                    <div className="flex items-center gap-2.5 truncate">
                      <FileText className="w-4 h-4 text-violet-500 flex-shrink-0" />
                      <span className="truncate">{doc.title}</span>
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 opacity-40" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Workspaces */}
          {filteredWorkspaces.length > 0 && (
            <div>
              <p className="px-2 py-1 text-[11px] font-semibold text-gray-400 uppercase tracking-wider">
                Workspaces
              </p>
              <div className="space-y-0.5">
                {filteredWorkspaces.map((ws) => (
                  <button
                    key={ws.id}
                    onClick={() => {
                      router.push(`/workspace/${ws.id}`)
                      setIsOpen(false)
                    }}
                    className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm text-gray-700 dark:text-gray-200 hover:bg-violet-50 dark:hover:bg-violet-950/60 hover:text-violet-600 transition text-left"
                  >
                    <div className="flex items-center gap-2.5 truncate">
                      <Folders className="w-4 h-4 text-blue-500 flex-shrink-0" />
                      <span className="truncate">{ws.name}</span>
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 opacity-40" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Quick Actions */}
          <div>
            <p className="px-2 py-1 text-[11px] font-semibold text-gray-400 uppercase tracking-wider">
              Quick Actions
            </p>
            <div className="space-y-0.5">
              {actions.map((act) => (
                <button
                  key={act.id}
                  onClick={() => {
                    act.run()
                    setIsOpen(false)
                  }}
                  className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm text-gray-700 dark:text-gray-200 hover:bg-violet-50 dark:hover:bg-violet-950/60 hover:text-violet-600 transition text-left"
                >
                  <div className="flex items-center gap-2.5">
                    {act.icon}
                    <span>{act.title}</span>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 opacity-40" />
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
