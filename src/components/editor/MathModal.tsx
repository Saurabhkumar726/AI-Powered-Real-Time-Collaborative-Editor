// src/components/editor/MathModal.tsx
'use client'

import React, { useState, useEffect, useRef } from 'react'
import type { Editor } from '@tiptap/react'
import { Sigma, X, Check, ArrowRight, Copy, BookOpen } from 'lucide-react'

interface Props {
  editor: Editor | null
  isOpen: boolean
  onClose: () => void
}

const MATH_PRESETS = [
  {
    name: 'Quadratic Formula',
    formula: 'x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}',
  },
  {
    name: 'Euler Identity',
    formula: 'e^{i\\pi} + 1 = 0',
  },
  {
    name: 'Definite Integral',
    formula: '\\int_{a}^{b} f(x)\\,dx = F(b) - F(a)',
  },
  {
    name: 'Normal Distribution',
    formula: 'f(x) = \\frac{1}{\\sigma\\sqrt{2\\pi}} e^{-\\frac{1}{2}\\left(\\frac{x-\\mu}{\\sigma}\\right)^2}',
  },
  {
    name: 'Matrix (2x2)',
    formula: 'M = \\begin{pmatrix} a & b \\\\ c & d \\end{pmatrix}',
  },
  {
    name: 'Summation / Series',
    formula: '\\sum_{n=1}^{\\infty} \\frac{1}{n^2} = \\frac{\\pi^2}{6}',
  },
]

export default function MathModal({ editor, isOpen, onClose }: Props) {
  const [formula, setFormula] = useState(MATH_PRESETS[0].formula)
  const [isBlock, setIsBlock] = useState(true)
  const [renderedHtml, setRenderedHtml] = useState('')
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)

  // Dynamically load KaTeX from CDN
  useEffect(() => {
    if (!isOpen) return

    let isMounted = true

    const renderKaTeX = async () => {
      try {
        setError('')
        if (typeof window === 'undefined') return

        // Load CSS if not already injected
        if (!document.getElementById('katex-cdn-css')) {
          const link = document.createElement('link')
          link.id = 'katex-cdn-css'
          link.rel = 'stylesheet'
          link.href = 'https://cdn.jsdelivr.net/npm/katex@0.16.8/dist/katex.min.css'
          document.head.appendChild(link)
        }

        // Load JS if not loaded
        let katex = (window as any).katex
        if (!katex) {
          await new Promise<void>((resolve, reject) => {
            const existingScript = document.getElementById('katex-cdn-js')
            if (existingScript) {
              resolve()
              return
            }
            const script = document.createElement('script')
            script.id = 'katex-cdn-js'
            script.src = 'https://cdn.jsdelivr.net/npm/katex@0.16.8/dist/katex.min.js'
            script.onload = () => resolve()
            script.onerror = () => reject(new Error('Failed to load KaTeX'))
            document.head.appendChild(script)
          })
          katex = (window as any).katex
        }

        if (katex && isMounted) {
          const html = katex.renderToString(formula, {
            displayMode: isBlock,
            throwOnError: false,
          })
          setRenderedHtml(html)
        }
      } catch (err: any) {
        if (isMounted) setError('Invalid LaTeX syntax.')
      }
    }

    renderKaTeX()
    return () => {
      isMounted = false
    }
  }, [formula, isBlock, isOpen])

  if (!isOpen) return null

  const handleInsert = () => {
    if (!editor || !formula.trim()) return

    const markup = isBlock ? `\n\n$$\n${formula}\n$$\n\n` : ` $${formula}$ `
    editor.chain().focus().insertContent(markup).run()
    onClose()
  }

  const handleCopy = () => {
    navigator.clipboard.writeText(formula)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-xl overflow-hidden animate-in fade-in zoom-in-95 duration-150 flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-violet-100 flex items-center justify-center text-violet-600">
              <Sigma className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-gray-900">
                LaTeX Formula & Equation Editor
              </h2>
              <p className="text-xs text-gray-500">KaTeX-powered mathematical typography</p>
            </div>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4">
          {error && (
            <div className="bg-red-50 text-red-600 text-xs px-3.5 py-2.5 rounded-lg border border-red-200">
              {error}
            </div>
          )}

          {/* Quick Presets */}
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1.5 flex items-center gap-1">
              <BookOpen className="w-3.5 h-3.5 text-gray-400" />
              <span>Standard Presets</span>
            </label>
            <div className="flex flex-wrap gap-1.5">
              {MATH_PRESETS.map((preset) => (
                <button
                  key={preset.name}
                  onClick={() => setFormula(preset.formula)}
                  className="text-[11px] bg-gray-50 hover:bg-violet-50 hover:text-violet-700 hover:border-violet-300 border border-gray-200 px-2.5 py-1 rounded-lg text-gray-600 font-medium transition"
                >
                  {preset.name}
                </button>
              ))}
            </div>
          </div>

          {/* LaTeX Input */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-semibold text-gray-700">LaTeX Syntax</label>
              <div className="flex items-center gap-2">
                <label className="text-xs text-gray-600 flex items-center gap-1 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isBlock}
                    onChange={(e) => setIsBlock(e.target.checked)}
                    className="rounded text-violet-600 focus:ring-violet-500"
                  />
                  <span>Display Block ($$)</span>
                </label>
                <button
                  onClick={handleCopy}
                  className="text-[11px] text-gray-500 hover:text-gray-800 flex items-center gap-1"
                >
                  {copied ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                  <span>{copied ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
            </div>
            <textarea
              rows={3}
              value={formula}
              onChange={(e) => setFormula(e.target.value)}
              placeholder="e.g. \int_0^\infty e^{-x^2} dx"
              className="w-full font-mono text-xs p-3 bg-gray-900 text-gray-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500 resize-none"
            />
          </div>

          {/* Live KaTeX Visual Preview */}
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1.5">
              Live Visual Preview
            </label>
            <div
              className="w-full min-h-[90px] p-6 bg-gray-50/80 rounded-xl border border-gray-200 flex items-center justify-center overflow-x-auto text-gray-900"
              dangerouslySetInnerHTML={{ __html: renderedHtml || '<p class="text-xs text-gray-400">Rendering formula...</p>' }}
            />
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-6 py-3.5 border-t border-gray-100 bg-gray-50/50">
          <span className="text-[11px] text-gray-400">Supports full AMS-LaTeX & KaTeX</span>
          <div className="flex gap-2">
            <button
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-100 rounded-xl transition"
            >
              Cancel
            </button>
            <button
              onClick={handleInsert}
              className="flex items-center gap-1.5 bg-violet-600 hover:bg-violet-700 text-white px-5 py-2 rounded-xl text-xs font-semibold transition shadow-xs"
            >
              <span>Insert Equation</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
