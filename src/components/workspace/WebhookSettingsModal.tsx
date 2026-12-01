// src/components/workspace/WebhookSettingsModal.tsx
'use client'

import React, { useState, useEffect } from 'react'
import {
  Webhook,
  X,
  Plus,
  Trash2,
  CheckCircle2,
  Loader2,
  Send,
  AlertCircle,
  ExternalLink,
} from 'lucide-react'
import { createClient } from '@/lib/supabase/client'

interface Props {
  workspaceId: string
  isOpen: boolean
  onClose: () => void
}

interface WebhookItem {
  id: string
  name: string
  url: string
  events: string[]
  is_active: boolean
  created_at: string
}

export default function WebhookSettingsModal({
  workspaceId,
  isOpen,
  onClose,
}: Props) {
  const [webhooks, setWebhooks] = useState<WebhookItem[]>([])
  const [loading, setLoading] = useState(false)
  const [testingId, setTestingId] = useState<string | null>(null)
  const [testResult, setTestResult] = useState<{ id: string; success: boolean } | null>(null)
  const [name, setName] = useState('')
  const [url, setUrl] = useState('')
  const [error, setError] = useState('')
  const [isAdding, setIsAdding] = useState(false)
  const supabase = createClient()

  useEffect(() => {
    if (!isOpen) return

    const loadWebhooks = async () => {
      setLoading(true)
      const { data } = await supabase
        .from('workspace_webhooks')
        .select('*')
        .eq('workspace_id', workspaceId)
        .order('created_at', { ascending: false })

      if (data) setWebhooks(data as WebhookItem[])
      setLoading(false)
    }

    loadWebhooks()
  }, [workspaceId, isOpen])

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!url.trim() || !name.trim()) return
    setError('')

    const { data, error: insertError } = await supabase
      .from('workspace_webhooks')
      .insert({
        workspace_id: workspaceId,
        name: name.trim(),
        url: url.trim(),
        events: ['document.created', 'document.signed', 'document.published'],
      })
      .select()
      .single()

    if (insertError) {
      setError(insertError.message)
      return
    }

    setWebhooks([data as WebhookItem, ...webhooks])
    setName('')
    setUrl('')
    setIsAdding(false)
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this webhook?')) return
    await supabase.from('workspace_webhooks').delete().eq('id', id)
    setWebhooks(webhooks.filter((w) => w.id !== id))
  }

  const handleTest = async (hook: WebhookItem) => {
    setTestingId(hook.id)
    setTestResult(null)
    try {
      const res = await fetch('/api/webhooks/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: hook.url, name: hook.name }),
      })
      const data = await res.json()
      setTestResult({ id: hook.id, success: Boolean(data.success) })
    } catch {
      setTestResult({ id: hook.id, success: false })
    } finally {
      setTestingId(null)
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg p-6 max-h-[90vh] flex flex-col animate-in fade-in zoom-in-95 duration-150">
        <div className="flex items-center justify-between pb-4 border-b border-gray-100 mb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-violet-100 flex items-center justify-center text-violet-600">
              <Webhook className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-gray-900">Outbound Webhooks</h2>
              <p className="text-xs text-gray-500">Post notifications to Slack, Discord, Zapier, n8n</p>
            </div>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X className="w-5 h-5" />
          </button>
        </div>

        {error && (
          <div className="bg-red-50 text-red-600 text-xs px-3.5 py-2.5 rounded-lg border border-red-200 mb-4">
            {error}
          </div>
        )}

        {/* Webhooks list */}
        <div className="flex-1 overflow-y-auto space-y-3 pr-1">
          {loading ? (
            <div className="py-8 text-center text-xs text-gray-400">
              <Loader2 className="w-4 h-4 animate-spin mx-auto mb-2 text-violet-600" />
              Loading webhooks...
            </div>
          ) : webhooks.length === 0 && !isAdding ? (
            <div className="py-8 text-center text-xs text-gray-400 border border-dashed border-gray-200 rounded-xl">
              No webhooks configured yet. Connect Slack or Discord channels.
            </div>
          ) : (
            webhooks.map((hook) => (
              <div
                key={hook.id}
                className="p-3 bg-gray-50 border border-gray-200 rounded-xl text-xs space-y-2 shadow-xs"
              >
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-gray-900">{hook.name}</span>
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => handleTest(hook)}
                      disabled={testingId === hook.id}
                      className="flex items-center gap-1 px-2.5 py-1 bg-white hover:bg-gray-100 border border-gray-200 text-gray-700 rounded-md text-[11px] font-medium transition"
                    >
                      {testingId === hook.id ? (
                        <Loader2 className="w-3 h-3 animate-spin text-violet-600" />
                      ) : (
                        <Send className="w-3 h-3 text-gray-500" />
                      )}
                      <span>Test Ping</span>
                    </button>
                    <button
                      onClick={() => handleDelete(hook.id)}
                      className="p-1 text-gray-400 hover:text-red-500 rounded-md transition"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <p className="font-mono text-[10px] text-gray-500 truncate">{hook.url}</p>

                {testResult?.id === hook.id && (
                  <div className="pt-1">
                    {testResult.success ? (
                      <span className="text-emerald-600 text-[11px] font-medium flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" />
                        <span>Ping delivered successfully!</span>
                      </span>
                    ) : (
                      <span className="text-red-600 text-[11px] font-medium flex items-center gap-1">
                        <AlertCircle className="w-3 h-3" />
                        <span>Ping failed. Check webhook URL.</span>
                      </span>
                    )}
                  </div>
                )}
              </div>
            ))
          )}

          {/* Add Form */}
          {isAdding && (
            <form onSubmit={handleAdd} className="p-3.5 bg-violet-50/50 border border-violet-200 rounded-xl space-y-3">
              <h3 className="text-xs font-semibold text-gray-800">New Outbound Webhook</h3>
              <div>
                <label className="block text-[11px] text-gray-600 mb-1">Webhook Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Slack #announcements"
                  className="w-full text-xs border border-gray-200 bg-white rounded-lg px-2.5 py-1.5 focus:ring-2 focus:ring-violet-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] text-gray-600 mb-1">Incoming Webhook URL</label>
                <input
                  type="url"
                  required
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="https://hooks.slack.com/services/... or https://discord.com/api/webhooks/..."
                  className="w-full text-xs border border-gray-200 bg-white rounded-lg px-2.5 py-1.5 font-mono focus:ring-2 focus:ring-violet-500 outline-none"
                />
              </div>
              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setIsAdding(false)}
                  className="px-3 py-1.5 text-xs text-gray-600 hover:bg-gray-100 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-3.5 py-1.5 bg-violet-600 hover:bg-violet-700 text-white text-xs font-semibold rounded-lg shadow-xs"
                >
                  Save Webhook
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Footer */}
        {!isAdding && (
          <div className="pt-3 border-t border-gray-100 flex justify-end">
            <button
              onClick={() => setIsAdding(true)}
              className="flex items-center gap-1.5 bg-violet-600 hover:bg-violet-700 text-white px-4 py-2 rounded-xl text-xs font-semibold transition shadow-xs"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Webhook</span>
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
