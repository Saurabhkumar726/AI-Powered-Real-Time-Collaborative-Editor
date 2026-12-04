// src/app/help/page.tsx
'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import MarketingShell from '@/components/marketing/MarketingShell'
import { HelpCircle, Search, ChevronDown } from 'lucide-react'

const FAQS = [
  {
    q: 'How does real-time collaboration work without conflicts?',
    a: 'DevCollab uses Yjs Conflict-Free Replicated Data Types (CRDTs) synchronized over Supabase Realtime channels. Every edit merges deterministically across all connected peers.',
  },
  {
    q: 'How do I recover a deleted document?',
    a: 'Open your workspace and switch to the Trash tab. Click Restore on any soft-deleted document to bring it back to Active Documents immediately.',
  },
  {
    q: 'Why does voice dictation need microphone permission?',
    a: 'Voice dictation uses your browser Web Speech API locally to transcribe your voice directly into the editor. Grant microphone access when prompted, and click Voice again anytime to pause or resume.',
  },
  {
    q: 'Can I share a document with someone who does not have an account?',
    a: 'Yes! Click Share in the editor toolbar, generate a public link, and optionally add a passcode and expiration date. Recipients can view it at /share/[token].',
  },
  {
    q: 'How do I switch between Light Mode and Dark Mode?',
    a: 'Click the Sun/Moon icon in the top navigation bar or inside the editor header. Your preference is saved in localStorage and applied automatically on future visits.',
  },
]

export default function HelpPage() {
  const [query, setQuery] = useState('')
  const [openIdx, setOpenIdx] = useState<number | null>(0)

  const filtered = FAQS.filter(
    (item) =>
      item.q.toLowerCase().includes(query.toLowerCase()) ||
      item.a.toLowerCase().includes(query.toLowerCase())
  )

  return (
    <MarketingShell>
      <section className="py-20 px-4 max-w-3xl mx-auto">
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-50 dark:bg-violet-950/60 border border-violet-200 dark:border-violet-800 text-violet-700 dark:text-violet-300 text-xs font-semibold mb-4">
            <HelpCircle className="w-3.5 h-3.5" />
            <span>Help Center</span>
          </div>
          <h1 className="text-4xl font-extrabold tracking-tight mb-3">
            Frequently Asked Questions
          </h1>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Search troubleshooting tips, collaboration guides, and account answers.
          </p>
        </div>

        <div className="relative mb-8">
          <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search help articles..."
            className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 focus:outline-hidden focus:ring-2 focus:ring-violet-500"
          />
        </div>

        <div className="space-y-3 mb-10">
          {filtered.map((item, idx) => {
            const isOpen = openIdx === idx
            return (
              <div
                key={item.q}
                className="rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setOpenIdx(isOpen ? null : idx)}
                  className="w-full flex items-center justify-between px-5 py-4 text-left text-sm font-semibold"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-gray-400 transition-transform ${isOpen ? 'rotate-180' : ''}`}
                  />
                </button>
                {isOpen && (
                  <div className="px-5 pb-4 text-xs text-gray-600 dark:text-gray-400 leading-relaxed border-t border-gray-100 dark:border-gray-800 pt-3">
                    {item.a}
                  </div>
                )}
              </div>
            )
          })}
        </div>

        <div className="text-center text-xs text-gray-500 dark:text-gray-400">
          Still stuck?{' '}
          <Link href="/contact" className="text-violet-600 dark:text-violet-400 font-semibold hover:underline">
            Contact Support
          </Link>
        </div>
      </section>
    </MarketingShell>
  )
}
