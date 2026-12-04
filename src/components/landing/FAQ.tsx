// src/components/landing/FAQ.tsx
'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { ChevronDown } from 'lucide-react'

const QUESTIONS = [
  {
    q: 'What is DevCollab?',
    a: 'DevCollab is an AI-powered real-time collaborative document editor built with Next.js, TipTap, Yjs CRDTs, Supabase, and OpenAI for engineering teams.',
  },
  {
    q: 'How does real-time collaboration work?',
    a: 'Documents sync using Yjs Conflict-Free Replicated Data Types (CRDTs) over Supabase Realtime broadcast and presence channels, with live collaborator avatars and click-to-follow cursor tracking.',
  },
  {
    q: 'What can the AI engine do?',
    a: 'The AI engine provides document and workspace-wide pgvector RAG Q&A, inline writing/rewriting, tone redrafting, TL;DR summarization, code-to-doc generation, Mermaid diagramming, 29+ language translation, changelog generation, action item extraction, regex generation, and grammar inspection.',
  },
  {
    q: 'Can multiple people edit the same document?',
    a: 'Yes. Multiple collaborators can open and edit the same document simultaneously with conflict-free CRDT merging and live presence indicators.',
  },
  {
    q: 'Does DevCollab support code execution?',
    a: 'Yes. The built-in Code Runner Sandbox executes JavaScript/TypeScript snippets safely inside the browser with captured console logs, and the REST API Tester lets you dispatch HTTP requests and embed formatted responses.',
  },
  {
    q: 'How does semantic search work?',
    a: 'Saved documents are split into chunks, embedded with OpenAI text embeddings, stored in Supabase PostgreSQL with pgvector, and queried via similarity matching.',
  },
  {
    q: 'Is DevCollab free?',
    a: 'Yes. The Free plan is $0/month and includes up to 3 collaborative documents, basic real-time collaboration, and 5 AI requests/day. Pro ($9.99/month) and Team ($24.99/month) unlock higher limits and governance tools.',
  },
  {
    q: 'Can I upgrade my plan?',
    a: 'Yes. You can upgrade anytime via Stripe Checkout on our pricing page or manage your existing subscription from Billing Settings.',
    hasPricingLink: true,
  },
  {
    q: 'How is my data protected?',
    a: 'DevCollab uses Supabase authentication, PostgreSQL Row-Level Security (RLS) to isolate workspaces, server-side API validation for Stripe and AI secrets, read-only document locks, and SHA-256 content sign-offs.',
  },
]

export default function FAQ() {
  const [openIdx, setOpenIdx] = useState<number | null>(0)

  return (
    <section
      id="faq"
      aria-labelledby="landing-faq-heading"
      className="py-20 border-t border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-950"
    >
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <span className="inline-block px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-violet-50 dark:bg-violet-950/60 text-violet-700 dark:text-violet-300 border border-violet-200/80 dark:border-violet-800/80 mb-3">
            FAQ
          </span>
          <h2
            id="landing-faq-heading"
            className="text-3xl font-extrabold text-gray-900 dark:text-gray-100 tracking-tight sm:text-4xl"
          >
            Frequently Asked Questions
          </h2>
        </div>

        <div className="space-y-3">
          {QUESTIONS.map((item, idx) => {
            const isOpen = openIdx === idx
            return (
              <div
                key={item.q}
                className="rounded-2xl border border-gray-200 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-900 overflow-hidden"
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenIdx(isOpen ? null : idx)}
                  className="w-full flex items-center justify-between px-5 py-4 text-left text-sm font-semibold text-gray-900 dark:text-gray-100 focus:outline-hidden focus-visible:ring-2 focus-visible:ring-violet-500"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-gray-400 shrink-0 transition-transform duration-200 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-5 pb-4 pt-2 border-t border-gray-100 dark:border-gray-800 text-xs text-gray-600 dark:text-gray-400 leading-relaxed">
                    {item.a}{' '}
                    {item.hasPricingLink && (
                      <Link
                        href="/pricing"
                        className="font-semibold text-violet-600 dark:text-violet-400 hover:underline"
                      >
                        View Pricing →
                      </Link>
                    )}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
