// src/app/developers/page.tsx
import React from 'react'
import Link from 'next/link'
import MarketingShell from '@/components/marketing/MarketingShell'
import { Code2, Layers, ArrowRight } from 'lucide-react'

export default function DevelopersPage() {
  return (
    <MarketingShell>
      <section className="py-20 px-4 max-w-5xl mx-auto">
        <div className="mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-50 dark:bg-violet-950/60 border border-violet-200 dark:border-violet-800 text-violet-700 dark:text-violet-300 text-xs font-semibold mb-4">
            <Code2 className="w-3.5 h-3.5" />
            <span>Developer Portal</span>
          </div>
          <h1 className="text-4xl font-extrabold tracking-tight mb-3">
            Built by Engineers, for Engineers
          </h1>
          <p className="text-base text-gray-600 dark:text-gray-400 max-w-2xl">
            Explore DevCollab&apos;s modular Next.js App Router architecture, Yjs CRDT synchronization layer, and Supabase pgvector indexing pipeline.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
          <div className="p-6 rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
            <Layers className="w-5 h-5 text-violet-600 dark:text-violet-400 mb-3" />
            <h2 className="text-base font-bold mb-2">CRDT Sync Architecture</h2>
            <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed">
              TipTap v3 binds directly to a Y.Doc instance synchronized over Supabase Realtime channels (`document-[id]`) with automatic awareness and presence tracking.
            </p>
          </div>
          <div className="p-6 rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
            <Code2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 mb-3" />
            <h2 className="text-base font-bold mb-2">Vector Indexing Pipeline</h2>
            <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed">
              Debounced saves invoke `/api/documents/[id]/index-chunks` to split text, compute OpenAI embeddings, and upsert into `document_chunks` for sub-25ms cosine similarity queries.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link
            href="/api-reference"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-violet-600 hover:bg-violet-700 transition"
          >
            <span>API Reference</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            href="/github"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-900 transition"
          >
            <span>GitHub & Contributing</span>
          </Link>
        </div>
      </section>
    </MarketingShell>
  )
}
