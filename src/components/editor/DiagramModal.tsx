// src/components/editor/DiagramModal.tsx
'use client'

import React, { useState, useEffect, useRef } from 'react'
import type { Editor } from '@tiptap/react'
import {
  Workflow,
  Sparkles,
  X,
  Loader2,
  Copy,
  Check,
  Eye,
  Code,
  ArrowRight,
} from 'lucide-react'

interface Props {
  editor: Editor | null
  isOpen: boolean
  onClose: () => void
}

const PRESET_DIAGRAMS = [
  'User Login & JWT Refresh Flow',
  'Real-Time WebSocket & CRDT Architecture',
  'Microservices with PostgreSQL & Redis Cache',
  'Git Feature Branch CI/CD Pipeline',
]

export default function DiagramModal({ editor, isOpen, onClose }: Props) {
  const [prompt, setPrompt] = useState('')
  const [diagramCode, setDiagramCode] = useState(`flowchart TD
    Client["Client Browser"] -->|HTTP / WSS| Gateway["API Gateway"]
    Gateway --> Auth["Auth Service"]
    Gateway --> Editor["Editor Engine (CRDT / Yjs)"]
    Editor --> DB[("PostgreSQL")]
    Editor --> Cache[("Redis Cache")]`)
  const [loading, setLoading] = useState(false)
  const [svgHtml, setSvgHtml] = useState('')
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)
  const [activeTab, setActiveTab] = useState<'preview' | 'code'>('preview')
  const containerRef = useRef<HTMLDivElement>(null)

  // Dynamically load Mermaid script from CDN if needed and render
  useEffect(() => {
    if (!isOpen) return

    let isMounted = true

    const renderMermaid = async () => {
      try {
        setError('')
        if (typeof window === 'undefined') return

        // Check if mermaid is on window, if not load it
        let mermaid = (window as any).mermaid
        if (!mermaid) {
          await new Promise<void>((resolve, reject) => {
            const existingScript = document.getElementById('mermaid-cdn-script')
            if (existingScript) {
              resolve()
              return
            }
            const script = document.createElement('script')
            script.id = 'mermaid-cdn-script'
            script.src = 'https://cdn.jsdelivr.net/npm/mermaid@10/dist/mermaid.min.js'
            script.onload = () => resolve()
            script.onerror = () => reject(new Error('Failed to load Mermaid'))
            document.head.appendChild(script)
          })
          mermaid = (window as any).mermaid
        }

        if (mermaid && isMounted) {
          mermaid.initialize({
            startOnLoad: false,
            theme: 'neutral',
            securityLevel: 'loose',
          })
          const id = `mermaid-render-${Date.now()}`
          const { svg } = await mermaid.render(id, diagramCode)
          if (isMounted) setSvgHtml(svg)
        }
      } catch (err: any) {
        if (isMounted) {
          console.warn('Mermaid render warning:', err)
          setError('Could not render diagram preview. Check syntax.')
        }
      }
    }

    renderMermaid()
    return () => {
      isMounted = false
    }
  }, [diagramCode, isOpen])

  const handleGenerate = async (queryText?: string) => {
    const q = queryText || prompt
    if (!q) return
    setLoading(true)
    setError('')

    try {
      const res = await fetch('/api/ai/diagram', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: q }),
      })

      if (!res.ok) throw new Error('Failed to generate diagram')
      const data = await res.json()
      if (data.diagram) {
        setDiagramCode(data.diagram)
        setActiveTab('preview')
      }
    } catch (err: any) {
      setError(err.message || 'Generation failed')
    } finally {
      setLoading(false)
    }
  }

  const handleInsert = () => {
    if (!editor) return
    // Insert as formatted code block with mermaid identifier
    editor
      .chain()
      .focus()
      .insertContent(`\n\`\`\`mermaid\n${diagramCode}\n\`\`\`\n`)
      .run()
    onClose()
  }

  const handleCopy = () => {
    navigator.clipboard.writeText(diagramCode)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-violet-100 flex items-center justify-center">
              <Workflow className="w-4 h-4 text-violet-600" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-gray-900">AI Diagram & Flowchart Generator</h2>
              <p className="text-xs text-gray-500">Generate and embed architecture diagrams & flowcharts</p>
            </div>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Input Bar */}
        <div className="p-6 border-b border-gray-100 bg-gray-50/50">
          <div className="flex gap-2">
            <input
              type="text"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="e.g. Microservices payment architecture, OAuth2 sequence diagram..."
              onKeyDown={(e) => e.key === 'Enter' && handleGenerate()}
              className="flex-1 border border-gray-200 rounded-xl px-4 py-2.5 text-xs focus:ring-2 focus:ring-violet-500 outline-none bg-white"
            />
            <button
              onClick={() => handleGenerate()}
              disabled={loading || !prompt.trim()}
              className="flex items-center gap-1.5 bg-violet-600 hover:bg-violet-700 disabled:opacity-50 text-white px-4 py-2.5 rounded-xl text-xs font-semibold transition"
            >
              {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
              <span>Generate</span>
            </button>
          </div>

          {/* Quick presets */}
          <div className="flex flex-wrap items-center gap-1.5 mt-3">
            <span className="text-[11px] text-gray-400 mr-1">Suggestions:</span>
            {PRESET_DIAGRAMS.map((preset) => (
              <button
                key={preset}
                onClick={() => {
                  setPrompt(preset)
                  handleGenerate(preset)
                }}
                className="text-[11px] bg-white border border-gray-200 hover:border-violet-300 hover:text-violet-600 px-2.5 py-1 rounded-full text-gray-600 transition"
              >
                {preset}
              </button>
            ))}
          </div>
        </div>

        {/* Preview / Code Tabs */}
        <div className="flex items-center justify-between px-6 pt-3 border-b border-gray-100">
          <div className="flex gap-2">
            <button
              onClick={() => setActiveTab('preview')}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold border-b-2 transition ${
                activeTab === 'preview'
                  ? 'border-violet-600 text-violet-700'
                  : 'border-transparent text-gray-500 hover:text-gray-900'
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Visual Preview</span>
            </button>
            <button
              onClick={() => setActiveTab('code')}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold border-b-2 transition ${
                activeTab === 'code'
                  ? 'border-violet-600 text-violet-700'
                  : 'border-transparent text-gray-500 hover:text-gray-900'
              }`}
            >
              <Code className="w-3.5 h-3.5" />
              <span>Mermaid Code</span>
            </button>
          </div>

          <button
            onClick={handleCopy}
            className="flex items-center gap-1 text-[11px] font-medium text-gray-500 hover:text-gray-800 transition"
          >
            {copied ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
            <span>{copied ? 'Copied' : 'Copy Code'}</span>
          </button>
        </div>

        {/* Content Viewport */}
        <div className="flex-1 overflow-auto p-6 min-h-[280px]">
          {error && (
            <div className="bg-amber-50 text-amber-700 text-xs px-3 py-2 rounded-lg border border-amber-200 mb-3">
              {error}
            </div>
          )}

          {activeTab === 'preview' ? (
            <div
              ref={containerRef}
              className="w-full flex items-center justify-center p-4 bg-gray-50/70 border border-gray-100 rounded-xl min-h-[220px]"
              dangerouslySetInnerHTML={{ __html: svgHtml || '<p class="text-xs text-gray-400">Rendering preview...</p>' }}
            />
          ) : (
            <textarea
              value={diagramCode}
              onChange={(e) => setDiagramCode(e.target.value)}
              rows={10}
              className="w-full font-mono text-xs p-4 bg-gray-900 text-gray-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500 resize-none"
            />
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-6 py-3.5 border-t border-gray-100 bg-gray-50/50">
          <span className="text-[11px] text-gray-400">Powered by Mermaid.js & GPT-4o</span>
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
              <span>Insert into Document</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
