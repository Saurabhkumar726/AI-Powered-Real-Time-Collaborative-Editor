// src/app/ai/docs/page.tsx
import React from 'react'
import MarketingShell from '@/components/marketing/MarketingShell'
import { BookOpen } from 'lucide-react'

const ENDPOINTS = [
  { path: '/api/ai/ask', purpose: 'Document-scoped RAG question answering using pgvector similarity search.' },
  { path: '/api/ai/workspace-ask', purpose: 'Cross-document workspace-wide semantic search and synthesis.' },
  { path: '/api/ai/inline', purpose: 'Inline prompt completion, expansion, and refactoring at cursor.' },
  { path: '/api/ai/translate', purpose: 'Markdown-safe translation across 29+ languages including English & Hindi.' },
  { path: '/api/ai/diagram', purpose: 'Natural language to Mermaid.js flowchart/architecture diagram generation.' },
  { path: '/api/ai/changelog', purpose: 'Automated semver release notes from document revisions.' },
  { path: '/api/ai/action-items', purpose: 'Extracts structured checklists with owners and deadlines.' },
  { path: '/api/ai/regex', purpose: 'Generates regex patterns, flags, and matching/non-matching test examples.' },
  { path: '/api/ai/grammar', purpose: 'Structured spelling, grammar, and clarity diff suggestions.' },
]

export default function AiDocsPage() {
  return (
    <MarketingShell>
      <section className="py-20 px-4 max-w-4xl mx-auto">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-50 dark:bg-violet-950/60 border border-violet-200 dark:border-violet-800 text-violet-700 dark:text-violet-300 text-xs font-semibold mb-4">
          <BookOpen className="w-3.5 h-3.5" />
          <span>AI Documentation</span>
        </div>
        <h1 className="text-4xl font-extrabold tracking-tight mb-3">AI Endpoints & Vector Pipeline</h1>
        <p className="text-sm text-gray-600 dark:text-gray-400 mb-10">
          Every AI capability in DevCollab runs through dedicated Next.js App Router endpoints with structured JSON or streaming responses.
        </p>

        <div className="space-y-3">
          {ENDPOINTS.map((ep) => (
            <div
              key={ep.path}
              className="p-4 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
            >
              <code className="text-xs font-mono font-bold text-violet-600 dark:text-violet-400">
                POST {ep.path}
              </code>
              <span className="text-xs text-gray-600 dark:text-gray-400">{ep.purpose}</span>
            </div>
          ))}
        </div>
      </section>
    </MarketingShell>
  )
}
