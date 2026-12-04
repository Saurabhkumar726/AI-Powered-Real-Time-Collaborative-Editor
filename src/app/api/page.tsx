// src/app/api/page.tsx
import React from 'react'
import Link from 'next/link'
import MarketingShell from '@/components/marketing/MarketingShell'
import { Terminal, ArrowRight } from 'lucide-react'

export default function ApiPlatformPage() {
  return (
    <MarketingShell>
      <section className="py-20 px-4 max-w-4xl mx-auto">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-50 dark:bg-violet-950/60 border border-violet-200 dark:border-violet-800 text-violet-700 dark:text-violet-300 text-xs font-semibold mb-4">
          <Terminal className="w-3.5 h-3.5" />
          <span>DevCollab API Platform</span>
        </div>
        <h1 className="text-4xl font-extrabold tracking-tight mb-4">
          Programmable AI & Document Workflows
        </h1>
        <p className="text-base text-gray-600 dark:text-gray-400 mb-8 leading-relaxed">
          Automate document indexing, webhook dispatches, semantic RAG queries, and AI transformations via Next.js App Router JSON APIs.
        </p>

        <div className="p-6 rounded-2xl bg-gray-950 text-emerald-400 font-mono text-xs overflow-x-auto mb-8 border border-gray-800">
          <pre>{`curl -X POST https://your-domain.com/api/ai/translate \\
  -H "Content-Type: application/json" \\
  -d '{
    "text": "# Architecture Spec\\nAll nodes sync via Yjs CRDT.",
    "targetLanguage": "English (US / UK)"
  }'`}</pre>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link
            href="/api-reference"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-violet-600 hover:bg-violet-700 transition"
          >
            <span>Open API Reference</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            href="/developers"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-900 transition"
          >
            <span>Developer Portal</span>
          </Link>
        </div>
      </section>
    </MarketingShell>
  )
}
