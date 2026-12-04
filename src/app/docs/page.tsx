// src/app/docs/page.tsx
import React from 'react'
import Link from 'next/link'
import MarketingShell from '@/components/marketing/MarketingShell'
import { BookOpen, Keyboard, Sparkles, Users, Share2, ArrowRight } from 'lucide-react'

const GUIDES = [
  {
    icon: Users,
    title: '1. Workspaces & Permissions',
    body: 'Create workspaces from /dashboard, invite teammates via 1-click invite links (/join/[code]) with Owner, Editor, or Viewer roles, and manage workspaces via the three-dot menu.',
  },
  {
    icon: Keyboard,
    title: '2. Shortcuts & Quick Tools',
    body: 'Press Cmd/Ctrl+K to open the global Command Palette, Alt+S to toggle the draggable Quick Scratchpad, and use the top toolbar for Headings, Checklists, Math, Code Runner, and API Tester.',
  },
  {
    icon: Sparkles,
    title: '3. AI Copilot & Engineering Utilities',
    body: 'Click "Ask AI" for inline edits, open the AI sidebar for pgvector RAG Q&A, or use Diagram, Tone, Code-to-Doc, Translate (29+ languages), Changelog, Tasks, Regex, and Grammar tools.',
  },
  {
    icon: Share2,
    title: '4. Sharing, Sign-Offs & Versioning',
    body: 'Generate public share links with optional passcodes and expiration dates, freeze documents with Lock Mode, record SHA-256 cryptographic sign-offs, and restore snapshots from Version History.',
  },
]

export default function DocsPage() {
  return (
    <MarketingShell>
      <section className="py-20 px-4 max-w-5xl mx-auto">
        <div className="mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-50 dark:bg-violet-950/60 border border-violet-200 dark:border-violet-800 text-violet-700 dark:text-violet-300 text-xs font-semibold mb-4">
            <BookOpen className="w-3.5 h-3.5" />
            <span>User Documentation</span>
          </div>
          <h1 className="text-4xl font-extrabold tracking-tight mb-3">
            Getting Started with DevCollab
          </h1>
          <p className="text-base text-gray-600 dark:text-gray-400">
            Learn how to collaborate in real time, organize documents with Wiki Links & Tags, and use AI tools effectively.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
          {GUIDES.map((g) => {
            const Icon = g.icon
            return (
              <div
                key={g.title}
                className="p-6 rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900"
              >
                <div className="w-9 h-9 rounded-lg bg-violet-100 dark:bg-violet-950/60 flex items-center justify-center text-violet-600 dark:text-violet-400 mb-3">
                  <Icon className="w-4 h-4" />
                </div>
                <h2 className="text-base font-bold mb-2">{g.title}</h2>
                <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed">{g.body}</p>
              </div>
            )
          })}
        </div>

        <div className="flex flex-wrap gap-3">
          <Link
            href="/ai/docs"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-violet-600 text-white hover:bg-violet-700 transition"
          >
            <span>Read AI Feature Docs</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
          <Link
            href="/api-reference"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-900 transition"
          >
            <span>View API Reference</span>
          </Link>
        </div>
      </section>
    </MarketingShell>
  )
}
