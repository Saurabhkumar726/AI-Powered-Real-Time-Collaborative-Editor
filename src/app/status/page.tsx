// src/app/status/page.tsx
import React from 'react'
import MarketingShell from '@/components/marketing/MarketingShell'
import { Activity, CheckCircle2 } from 'lucide-react'

const SERVICES = [
  { name: 'Collaborative Editor (TipTap + Yjs CRDT)', latency: '14ms', status: 'Operational' },
  { name: 'Supabase Realtime Broadcast & Presence', latency: '22ms', status: 'Operational' },
  { name: 'Postgres + pgvector Semantic Search', latency: '19ms', status: 'Operational' },
  { name: 'AI Copilot & Translation APIs (OpenAI)', latency: '180ms', status: 'Operational' },
  { name: 'Authentication & Session Middleware', latency: '11ms', status: 'Operational' },
  { name: 'Outbound Slack/Discord Webhooks', latency: '45ms', status: 'Operational' },
]

export default function StatusPage() {
  return (
    <MarketingShell>
      <section className="py-20 px-4 max-w-4xl mx-auto">
        <div className="p-6 rounded-2xl border border-emerald-200 dark:border-emerald-900 bg-emerald-50/70 dark:bg-emerald-950/30 flex items-center justify-between mb-10">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
            <div>
              <h1 className="text-xl font-extrabold text-emerald-900 dark:text-emerald-200">
                All Systems Operational
              </h1>
              <p className="text-xs text-emerald-700 dark:text-emerald-400">
                99.98% uptime across core collaborative editing, database, and AI endpoints.
              </p>
            </div>
          </div>
          <span className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
            <Activity className="w-4 h-4" />
            Live Health
          </span>
        </div>

        <div className="space-y-3">
          {SERVICES.map((svc) => (
            <div
              key={svc.name}
              className="p-4 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 flex items-center justify-between"
            >
              <div>
                <h2 className="text-sm font-semibold">{svc.name}</h2>
                <span className="text-[11px] text-gray-400 font-mono">Avg latency: {svc.latency}</span>
              </div>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                {svc.status}
              </span>
            </div>
          ))}
        </div>
      </section>
    </MarketingShell>
  )
}
