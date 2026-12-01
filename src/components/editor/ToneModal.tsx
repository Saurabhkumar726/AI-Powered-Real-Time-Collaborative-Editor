// src/components/editor/ToneModal.tsx
'use client'

import React, { useState } from 'react'
import type { Editor } from '@tiptap/react'
import {
  Wand2,
  X,
  Loader2,
  Check,
  ArrowRight,
  Briefcase,
  Cpu,
  Rocket,
  MessageCircle,
  GraduationCap,
} from 'lucide-react'

interface Props {
  editor: Editor | null
  isOpen: boolean
  onClose: () => void
}

const PERSONAS = [
  {
    id: 'executive',
    title: 'Executive Briefing',
    desc: 'For C-Suite: high-level ROI, strategic impact, and bulleted decisions.',
    icon: <Briefcase className="w-4 h-4 text-emerald-600" />,
  },
  {
    id: 'technical',
    title: 'Engineering RFC',
    desc: 'For Devs: system tradeoffs, failure modes, and component contracts.',
    icon: <Cpu className="w-4 h-4 text-violet-600" />,
  },
  {
    id: 'pitch',
    title: 'Investor Pitch',
    desc: 'For Angels/VCs: market scale, defensibility, and vision.',
    icon: <Rocket className="w-4 h-4 text-amber-600" />,
  },
  {
    id: 'casual',
    title: 'Team Update',
    desc: 'For Slack/Syncs: friendly, motivating, and action-oriented.',
    icon: <MessageCircle className="w-4 h-4 text-blue-600" />,
  },
  {
    id: 'academic',
    title: 'Academic Formal',
    desc: 'For Papers: objective, third-person analytical precision.',
    icon: <GraduationCap className="w-4 h-4 text-purple-600" />,
  },
]

export default function ToneModal({ editor, isOpen, onClose }: Props) {
  const [selectedPersona, setSelectedPersona] = useState(PERSONAS[0].id)
  const [redraftedText, setRedraftedText] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [applied, setApplied] = useState(false)

  if (!isOpen) return null

  const handleRedraft = async () => {
    if (!editor) return
    setLoading(true)
    setError('')
    setApplied(false)

    // Check if user has highlighted text or uses entire document
    const { from, to } = editor.state.selection
    const selected = from !== to ? editor.state.doc.textBetween(from, to, ' ') : ''
    const textToTransform = selected.trim() || editor.getText()

    if (!textToTransform) {
      setError('Document is empty. Please enter some text first.')
      setLoading(false)
      return
    }

    try {
      const res = await fetch('/api/ai/tone', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: textToTransform,
          persona: selectedPersona,
        }),
      })

      if (!res.ok) throw new Error('Failed to redraft tone')
      const data = await res.json()
      setRedraftedText(data.redraftedText)
    } catch (err: any) {
      setError(err.message || 'Transformation failed')
    } finally {
      setLoading(false)
    }
  }

  const handleApply = () => {
    if (!editor || !redraftedText) return

    const { from, to } = editor.state.selection
    if (from !== to) {
      editor.commands.insertContent(redraftedText)
    } else {
      editor.commands.insertContent(`\n\n---\n### Redrafted: ${PERSONAS.find((p) => p.id === selectedPersona)?.title}\n${redraftedText}\n`)
    }
    setApplied(true)
    setTimeout(() => {
      onClose()
    }, 900)
  }

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg p-6 animate-in fade-in zoom-in-95 duration-150">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-violet-100 flex items-center justify-center">
              <Wand2 className="w-4 h-4 text-violet-600" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-gray-900">Persona & Tone Redrafter</h2>
              <p className="text-xs text-gray-500">Transform voice for different audiences</p>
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

        <div className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-2">
              Choose Target Tone
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {PERSONAS.map((persona) => {
                const isSelected = selectedPersona === persona.id
                return (
                  <button
                    key={persona.id}
                    type="button"
                    onClick={() => {
                      setSelectedPersona(persona.id)
                      setRedraftedText('')
                    }}
                    className={`flex items-start gap-2.5 p-3 rounded-xl border text-left transition ${
                      isSelected
                        ? 'border-violet-500 bg-violet-50/60 ring-1 ring-violet-500'
                        : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                    }`}
                  >
                    <div className="mt-0.5">{persona.icon}</div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold text-gray-900">{persona.title}</p>
                      <p className="text-[10px] text-gray-500 line-clamp-2 mt-0.5 leading-relaxed">
                        {persona.desc}
                      </p>
                    </div>
                  </button>
                )
              })}
            </div>
          </div>

          {!redraftedText && (
            <button
              onClick={handleRedraft}
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 bg-violet-600 hover:bg-violet-700 text-white py-2.5 rounded-xl text-xs font-semibold transition"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Wand2 className="w-4 h-4" />}
              <span>{loading ? 'Redrafting with AI...' : 'Transform Tone'}</span>
            </button>
          )}

          {redraftedText && (
            <div className="space-y-3 pt-2">
              <label className="block text-xs font-semibold text-gray-700">Preview Redraft</label>
              <div className="max-h-52 overflow-y-auto bg-gray-50 p-3.5 rounded-xl border border-gray-200 text-xs text-gray-800 whitespace-pre-wrap font-sans leading-relaxed">
                {redraftedText}
              </div>

              <div className="flex gap-2">
                <button
                  onClick={handleRedraft}
                  disabled={loading}
                  className="flex-1 border border-gray-200 text-gray-700 py-2 rounded-xl text-xs font-semibold hover:bg-gray-50 transition"
                >
                  Regenerate
                </button>
                <button
                  onClick={handleApply}
                  disabled={applied}
                  className="flex-1 flex items-center justify-center gap-1.5 bg-violet-600 hover:bg-violet-700 text-white py-2 rounded-xl text-xs font-semibold transition"
                >
                  {applied ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>Applied!</span>
                    </>
                  ) : (
                    <>
                      <span>Replace / Insert</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </>
                  )}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
