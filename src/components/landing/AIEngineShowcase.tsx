// src/components/landing/AIEngineShowcase.tsx
import React from 'react'
import { Bot, Search, Sparkles, FileText, Code2, Compass } from 'lucide-react'

const AI_FEATURES = [
  {
    icon: Search,
    title: 'Semantic Search',
    desc: 'Search technical knowledge using meaning, not just keywords.',
  },
  {
    icon: Bot,
    title: 'RAG Copilot',
    desc: 'Ask questions against workspace knowledge.',
  },
  {
    icon: Sparkles,
    title: 'Context-Aware AI',
    desc: 'Use document and workspace context.',
  },
  {
    icon: Code2,
    title: 'Code Assistance',
    desc: 'Explain, generate, refactor, and analyze code.',
  },
  {
    icon: Compass,
    title: 'Knowledge Discovery',
    desc: 'Find related documents and technical references.',
  },
]

const MOCK_RESULTS = [
  {
    title: 'Auth & Middleware Architecture.md',
    location: 'src/lib/supabase/middleware.ts',
    score: '0.94',
    type: 'Document',
  },
  {
    title: 'OAuth PKCE Callback Flow',
    location: 'src/app/auth/callback/route.ts',
    score: '0.91',
    type: 'Code Reference',
  },
  {
    title: 'Row-Level Security Policies',
    location: 'supabase/migrations/004_fix_rls_recursion.sql',
    score: '0.88',
    type: 'Document',
  },
]

export default function AIEngineShowcase() {
  return (
    <section
      id="ai-engine"
      aria-labelledby="ai-engine-heading"
      className="py-20 border-t border-gray-100 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-900/40"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-14">
          <span className="inline-block px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-violet-50 dark:bg-violet-950/60 text-violet-700 dark:text-violet-300 border border-violet-200/80 dark:border-violet-800/80 mb-3">
            AI Engine
          </span>
          <h2
            id="ai-engine-heading"
            className="text-3xl font-extrabold text-gray-900 dark:text-gray-100 tracking-tight sm:text-4xl"
          >
            Your Engineering Knowledge, Powered by AI
          </h2>
          <p className="mt-3 text-base text-gray-500 dark:text-gray-400">
            Turn your documents, code, specifications, and workspace knowledge into an intelligent engineering assistant.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
          {/* LEFT SIDE: Interactive-looking AI Assistant Panel */}
          <div className="rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-xl overflow-hidden">
            <div className="px-4 py-3 bg-gray-50 dark:bg-gray-800/80 border-b border-gray-200 dark:border-gray-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-lg bg-violet-600 flex items-center justify-center text-white">
                  <Bot className="w-3.5 h-3.5" />
                </div>
                <span className="text-xs font-bold text-gray-900 dark:text-gray-100">
                  DevCollab Workspace Copilot
                </span>
              </div>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-violet-100 dark:bg-violet-950 text-violet-700 dark:text-violet-300">
                pgvector RAG
              </span>
            </div>

            <div className="p-5 sm:p-6 space-y-4">
              {/* User message */}
              <div className="flex justify-end">
                <div className="max-w-[85%] px-4 py-2.5 rounded-2xl rounded-tr-sm bg-violet-600 text-white text-xs font-medium shadow-xs">
                  Find the authentication flow used in this project.
                </div>
              </div>

              {/* AI message */}
              <div className="flex items-start gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-violet-100 dark:bg-violet-950 flex items-center justify-center text-violet-600 dark:text-violet-400 shrink-0 mt-0.5">
                  <Sparkles className="w-3.5 h-3.5" />
                </div>
                <div className="flex-1 space-y-3">
                  <div className="px-4 py-3 rounded-2xl rounded-tl-sm bg-gray-100 dark:bg-gray-800 text-xs text-gray-800 dark:text-gray-200 leading-relaxed">
                    I found <span className="font-bold text-violet-600 dark:text-violet-400">4 relevant documents</span> and{' '}
                    <span className="font-bold text-violet-600 dark:text-violet-400">12 matching code references</span> using Supabase SSR session cookies and PKCE OAuth exchange.
                  </div>

                  {/* Retrieved Sources */}
                  <div className="space-y-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block">
                      Relevant Documents & Code References
                    </span>
                    {MOCK_RESULTS.map((res) => (
                      <div
                        key={res.title}
                        className="p-3 rounded-xl border border-gray-200 dark:border-gray-800 bg-gray-50/70 dark:bg-gray-950/60 flex items-center justify-between gap-3"
                      >
                        <div className="flex items-start gap-2.5 min-w-0">
                          <FileText className="w-4 h-4 text-violet-500 shrink-0 mt-0.5" />
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-gray-900 dark:text-gray-100 truncate">
                              {res.title}
                            </p>
                            <p className="text-[11px] font-mono text-gray-500 dark:text-gray-400 truncate">
                              {res.location}
                            </p>
                          </div>
                        </div>
                        <div className="text-right shrink-0">
                          <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300">
                            {res.score} match
                          </span>
                          <span className="block text-[10px] text-gray-400 mt-0.5">{res.type}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT SIDE: Feature List */}
          <div className="space-y-4">
            {AI_FEATURES.map((item) => {
              const Icon = item.icon
              return (
                <div
                  key={item.title}
                  className="p-4 rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 flex items-start gap-4 hover:border-violet-400 dark:hover:border-violet-600 transition"
                >
                  <div className="w-10 h-10 rounded-xl bg-violet-100 dark:bg-violet-950/60 flex items-center justify-center text-violet-600 dark:text-violet-400 shrink-0">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-gray-900 dark:text-gray-100">
                      {item.title}
                    </h3>
                    <p className="text-xs text-gray-600 dark:text-gray-400 mt-1 leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
