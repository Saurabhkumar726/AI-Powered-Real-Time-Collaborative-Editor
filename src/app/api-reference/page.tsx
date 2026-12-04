// src/app/api-reference/page.tsx
import React from 'react'
import MarketingShell from '@/components/marketing/MarketingShell'
import { Terminal } from 'lucide-react'

const ROUTES = [
  { method: 'POST', path: '/api/ai/ask', desc: 'Query a document with pgvector RAG context.' },
  { method: 'POST', path: '/api/ai/workspace-ask', desc: 'Query across all documents in a workspace.' },
  { method: 'POST', path: '/api/ai/inline', desc: 'Run inline prompt transformation on selected text.' },
  { method: 'POST', path: '/api/ai/summarize', desc: 'Generate an executive TL;DR summary callout.' },
  { method: 'POST', path: '/api/ai/translate', desc: 'Translate markdown text into 29+ languages.' },
  { method: 'POST', path: '/api/ai/tone', desc: 'Redraft prose into Executive, RFC, Pitch, Casual, or Academic tone.' },
  { method: 'POST', path: '/api/ai/code-to-doc', desc: 'Generate structured documentation from source code.' },
  { method: 'POST', path: '/api/ai/diagram', desc: 'Convert natural language into Mermaid.js syntax.' },
  { method: 'POST', path: '/api/ai/changelog', desc: 'Draft semver release notes from document content.' },
  { method: 'POST', path: '/api/ai/action-items', desc: 'Extract markdown task checklists with owners and dates.' },
  { method: 'POST', path: '/api/ai/regex', desc: 'Generate and explain regular expressions with test cases.' },
  { method: 'POST', path: '/api/ai/grammar', desc: 'Inspect text for spelling, grammar, and clarity fixes.' },
  { method: 'POST', path: '/api/documents/[id]/index-chunks', desc: 'Re-index document chunks into pgvector embeddings.' },
  { method: 'POST', path: '/api/webhooks/test', desc: 'Dispatch a formatted Slack or Discord test webhook payload.' },
]

export default function ApiReferencePage() {
  return (
    <MarketingShell>
      <section className="py-20 px-4 max-w-5xl mx-auto">
        <div className="mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-50 dark:bg-violet-950/60 border border-violet-200 dark:border-violet-800 text-violet-700 dark:text-violet-300 text-xs font-semibold mb-4">
            <Terminal className="w-3.5 h-3.5" />
            <span>API Reference</span>
          </div>
          <h1 className="text-4xl font-extrabold tracking-tight mb-3">HTTP Endpoints</h1>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Complete reference of all backend Next.js Route Handlers available in DevCollab.
          </p>
        </div>

        <div className="rounded-2xl border border-gray-200 dark:border-gray-800 overflow-hidden bg-white dark:bg-gray-900">
          <div className="divide-y divide-gray-100 dark:divide-gray-800">
            {ROUTES.map((r) => (
              <div key={r.path} className="p-4 flex flex-col sm:flex-row sm:items-center gap-3">
                <span className="inline-flex w-fit px-2 py-0.5 rounded text-[10px] font-bold font-mono bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300">
                  {r.method}
                </span>
                <code className="text-xs font-mono font-semibold text-violet-600 dark:text-violet-400 sm:w-72 shrink-0">
                  {r.path}
                </code>
                <span className="text-xs text-gray-600 dark:text-gray-400">{r.desc}</span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </MarketingShell>
  )
}
