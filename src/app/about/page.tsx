// src/app/about/page.tsx
import React from 'react'
import Link from 'next/link'
import MarketingShell from '@/components/marketing/MarketingShell'
import { Sparkles, Cpu, Users, ShieldCheck, ArrowRight, Layers } from 'lucide-react'

export default function AboutPage() {
  return (
    <MarketingShell>
      <section className="py-20 px-4 max-w-5xl mx-auto">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-50 dark:bg-violet-950/60 border border-violet-200 dark:border-violet-800 text-violet-700 dark:text-violet-300 text-xs font-semibold mb-4">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Our Mission & Architecture</span>
          </div>
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight mb-5">
            Built for Engineering Teams Who Ship Together
          </h1>
          <p className="text-base text-gray-600 dark:text-gray-400 leading-relaxed">
            DevCollab (AI Collaborative Editor) combines conflict-free real-time editing with semantic AI intelligence so technical teams can draft RFCs, API docs, architecture diagrams, and release notes in one unified workspace.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
          {[
            {
              icon: Users,
              title: 'Zero-Conflict Collaboration',
              desc: 'Powered by Yjs CRDTs over Supabase Realtime channels so multiple engineers can edit the same document simultaneously without overwrites.',
            },
            {
              icon: Cpu,
              title: 'Semantic AI Memory',
              desc: 'Documents are automatically chunked and embedded into 1536-dimensional pgvector indexes for accurate document and workspace-wide RAG Q&A.',
            },
            {
              icon: ShieldCheck,
              title: 'Enterprise Governance',
              desc: 'Role-based workspace permissions, read-only freeze locks, SHA-256 cryptographic sign-offs, and compliance audit logging out of the box.',
            },
          ].map((item) => {
            const Icon = item.icon
            return (
              <div
                key={item.title}
                className="p-6 rounded-2xl border border-gray-200 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-900/60"
              >
                <div className="w-10 h-10 rounded-xl bg-violet-100 dark:bg-violet-950/60 flex items-center justify-center text-violet-600 dark:text-violet-400 mb-4">
                  <Icon className="w-5 h-5" />
                </div>
                <h2 className="text-base font-bold mb-2">{item.title}</h2>
                <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed">{item.desc}</p>
              </div>
            )
          })}
        </div>

        <div className="p-8 rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 text-violet-600 dark:text-violet-400 text-xs font-bold uppercase tracking-wider mb-1">
              <Layers className="w-4 h-4" />
              <span>Modern Tech Stack</span>
            </div>
            <h3 className="text-xl font-bold mb-2">Next.js 16 · React 19 · Yjs · TipTap · Supabase · OpenAI</h3>
            <p className="text-xs text-gray-500 dark:text-gray-400 max-w-xl">
              Designed from the ground up with TypeScript strictness, edge-ready middleware, and Tailwind CSS v4 dark/light theming.
            </p>
          </div>
          <Link
            href="/register"
            className="shrink-0 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-violet-600 hover:bg-violet-700 transition"
          >
            <span>Try DevCollab Free</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>
    </MarketingShell>
  )
}
