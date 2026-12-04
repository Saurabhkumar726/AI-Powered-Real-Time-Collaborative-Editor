// src/app/features/page.tsx
import React from 'react'
import Link from 'next/link'
import MarketingShell from '@/components/marketing/MarketingShell'
import {
  Users,
  Bot,
  Calculator,
  Terminal,
  Languages,
  ShieldCheck,
  Network,
  FileCode2,
  GitCommit,
  Mic,
  Share2,
  Columns,
  ArrowRight,
} from 'lucide-react'

const FEATURES = [
  { icon: Users, title: 'Yjs CRDT Real-Time Sync', desc: 'Multi-cursor live editing, presence avatars, and click-to-follow collaborator viewports.' },
  { icon: Bot, title: 'Workspace & Doc RAG Copilot', desc: 'Ask questions across a single document or your entire workspace using pgvector similarity search.' },
  { icon: FileCode2, title: 'Code-to-Doc & Inline AI', desc: 'Convert raw code snippets into structured technical specs, or invoke inline AI anywhere.' },
  { icon: GitCommit, title: 'AI Changelog & Action Items', desc: 'Auto-draft semver release notes and extract assignable Markdown task checklists from meeting notes.' },
  { icon: Calculator, title: 'KaTeX LaTeX Formula Editor', desc: 'Write and preview scientific formulas, matrices, and calculus equations in real time.' },
  { icon: Terminal, title: 'REST API Tester & Code Runner', desc: 'Send live HTTP requests or run JavaScript/TypeScript snippets in a browser sandbox and embed results.' },
  { icon: Languages, title: '29+ Language Translator', desc: 'Translate selections or full documents into English, Hindi, Spanish, Japanese, and 25+ more languages.' },
  { icon: Network, title: 'Wiki Links & Knowledge Graph', desc: 'Connect docs with [[Wiki Links]], inspect incoming backlinks, and explore the SVG workspace graph.' },
  { icon: Mic, title: 'Voice-to-Text Dictation', desc: 'Continuous hands-free speech dictation directly into the TipTap editor canvas.' },
  { icon: Share2, title: 'Passcode & Expiring Share Links', desc: 'Publish read-only or editable public links protected by passcodes and expiration timers.' },
  { icon: ShieldCheck, title: 'SHA-256 Sign-Offs & Audit Logs', desc: 'Cryptographic document approvals, read-only freeze locks, and searchable workspace audit trails.' },
  { icon: Columns, title: 'Split-Screen & Draggable Scratchpad', desc: 'Co-edit side-by-side with a reference doc and keep a freely draggable scratchpad at Alt+S.' },
]

export default function FeaturesPage() {
  return (
    <MarketingShell>
      <section className="py-20 px-4 max-w-7xl mx-auto">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight mb-4">
            Every Tool an Engineering Team Needs
          </h1>
          <p className="text-base text-gray-600 dark:text-gray-400">
            From real-time CRDT collaboration to AI engineering utilities, knowledge graphs, and compliance controls.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-14">
          {FEATURES.map((f) => {
            const Icon = f.icon
            return (
              <div
                key={f.title}
                className="p-6 rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 hover:border-violet-400 dark:hover:border-violet-600 transition group"
              >
                <div className="w-10 h-10 rounded-xl bg-violet-100 dark:bg-violet-950/60 flex items-center justify-center text-violet-600 dark:text-violet-400 mb-4 group-hover:scale-110 transition-transform">
                  <Icon className="w-5 h-5" />
                </div>
                <h2 className="text-base font-bold mb-2">{f.title}</h2>
                <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed">{f.desc}</p>
              </div>
            )
          })}
        </div>

        <div className="text-center">
          <Link
            href="/register"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold text-white bg-violet-600 hover:bg-violet-700 transition shadow-md"
          >
            <span>Start Building Free</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>
    </MarketingShell>
  )
}
