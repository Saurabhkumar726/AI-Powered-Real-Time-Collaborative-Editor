// src/components/landing/Integrations.tsx
import React from 'react'
import { Database, Cpu, CreditCard, GitBranch, Globe, Webhook, Bot } from 'lucide-react'

const INTEGRATIONS = [
  {
    icon: Database,
    name: 'Supabase',
    desc: 'Authentication, database, realtime infrastructure, and storage.',
    status: 'Available',
  },
  {
    icon: Cpu,
    name: 'PostgreSQL + pgvector',
    desc: 'Semantic vector search for engineering knowledge.',
    status: 'Available',
  },
  {
    icon: Bot,
    name: 'OpenAI',
    desc: 'Powers RAG Copilot, inline writing, translation, and code-to-doc.',
    status: 'Available',
  },
  {
    icon: CreditCard,
    name: 'Stripe',
    desc: 'Secure subscription billing and customer management.',
    status: 'Available',
  },
  {
    icon: GitBranch,
    name: 'GitHub',
    desc: 'OAuth sign-in today, with repository workflow sync planned.',
    status: 'Available',
  },
  {
    icon: Webhook,
    name: 'Slack & Discord',
    desc: 'Outbound workspace event webhooks for document and sign-off updates.',
    status: 'Available',
  },
  {
    icon: Globe,
    name: 'Vercel',
    desc: 'Next.js App Router deployment and edge-ready hosting.',
    status: 'Available',
  },
]

export default function Integrations() {
  return (
    <section
      id="integrations"
      aria-labelledby="integrations-heading"
      className="py-20 border-t border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-950"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <span className="inline-block px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-violet-50 dark:bg-violet-950/60 text-violet-700 dark:text-violet-300 border border-violet-200/80 dark:border-violet-800/80 mb-3">
            Ecosystem
          </span>
          <h2
            id="integrations-heading"
            className="text-3xl font-extrabold text-gray-900 dark:text-gray-100 tracking-tight sm:text-4xl"
          >
            Connect the Tools Your Team Already Uses
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {INTEGRATIONS.map((item) => {
            const Icon = item.icon
            return (
              <div
                key={item.name}
                className="p-5 rounded-2xl border border-gray-200 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-900 flex flex-col justify-between hover:border-violet-400 dark:hover:border-violet-600 transition"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div className="w-9 h-9 rounded-xl bg-violet-100 dark:bg-violet-950/60 flex items-center justify-center text-violet-600 dark:text-violet-400">
                      <Icon className="w-4 h-4" />
                    </div>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200/60 dark:border-emerald-900/60">
                      {item.status}
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-gray-900 dark:text-gray-100 mb-1">
                    {item.name}
                  </h3>
                  <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
