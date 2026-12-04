// src/components/workspace/InviteMemberModal.tsx
'use client'

import { useState } from 'react'
import { UserPlus, X, Loader2, Check, Copy, Link as LinkIcon, Shield, Clock } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { nanoid } from 'nanoid'

interface Props {
  workspaceId: string
}

export default function InviteMemberModal({ workspaceId }: Props) {
  const [isOpen, setIsOpen] = useState(false)
  const [role, setRole] = useState<'editor' | 'viewer'>('editor')
  const [expirationDays, setExpirationDays] = useState<number>(7)
  const [inviteLink, setInviteLink] = useState('')
  const [copied, setCopied] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const supabase = createClient()

  const generateInviteLink = async () => {
    setLoading(true)
    setError('')
    try {
      const code = nanoid(10)
      const expiresAt =
        expirationDays === 0
          ? null
          : new Date(Date.now() + expirationDays * 24 * 60 * 60 * 1000).toISOString()

      const { data: { user } } = await supabase.auth.getUser()

      const { error: insertError } = await supabase.from('workspace_invites').insert({
        workspace_id: workspaceId,
        invite_code: code,
        role,
        expires_at: expiresAt,
        created_by: user?.id,
      })

      if (insertError) {
        throw new Error(insertError.message)
      }

      const origin = typeof window !== 'undefined' ? window.location.origin : ''
      const url = `${origin}/join/${code}`
      setInviteLink(url)
    } catch (err: any) {
      setError(err.message || 'Failed to generate invite link')
    } finally {
      setLoading(false)
    }
  }

  const handleCopy = () => {
    if (!inviteLink) return
    navigator.clipboard.writeText(inviteLink)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  if (!isOpen) {
    return (
      <button
        onClick={() => {
          setIsOpen(true)
          generateInviteLink()
        }}
        className="flex items-center gap-2 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-200 px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-50 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-white transition shadow-xs"
      >
        <UserPlus className="w-4 h-4 text-violet-600 dark:text-violet-400" />
        <span>Invite Members</span>
      </button>
    )
  }

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6 animate-in fade-in zoom-in-95 duration-150">
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-violet-100 flex items-center justify-center">
              <UserPlus className="w-4 h-4 text-violet-600" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-gray-900">Invite Collaborators</h2>
              <p className="text-xs text-gray-500">Anyone with this link can join your workspace</p>
            </div>
          </div>
          <button
            onClick={() => {
              setIsOpen(false)
              setInviteLink('')
            }}
            className="text-gray-400 hover:text-gray-600"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {error && (
          <div className="bg-red-50 text-red-600 text-xs px-3.5 py-2.5 rounded-lg border border-red-200 mb-4">
            {error}
          </div>
        )}

        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1.5 flex items-center gap-1">
                <Shield className="w-3.5 h-3.5 text-gray-500" />
                <span>Member Role</span>
              </label>
              <select
                value={role}
                onChange={(e) => {
                  setRole(e.target.value as 'editor' | 'viewer')
                  setInviteLink('')
                }}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-xs font-medium focus:ring-2 focus:ring-violet-500 outline-none"
              >
                <option value="editor">Editor (Can edit docs)</option>
                <option value="viewer">Viewer (Read-only)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1.5 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-gray-500" />
                <span>Link Expiration</span>
              </label>
              <select
                value={expirationDays}
                onChange={(e) => {
                  setExpirationDays(Number(e.target.value))
                  setInviteLink('')
                }}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-xs font-medium focus:ring-2 focus:ring-violet-500 outline-none"
              >
                <option value={7}>Expires in 7 days</option>
                <option value={30}>Expires in 30 days</option>
                <option value={0}>Never expires</option>
              </select>
            </div>
          </div>

          {inviteLink ? (
            <div className="pt-2">
              <label className="block text-xs font-semibold text-gray-700 mb-1.5 flex items-center gap-1">
                <LinkIcon className="w-3.5 h-3.5 text-gray-500" />
                <span>Shareable Link</span>
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  readOnly
                  value={inviteLink}
                  className="flex-1 bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-xs text-gray-700 font-mono outline-none"
                />
                <button
                  type="button"
                  onClick={handleCopy}
                  className="flex items-center gap-1 bg-violet-600 hover:bg-violet-700 text-white px-3 py-2 rounded-lg text-xs font-semibold transition"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          ) : (
            <div className="pt-2">
              <button
                type="button"
                onClick={generateInviteLink}
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 bg-violet-600 hover:bg-violet-700 text-white py-2.5 rounded-lg text-xs font-semibold transition"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <LinkIcon className="w-4 h-4" />}
                <span>Generate Invite Link</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
