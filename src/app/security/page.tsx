// src/app/security/page.tsx
import React from 'react'
import MarketingShell from '@/components/marketing/MarketingShell'
import { ShieldCheck, Lock, FileSignature, Database } from 'lucide-react'

export default function SecurityPage() {
  return (
    <MarketingShell>
      <section className="py-20 px-4 max-w-4xl mx-auto space-y-10">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 text-xs font-semibold mb-4">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Security & Data Protection</span>
          </div>
          <h1 className="text-4xl font-extrabold tracking-tight mb-3">
            Enterprise-Grade Security Architecture
          </h1>
          <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
            Every workspace and document is protected by PostgreSQL Row-Level Security (RLS), role-based access control, and cryptographic verification.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              icon: Database,
              title: 'Row-Level Security (RLS)',
              desc: 'Database policies enforced via SECURITY DEFINER functions isolate every workspace, document, comment, and vector chunk.',
            },
            {
              icon: FileSignature,
              title: 'SHA-256 Sign-Offs',
              desc: 'Stakeholders can cryptographically sign document snapshots to prove integrity and detect post-approval modifications.',
            },
            {
              icon: Lock,
              title: 'Locks & Expiring Shares',
              desc: 'Freeze documents in Read-Only Lock Mode and protect public share URLs with passcodes and automatic expiration timestamps.',
            },
          ].map((item) => {
            const Icon = item.icon
            return (
              <div
                key={item.title}
                className="p-6 rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900"
              >
                <Icon className="w-6 h-6 text-emerald-600 dark:text-emerald-400 mb-3" />
                <h2 className="text-sm font-bold mb-2">{item.title}</h2>
                <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed">{item.desc}</p>
              </div>
            )
          })}
        </div>
      </section>
    </MarketingShell>
  )
}
