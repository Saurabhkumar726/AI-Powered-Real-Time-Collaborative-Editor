// src/components/landing/SecurityGovernance.tsx
import React from 'react'
import {
  KeyRound,
  Users,
  Activity,
  FileSignature,
  Server,
  ShieldCheck,
} from 'lucide-react'

const CONTROLS = [
  {
    icon: KeyRound,
    title: 'Authentication',
    desc: 'Secure user authentication and session management via Supabase Auth and SSR cookies.',
  },
  {
    icon: Users,
    title: 'Workspace Access',
    desc: 'Controlled access to workspace resources using Owner, Editor, and Viewer roles with Postgres RLS.',
  },
  {
    icon: Activity,
    title: 'Audit Trail',
    desc: 'Track important workspace actions such as document locks and governance events.',
  },
  {
    icon: FileSignature,
    title: 'Sign-Off',
    desc: 'Support controlled review and approval workflows with SHA-256 content snapshots and freeze locks.',
  },
  {
    icon: Server,
    title: 'Secure APIs',
    desc: 'Protected server-side API operations for AI usage limits, Stripe checkout, and webhook verification.',
  },
  {
    icon: ShieldCheck,
    title: 'Environment Security',
    desc: 'Secrets such as Stripe keys and Supabase service-role credentials remain server-side and are never exposed to the browser.',
  },
]

export default function SecurityGovernance() {
  return (
    <section
      id="security"
      aria-labelledby="security-heading"
      className="py-20 border-t border-gray-100 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-900/40"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <span className="inline-block px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-800/80 mb-3">
            Security & Governance
          </span>
          <h2
            id="security-heading"
            className="text-3xl font-extrabold text-gray-900 dark:text-gray-100 tracking-tight sm:text-4xl"
          >
            Built for Controlled Engineering Workflows
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {CONTROLS.map((item) => {
            const Icon = item.icon
            return (
              <div
                key={item.title}
                className="p-6 rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 hover:border-emerald-400 dark:hover:border-emerald-700 transition"
              >
                <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-950/60 flex items-center justify-center text-emerald-600 dark:text-emerald-400 mb-4">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="text-base font-bold text-gray-900 dark:text-gray-100 mb-2">
                  {item.title}
                </h3>
                <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed">
                  {item.desc}
                </p>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
