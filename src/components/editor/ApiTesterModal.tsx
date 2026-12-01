// src/components/editor/ApiTesterModal.tsx
'use client'

import React, { useState } from 'react'
import type { Editor } from '@tiptap/react'
import {
  Send,
  X,
  Loader2,
  Check,
  ArrowRight,
  Globe,
  Clock,
  Code2,
  Copy,
} from 'lucide-react'

interface Props {
  editor: Editor | null
  isOpen: boolean
  onClose: () => void
}

export default function ApiTesterModal({ editor, isOpen, onClose }: Props) {
  const [method, setMethod] = useState<'GET' | 'POST' | 'PUT' | 'DELETE'>('GET')
  const [url, setUrl] = useState('https://jsonplaceholder.typicode.com/posts/1')
  const [body, setBody] = useState('{\n  "title": "foo",\n  "body": "bar",\n  "userId": 1\n}')
  const [headers, setHeaders] = useState('{\n  "Content-Type": "application/json"\n}')
  const [response, setResponse] = useState<any>(null)
  const [statusCode, setStatusCode] = useState<number | null>(null)
  const [statusText, setStatusText] = useState('')
  const [latency, setLatency] = useState<number | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)

  if (!isOpen) return null

  const handleSend = async () => {
    if (!url.trim()) return
    setLoading(true)
    setError('')
    setResponse(null)
    setStatusCode(null)

    const startTime = performance.now()

    try {
      let parsedHeaders: Record<string, string> = {}
      try {
        if (headers.trim()) parsedHeaders = JSON.parse(headers)
      } catch {
        throw new Error('Invalid JSON headers')
      }

      const reqInit: RequestInit = {
        method,
        headers: parsedHeaders,
      }

      if (method === 'POST' || method === 'PUT') {
        reqInit.body = body
      }

      const res = await fetch(url, reqInit)
      const duration = Math.round(performance.now() - startTime)
      setLatency(duration)
      setStatusCode(res.status)
      setStatusText(res.statusText)

      const contentType = res.headers.get('content-type') || ''
      if (contentType.includes('application/json')) {
        const json = await res.json()
        setResponse(json)
      } else {
        const text = await res.text()
        setResponse(text)
      }
    } catch (err: any) {
      setError(err.message || 'Request failed')
    } finally {
      setLoading(false)
    }
  }

  const handleInsert = () => {
    if (!editor) return

    const formattedResponse =
      typeof response === 'object' ? JSON.stringify(response, null, 2) : response

    const markdown = `
### 🌐 API Endpoint: \`${method} ${url}\`

**Example Request:**
\`\`\`bash
curl -X ${method} "${url}" \\
  -H "Content-Type: application/json"${method !== 'GET' ? ` \\\n  -d '${body.replace(/\n/g, '')}'` : ''}
\`\`\`

${statusCode ? `**Response Status**: \`${statusCode} ${statusText}\` (${latency}ms)` : ''}

**Example JSON Response:**
\`\`\`json
${formattedResponse || '{\n  "status": "success"\n}'}
\`\`\`
`
    editor.chain().focus().insertContent(`\n${markdown}\n`).run()
    onClose()
  }

  const handleCopyCurl = () => {
    const curl = `curl -X ${method} "${url}" -H "Content-Type: application/json"${
      method !== 'GET' ? ` -d '${body.replace(/\n/g, '')}'` : ''
    }`
    navigator.clipboard.writeText(curl)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-blue-100 flex items-center justify-center text-blue-600">
              <Globe className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-gray-900">Interactive REST API Tester</h2>
              <p className="text-xs text-gray-500">Test live endpoints and generate documentation cards</p>
            </div>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-auto p-6 space-y-4">
          {error && (
            <div className="bg-red-50 text-red-600 text-xs px-3.5 py-2.5 rounded-lg border border-red-200">
              {error}
            </div>
          )}

          {/* URL Input Bar */}
          <div className="flex gap-2">
            <select
              value={method}
              onChange={(e) => setMethod(e.target.value as any)}
              className="bg-gray-100 border border-gray-200 text-xs font-bold rounded-xl px-3 py-2.5 focus:ring-2 focus:ring-violet-500 outline-none"
            >
              <option value="GET">GET</option>
              <option value="POST">POST</option>
              <option value="PUT">PUT</option>
              <option value="DELETE">DELETE</option>
            </select>

            <input
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://api.example.com/v1/..."
              className="flex-1 border border-gray-200 rounded-xl px-4 py-2 text-xs font-mono focus:ring-2 focus:ring-violet-500 outline-none"
            />

            <button
              onClick={handleSend}
              disabled={loading || !url.trim()}
              className="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white px-4 py-2 rounded-xl text-xs font-semibold transition"
            >
              {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
              <span>Send</span>
            </button>
          </div>

          {/* Request Body (if POST/PUT) */}
          {(method === 'POST' || method === 'PUT') && (
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">JSON Request Body</label>
              <textarea
                rows={3}
                value={body}
                onChange={(e) => setBody(e.target.value)}
                className="w-full font-mono text-xs p-3 bg-gray-900 text-gray-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500 resize-none"
              />
            </div>
          )}

          {/* Response Viewer */}
          {statusCode && (
            <div className="space-y-2 pt-2 border-t border-gray-100">
              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span
                    className={`font-bold px-2 py-0.5 rounded-full ${
                      statusCode < 300
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : 'bg-red-50 text-red-700 border border-red-200'
                    }`}
                  >
                    {statusCode} {statusText}
                  </span>
                  <span className="text-gray-400 flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {latency}ms
                  </span>
                </div>

                <button
                  onClick={handleCopyCurl}
                  className="text-[11px] text-gray-500 hover:text-gray-800 flex items-center gap-1"
                >
                  {copied ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                  <span>Copy cURL</span>
                </button>
              </div>

              <div className="max-h-56 overflow-y-auto bg-gray-900 text-gray-100 p-4 rounded-xl font-mono text-xs leading-relaxed">
                {typeof response === 'object' ? JSON.stringify(response, null, 2) : response}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-6 py-3.5 border-t border-gray-100 bg-gray-50/50">
          <span className="text-[11px] text-gray-400">Direct in-browser HTTP client</span>
          <div className="flex gap-2">
            <button
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-100 rounded-xl transition"
            >
              Cancel
            </button>
            <button
              onClick={handleInsert}
              className="flex items-center gap-1.5 bg-violet-600 hover:bg-violet-700 text-white px-5 py-2 rounded-xl text-xs font-semibold transition"
            >
              <span>Insert API Docs</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
