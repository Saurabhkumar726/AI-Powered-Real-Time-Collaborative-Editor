// src/app/integrations/page.tsx
import React from 'react'
import MarketingShell from '@/components/marketing/MarketingShell'
import { Blocks, Database, Webhook, Bot, Globe, Shield } from 'lucide-react'

const INTEGRATIONS = [
  { icon: Database, name: 'Supabase Postgres & Realtime', desc: 'Authentication, Row-Level Security, CRDT broadcast channels, Storage buckets, and pgvector.' },
  { icon: Bot, name: 'OpenAI GPT-4o & Embeddings', desc: 'Powers inline writing, summarization, translation, code-to-doc, and semantic RAG indexing.' },
  { icon: Webhook, name: 'Slack & Discord Webhooks', desc: 'Dispatch formatted event notifications whenever documents are created, updated, or signed.' },
  { icon: Shield, name: 'GitHub & Google OAuth', desc: 'One-click team sign-in with PKCE session exchange via /auth/callback.' },
  { icon: Globe, name: 'Built-in REST API & cURL Tester', desc: 'Test external APIs directly inside any document and embed JSON response cards.' },
  { icon: Blocks, name: 'KaTeX & Mermaid.js', desc: 'Client-side rendering for scientific math equations and live architecture flowcharts.' },
]

export default function IntegrationsPage() {
  return (
    <MarketingShell>
      <section className="py-20 px-4 max-w-6xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <h1 className="text-4xl font-extrabold tracking-tight mb-3">Integrations & Ecosystem</h1>
          <p className="text-base text-gray-600 dark:text-gray-400">
            Connect DevCollab to your database, identity providers, chat channels, and AI pipelines.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {INTEGRATIONS.map((item) => {
            const Icon = item.icon
            return (
              <div
                key={item.name}
                className="p-6 rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900"
              >
                <Icon className="w-6 h-6 text-violet-600 dark:text-violet-400 mb-3" />
                <h2 className="text-base font-bold mb-2">{item.name}</h2>
                <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed">{item.desc}</p>
              </div>
            )
          })}
        </div>
      </section>
    </MarketingShell>
  )
}
