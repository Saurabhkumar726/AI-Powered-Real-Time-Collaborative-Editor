// src/components/editor/ShareModal.tsx
'use client'

import React, { useState, useEffect } from 'react'
import {
  Share2,
  Copy,
  Check,
  Globe,
  Lock,
  X,
  Loader2,
  KeyRound,
  Clock,
  ShieldCheck,
} from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { nanoid } from 'nanoid'

interface Props {
  documentId: string
  isOpen: boolean
  onClose: () => void
}

export default function ShareModal({ documentId, isOpen, onClose }: Props) {
  const [isPublic, setIsPublic] = useState(false)
  const [shareToken, setShareToken] = useState('')
  const [password, setPassword] = useState('')
  const [enablePassword, setEnablePassword] = useState(false)
  const [expirationHours, setExpirationHours] = useState<number>(0)
  const [copied, setCopied] = useState(false)
  const [loading, setLoading] = useState(false)
  const [saved, setSaved] = useState(false)
  const supabase = createClient()

  useEffect(() => {
    if (!isOpen) return

    const loadShareStatus = async () => {
      const { data } = await supabase
        .from('documents')
        .select('share_token, is_public, share_password, share_expires_at')
        .eq('id', documentId)
        .single()

      if (data) {
        setIsPublic(data.is_public || false)
        setShareToken(data.share_token || '')
        if (data.share_password) {
          setEnablePassword(true)
          setPassword(data.share_password)
        }
      }
    }

    loadShareStatus()
  }, [documentId, isOpen])

  const handleSaveShareSettings = async () => {
    setLoading(true)
    let token = shareToken

    if (isPublic && !token) {
      token = nanoid(12)
      setShareToken(token)
    }

    const expiresAt =
      expirationHours > 0
        ? new Date(Date.now() + expirationHours * 60 * 60 * 1000).toISOString()
        : null

    const updatePayload: any = {
      is_public: isPublic,
      share_token: token,
      share_password: enablePassword && password.trim() ? password.trim() : null,
      share_expires_at: expiresAt,
    }

    await supabase.from('documents').update(updatePayload).eq('id', documentId)

    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
    setLoading(false)
  }

  const shareUrl =
    typeof window !== 'undefined' && shareToken
      ? `${window.location.origin}/share/${shareToken}`
      : ''

  const handleCopy = () => {
    if (shareUrl) {
      navigator.clipboard.writeText(shareUrl)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs animate-in fade-in duration-100">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl border border-gray-200 p-6 relative">
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-violet-100 flex items-center justify-center text-violet-600">
              <Share2 className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 text-sm">
                Share Document
              </h3>
              <p className="text-xs text-gray-500">
                Generate secure viewable links for external readers
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 p-1 rounded-md transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Public Link Toggle */}
        <div className="p-4 rounded-xl bg-gray-50 border border-gray-100 mb-4 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              {isPublic ? (
                <Globe className="w-4 h-4 text-emerald-500" />
              ) : (
                <Lock className="w-4 h-4 text-gray-400" />
              )}
              <div>
                <p className="text-xs font-semibold text-gray-800">
                  {isPublic ? 'Public link is active' : 'Private document'}
                </p>
                <p className="text-[11px] text-gray-400">
                  {isPublic
                    ? 'Anyone with this link can view this document.'
                    : 'Only workspace members can view.'}
                </p>
              </div>
            </div>

            <button
              onClick={() => setIsPublic(!isPublic)}
              className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out ${
                isPublic ? 'bg-violet-600' : 'bg-gray-200'
              }`}
            >
              <span
                className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-sm ring-0 transition duration-200 ease-in-out ${
                  isPublic ? 'translate-x-4' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {/* Copy URL input */}
          {isPublic && shareUrl && (
            <div className="flex items-center gap-2">
              <input
                type="text"
                readOnly
                value={shareUrl}
                className="flex-1 text-xs bg-white border border-gray-200 rounded-lg px-2.5 py-1.5 text-gray-600 select-all font-mono outline-none"
              />
              <button
                onClick={handleCopy}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-violet-600 hover:bg-violet-700 text-white rounded-lg text-xs font-semibold shadow-xs transition"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied!' : 'Copy'}</span>
              </button>
            </div>
          )}
        </div>

        {/* Advanced Protection Options */}
        {isPublic && (
          <div className="space-y-3 p-4 rounded-xl border border-gray-100 bg-white">
            <h4 className="text-xs font-semibold text-gray-700 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-violet-600" />
              <span>Link Security & Expiration</span>
            </h4>

            {/* Password Protection */}
            <div>
              <label className="flex items-center gap-2 text-xs text-gray-600 cursor-pointer mb-1.5">
                <input
                  type="checkbox"
                  checked={enablePassword}
                  onChange={(e) => setEnablePassword(e.target.checked)}
                  className="rounded text-violet-600 focus:ring-violet-500"
                />
                <KeyRound className="w-3.5 h-3.5 text-gray-400" />
                <span>Require Password to Access</span>
              </label>
              {enablePassword && (
                <input
                  type="password"
                  placeholder="Enter passcode..."
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full text-xs border border-gray-200 rounded-lg px-3 py-1.5 outline-none focus:ring-2 focus:ring-violet-500"
                />
              )}
            </div>

            {/* Expiration */}
            <div>
              <label className="block text-xs text-gray-600 mb-1 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-gray-400" />
                <span>Auto-Expire Link</span>
              </label>
              <select
                value={expirationHours}
                onChange={(e) => setExpirationHours(Number(e.target.value))}
                className="w-full text-xs border border-gray-200 rounded-lg px-3 py-1.5 outline-none focus:ring-2 focus:ring-violet-500 bg-white font-medium"
              >
                <option value={0}>Never expires</option>
                <option value={24}>Expires in 24 hours</option>
                <option value={168}>Expires in 7 days</option>
                <option value={720}>Expires in 30 days</option>
              </select>
            </div>

            <button
              onClick={handleSaveShareSettings}
              disabled={loading}
              className="w-full mt-2 flex items-center justify-center gap-1.5 bg-gray-900 hover:bg-black text-white text-xs font-semibold py-2 rounded-lg transition"
            >
              {loading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : saved ? (
                <Check className="w-3.5 h-3.5 text-emerald-400" />
              ) : null}
              <span>{saved ? 'Saved!' : 'Save Security Settings'}</span>
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
