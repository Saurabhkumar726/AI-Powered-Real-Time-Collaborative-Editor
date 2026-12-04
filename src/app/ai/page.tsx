// src/app/ai/page.tsx
import React from 'react'
import Link from 'next/link'
import MarketingShell from '@/components/marketing/MarketingShell'
import { Bot, Sparkles, Languages, GitCommit, Code2, CheckCheck, ArrowRight } from 'lucide-react'

const AI_MODULES = [
  { icon: Bot, title: 'pgvector RAG Copilot', desc: 'Query your current document or entire workspace knowledge base with semantic chunk retrieval.' },
  { icon: Sparkles, title: 'Inline AI & Tone Redrafter', desc: 'Rewrite paragraphs in Executive, RFC, Pitch, Casual, or Academic tones without leaving the canvas.' },
  { icon: Languages, title: '29+ Language Translator', desc: 'Translate full documents or selections while preserving Markdown headers, lists, and code blocks.' },
  { icon: GitCommit, title: 'Changelog & Action Items', desc: 'Generate semver release notes from diffs and extract assignable task checklists from meeting notes.' },
  { icon: Code2, title: 'Code-to-Doc & Regex Playground', desc: 'Turn source code into technical documentation or generate and live-test regular expressions.' },
  { icon: CheckCheck, title: 'Grammar & Clarity Inspector', desc: 'Detect spelling, grammar, and conciseness improvements with 1-click accept fixes.' },
]

export default function AiOverviewPage() {
  return (
    <MarketingShell>
      <section className="py-20 px-4 max-w-6xl mx-auto">
        <div className="text-center max-w-3xl mx-auto mb-14">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-50 dark:bg-violet-950/60 border border-violet-200 dark:border-violet-800 text-violet-700 dark:text-violet-300 text-xs font-semibold mb-4">
            <Bot className="w-3.5 h-3.5" />
            <span>AI Engineering Suite</span>
          </div>
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight mb-4">
            Context-Aware AI Built Into Every Keystroke
          </h1>
          <p className="text-base text-gray-600 dark:text-gray-400">
            Powered by OpenAI models and Supabase pgvector embeddings for fast, accurate, markdown-preserving assistance.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          {AI_MODULES.map((m) => {
            const Icon = m.icon
            return (
              <div
                key={m.title}
                className="p-6 rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900"
              >
                <Icon className="w-6 h-6 text-violet-600 dark:text-violet-400 mb-3" />
                <h2 className="text-base font-bold mb-2">{m.title}</h2>
                <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed">{m.desc}</p>
              </div>
            )
          })}
        </div>

        <div className="text-center">
          <Link
            href="/ai/docs"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold text-white bg-violet-600 hover:bg-violet-700 transition"
          >
            <span>Explore AI Documentation</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>
    </MarketingShell>
  )
}
