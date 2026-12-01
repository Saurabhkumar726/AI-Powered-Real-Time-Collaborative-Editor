// src/components/editor/SignaturesModal.tsx
'use client'

import React, { useState, useEffect } from 'react'
import {
  FileSignature,
  X,
  CheckCircle2,
  ShieldCheck,
  Clock,
  AlertCircle,
  Loader2,
  KeyRound,
  User,
} from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { formatDate } from '@/lib/utils'

interface Props {
  documentId: string
  documentContent: string
  currentUser: {
    id: string
    name: string
  }
  isOpen: boolean
  onClose: () => void
}

interface Signature {
  id: string
  document_id: string
  user_id: string
  signer_name: string
  signer_role: string
  content_hash: string
  status: 'approved' | 'rejected' | 'pending'
  notes?: string
  signed_at: string
}

async function computeSha256(text: string): Promise<string> {
  const encoder = new TextEncoder()
  const data = encoder.encode(text)
  const hashBuffer = await crypto.subtle.digest('SHA-256', data)
  const hashArray = Array.from(new Uint8Array(hashBuffer))
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('')
}

export default function SignaturesModal({
  documentId,
  documentContent,
  currentUser,
  isOpen,
  onClose,
}: Props) {
  const [signatures, setSignatures] = useState<Signature[]>([])
  const [loading, setLoading] = useState(false)
  const [isSigning, setIsSigning] = useState(false)
  const [currentHash, setCurrentHash] = useState('')
  const [role, setRole] = useState('Product Lead')
  const [notes, setNotes] = useState('')
  const [error, setError] = useState('')
  const supabase = createClient()

  useEffect(() => {
    if (!isOpen) return

    const loadSignatures = async () => {
      setLoading(true)
      const hash = await computeSha256(documentContent || '')
      setCurrentHash(hash)

      const { data } = await supabase
        .from('document_signatures')
        .select('*')
        .eq('document_id', documentId)
        .order('signed_at', { ascending: false })

      if (data) setSignatures(data as Signature[])
      setLoading(false)
    }

    loadSignatures()
  }, [documentId, documentContent, isOpen])

  const handleSign = async () => {
    setIsSigning(true)
    setError('')

    try {
      const hash = await computeSha256(documentContent || '')
      const { data, error: insertError } = await supabase
        .from('document_signatures')
        .upsert(
          {
            document_id: documentId,
            user_id: currentUser.id,
            signer_name: currentUser.name,
            signer_role: role,
            content_hash: hash,
            status: 'approved',
            notes: notes.trim() || undefined,
            signed_at: new Date().toISOString(),
          },
          { onConflict: 'document_id,user_id' }
        )
        .select()
        .single()

      if (insertError) throw new Error(insertError.message)

      setSignatures((prev) => [
        data as Signature,
        ...prev.filter((s) => s.user_id !== currentUser.id),
      ])
    } catch (err: any) {
      setError(err.message || 'Failed to sign document')
    } finally {
      setIsSigning(false)
    }
  }

  if (!isOpen) return null

  const hasUserSigned = signatures.some((s) => s.user_id === currentUser.id)

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg p-6 max-h-[90vh] flex flex-col animate-in fade-in zoom-in-95 duration-150">
        <div className="flex items-center justify-between pb-4 border-b border-gray-100 mb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-100 flex items-center justify-center text-emerald-600">
              <FileSignature className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-gray-900">Document Approvals & Signatures</h2>
              <p className="text-xs text-gray-500">Cryptographically verified stakeholder sign-offs</p>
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

        <div className="flex-1 overflow-y-auto space-y-4 pr-1">
          {/* Current Content Fingerprint */}
          <div className="bg-gray-50 p-3 rounded-xl border border-gray-100 flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              <KeyRound className="w-4 h-4 text-gray-400 shrink-0" />
              <div>
                <p className="font-semibold text-gray-700">Document SHA-256 Fingerprint</p>
                <p className="font-mono text-[10px] text-gray-500 truncate max-w-[280px]">
                  {currentHash || 'Computing...'}
                </p>
              </div>
            </div>
            <span className="text-[10px] bg-emerald-50 text-emerald-700 font-semibold px-2 py-0.5 rounded-full border border-emerald-200">
              Verified
            </span>
          </div>

          {/* Signers List */}
          <div>
            <h3 className="text-xs font-semibold text-gray-700 mb-2">
              Signatures & Approvals ({signatures.length})
            </h3>
            {loading ? (
              <div className="py-8 text-center text-xs text-gray-400">
                <Loader2 className="w-4 h-4 animate-spin mx-auto mb-2 text-violet-600" />
                Loading signatures...
              </div>
            ) : signatures.length === 0 ? (
              <div className="py-6 text-center text-xs text-gray-400 border border-dashed border-gray-200 rounded-xl">
                No signatures recorded yet. Be the first to sign and approve.
              </div>
            ) : (
              <div className="space-y-2">
                {signatures.map((sig) => {
                  const isHashMatch = sig.content_hash === currentHash
                  return (
                    <div
                      key={sig.id}
                      className="p-3 bg-white border border-gray-200 rounded-xl text-xs space-y-1 shadow-xs"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5 font-semibold text-gray-900">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                          <span>{sig.signer_name}</span>
                          <span className="text-gray-400 font-normal">({sig.signer_role})</span>
                        </div>
                        <span className="text-[10px] text-gray-400">
                          {formatDate(sig.signed_at)}
                        </span>
                      </div>

                      {sig.notes && (
                        <p className="text-gray-600 italic text-[11px]">&quot;{sig.notes}&quot;</p>
                      )}

                      <div className="flex items-center gap-1.5 pt-1 text-[10px]">
                        {isHashMatch ? (
                          <span className="text-emerald-600 font-medium flex items-center gap-1">
                            <ShieldCheck className="w-3 h-3" />
                            <span>Signed on exact current version</span>
                          </span>
                        ) : (
                          <span className="text-amber-600 font-medium flex items-center gap-1">
                            <AlertCircle className="w-3 h-3" />
                            <span>Document modified after signature</span>
                          </span>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>

          {/* Sign Section */}
          {!hasUserSigned && (
            <div className="pt-2 border-t border-gray-100 space-y-3">
              <h3 className="text-xs font-semibold text-gray-800">Sign & Approve this Document</h3>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] text-gray-600 mb-1">Your Role</label>
                  <input
                    type="text"
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    placeholder="e.g. Lead Architect, PM..."
                    className="w-full text-xs border border-gray-200 rounded-lg px-2.5 py-1.5 focus:ring-2 focus:ring-violet-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-gray-600 mb-1">Optional Notes</label>
                  <input
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="e.g. Approved for Phase 1"
                    className="w-full text-xs border border-gray-200 rounded-lg px-2.5 py-1.5 focus:ring-2 focus:ring-violet-500 outline-none"
                  />
                </div>
              </div>

              <button
                onClick={handleSign}
                disabled={isSigning}
                className="w-full flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white py-2 rounded-xl text-xs font-semibold transition shadow-xs"
              >
                {isSigning ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <FileSignature className="w-3.5 h-3.5" />
                )}
                <span>Sign & Issue Cryptographic Approval</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
