// src/app/roadmap/page.tsx
import React from 'react'
import MarketingShell from '@/components/marketing/MarketingShell'
import { Map, CheckCircle2, Clock, Sparkles } from 'lucide-react'

const PHASES = [
  {
    status: 'Shipped',
    icon: CheckCircle2,
    color: 'text-emerald-600 dark:text-emerald-400',
    title: 'Real-Time CRDT, AI Suite & Governance',
    items: [
      'Yjs CRDT + Supabase Realtime presence & follow-cursor mode',
      'pgvector RAG Copilot, 29+ Language Translator, Changelog & Grammar Inspector',
      'Knowledge Graph Explorer, Audit Logs, SHA-256 Sign-Offs & Draggable Scratchpad',
    ],
  },
  {
    status: 'In Progress',
    icon: Clock,
    color: 'text-amber-600 dark:text-amber-400',
    title: 'Q1 2027 — Extended Collaboration',
    items: [
      'Live Audio Voice Notes inside threaded document comments',
      '@username member mentions with instant in-app & Slack notifications',
      'Automated document retention & scheduled archival policies',
    ],
  },
  {
    status: 'Planned',
    icon: Sparkles,
    color: 'text-violet-600 dark:text-violet-400',
    title: 'Q2 2027 — Enterprise Scale',
    items: [
      'SAML SSO & SCIM directory provisioning',
      'Custom AI model routing (BYOK for Anthropic, Gemini, and local LLMs)',
      'Offline-first IndexedDB Yjs sync with automatic background reconciliation',
    ],
  },
]

export default function RoadmapPage() {
  return (
    <MarketingShell>
      <section className="py-20 px-4 max-w-4xl mx-auto">
        <div className="mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-50 dark:bg-violet-950/60 border border-violet-200 dark:border-violet-800 text-violet-700 dark:text-violet-300 text-xs font-semibold mb-4">
            <Map className="w-3.5 h-3.5" />
            <span>Public Roadmap</span>
          </div>
          <h1 className="text-4xl font-extrabold tracking-tight mb-3">What We Are Building Next</h1>
          <p className="text-base text-gray-600 dark:text-gray-400">
            Track upcoming capabilities, AI upgrades, and enterprise platform milestones.
          </p>
        </div>

        <div className="space-y-6">
          {PHASES.map((phase) => {
            const Icon = phase.icon
            return (
              <div
                key={phase.title}
                className="p-6 rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900"
              >
                <div className={`inline-flex items-center gap-1.5 text-xs font-bold mb-2 ${phase.color}`}>
                  <Icon className="w-4 h-4" />
                  <span>{phase.status}</span>
                </div>
                <h2 className="text-lg font-bold mb-3">{phase.title}</h2>
                <ul className="space-y-2 text-xs text-gray-600 dark:text-gray-400 list-disc pl-5">
                  {phase.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            )
          })}
        </div>
      </section>
    </MarketingShell>
  )
}
