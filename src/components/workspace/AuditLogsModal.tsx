// src/components/workspace/AuditLogsModal.tsx
'use client'

import React, { useState, useEffect } from 'react'
import {
  ShieldAlert,
  X,
  Loader2,
  Clock,
  User,
  Activity,
  Search,
} from 'lucide-react'
import { createClient } from '@/lib/supabase/client'

interface Props {
  workspaceId: string
  isOpen: boolean
  onClose: () => void
}

interface AuditLogEntry {
  id: string
  action: string
  created_at: string
  details: Record<string, any>
  profiles?: {
    full_name: string
    email: string
  }
}

export default function AuditLogsModal({
  workspaceId,
  isOpen,
  onClose,
}: Props) {
  const [logs, setLogs] = useState<AuditLogEntry[]>([])
  const [loading, setLoading] = useState(false)
  const [search, setSearch] = useState('')
  const supabase = createClient()

  useEffect(() => {
    if (!isOpen) return
    const fetchLogs = async () => {
      setLoading(true)
      try {
        const { data } = await supabase
          .from('workspace_audit_logs')
          .select('*, profiles(full_name, email)')
          .eq('workspace_id', workspaceId)
          .order('created_at', { ascending: false })
          .limit(50)

        if (data) setLogs(data as any)
      } catch (err) {
        console.error('Error fetching audit logs:', err)
      } finally {
        setLoading(false)
      }
    }
    fetchLogs()
  }, [isOpen, workspaceId])

  if (!isOpen) return null

  const filtered = logs.filter(
    (l) =>
      l.action.toLowerCase().includes(search.toLowerCase()) ||
      l.profiles?.full_name?.toLowerCase().includes(search.toLowerCase()) ||
      l.profiles?.email?.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
      <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl shadow-2xl w-full max-w-3xl overflow-hidden flex flex-col max-h-[85vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 dark:border-gray-800">
          <div className="flex items-center gap-2 text-violet-600 dark:text-violet-400">
            <ShieldAlert className="w-5 h-5" />
            <h2 className="text-base font-semibold text-gray-900 dark:text-gray-100">
              Workspace Compliance & Security Audit Logs
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search Bar */}
        <div className="p-4 border-b border-gray-100 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-800/40">
          <div className="relative">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by action, user name, or email..."
              className="w-full pl-9 pr-3 py-1.5 text-xs border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:outline-hidden"
            />
          </div>
        </div>

        {/* Body */}
        <div className="p-6 space-y-3 overflow-y-auto flex-1 text-xs">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-12 gap-2 text-gray-400">
              <Loader2 className="w-5 h-5 animate-spin text-violet-600" />
              <span>Fetching audit entries...</span>
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-12 text-gray-400">
              <Activity className="w-8 h-8 mx-auto mb-2 opacity-40" />
              <p>No audit log events recorded yet.</p>
            </div>
          ) : (
            <div className="space-y-2">
              {filtered.map((log) => (
                <div
                  key={log.id}
                  className="p-3 rounded-xl border border-gray-200 dark:border-gray-800 bg-gray-50/40 dark:bg-gray-800/40 flex items-center justify-between"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-semibold px-2 py-0.5 rounded bg-violet-100 dark:bg-violet-950/60 text-violet-700 dark:text-violet-300 text-[10px]">
                        {log.action}
                      </span>
                      <span className="text-gray-800 dark:text-gray-200 font-medium">
                        {log.profiles?.full_name || log.profiles?.email || 'System'}
                      </span>
                    </div>
                    {log.details && Object.keys(log.details).length > 0 && (
                      <p className="text-[11px] text-gray-500 font-mono">
                        {JSON.stringify(log.details)}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-1 text-[11px] text-gray-400 whitespace-nowrap">
                    <Clock className="w-3 h-3" />
                    <span>{new Date(log.created_at).toLocaleString()}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end px-6 py-3 border-t border-gray-100 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-800/50">
          <button
            onClick={onClose}
            className="px-4 py-1.5 text-xs font-medium text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  )
}
