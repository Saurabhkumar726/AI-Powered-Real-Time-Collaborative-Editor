// src/app/github/page.tsx
import React from 'react'
import Link from 'next/link'
import MarketingShell from '@/components/marketing/MarketingShell'
import { Code2, GitBranch, Terminal, ArrowRight } from 'lucide-react'

export default function GithubPage() {
  return (
    <MarketingShell>
      <section className="py-20 px-4 max-w-4xl mx-auto">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-50 dark:bg-violet-950/60 border border-violet-200 dark:border-violet-800 text-violet-700 dark:text-violet-300 text-xs font-semibold mb-4">
          <GitBranch className="w-3.5 h-3.5" />
          <span>Open Source & Local Setup</span>
        </div>
        <h1 className="text-4xl font-extrabold tracking-tight mb-4">
          Clone, Configure & Contribute
        </h1>
        <p className="text-base text-gray-600 dark:text-gray-400 mb-8">
          Run DevCollab locally with Next.js 16 Turbopack, Supabase, and your OpenAI API key.
        </p>

        <div className="p-6 rounded-2xl bg-gray-950 text-gray-100 font-mono text-xs space-y-3 mb-8 border border-gray-800">
          <div className="flex items-center gap-2 text-emerald-400 font-semibold">
            <Terminal className="w-4 h-4" />
            <span>Quick Start</span>
          </div>
          <pre className="overflow-x-auto text-gray-300">{`cd devcollab
npm install
# Configure .env.local with NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, OPENAI_API_KEY
# Apply supabase/migrations/000_master_schema_consolidated.sql in Supabase SQL Editor
npm run dev`}</pre>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link
            href="/docs"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-violet-600 hover:bg-violet-700 transition"
          >
            <Code2 className="w-4 h-4" />
            <span>Read Documentation</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>
    </MarketingShell>
  )
}
