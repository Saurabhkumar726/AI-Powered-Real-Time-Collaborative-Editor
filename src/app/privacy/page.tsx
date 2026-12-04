// src/app/privacy/page.tsx
import React from 'react'
import MarketingShell from '@/components/marketing/MarketingShell'
import { Shield } from 'lucide-react'

export default function PrivacyPage() {
  return (
    <MarketingShell>
      <article className="py-20 px-4 max-w-3xl mx-auto space-y-6">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-50 dark:bg-violet-950/60 border border-violet-200 dark:border-violet-800 text-violet-700 dark:text-violet-300 text-xs font-semibold">
          <Shield className="w-3.5 h-3.5" />
          <span>Legal · Last updated December 2026</span>
        </div>
        <h1 className="text-4xl font-extrabold tracking-tight">Privacy Policy</h1>
        <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
          AI Collaborative Editor (DevCollab) respects your privacy. We collect only the information required to authenticate your account, persist your collaborative documents, and provide AI-assisted features you explicitly invoke.
        </p>
        <section className="space-y-2">
          <h2 className="text-lg font-bold">1. Data We Collect</h2>
          <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed">
            Account profile details (name, email, avatar URL), workspace membership roles, document content, version snapshots, and pgvector embeddings generated for semantic search.
          </p>
        </section>
        <section className="space-y-2">
          <h2 className="text-lg font-bold">2. AI Processing</h2>
          <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed">
            Text sent to AI endpoints (Copilot, Translator, Summarizer, Grammar, Changelog) is processed solely to fulfill your request and is never sold to third parties.
          </p>
        </section>
        <section className="space-y-2">
          <h2 className="text-lg font-bold">3. Data Deletion & Control</h2>
          <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed">
            Workspace owners can permanently delete documents from Trash or delete entire workspaces at any time, cascading removal across Postgres tables and storage buckets.
          </p>
        </section>
      </article>
    </MarketingShell>
  )
}
