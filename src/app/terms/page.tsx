// src/app/terms/page.tsx
import React from 'react'
import MarketingShell from '@/components/marketing/MarketingShell'
import { Scale } from 'lucide-react'

export default function TermsPage() {
  return (
    <MarketingShell>
      <article className="py-20 px-4 max-w-3xl mx-auto space-y-6">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-50 dark:bg-violet-950/60 border border-violet-200 dark:border-violet-800 text-violet-700 dark:text-violet-300 text-xs font-semibold">
          <Scale className="w-3.5 h-3.5" />
          <span>Legal · Last updated December 2026</span>
        </div>
        <h1 className="text-4xl font-extrabold tracking-tight">Terms of Service</h1>
        <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
          By accessing or using AI Collaborative Editor (DevCollab), you agree to be bound by these Terms of Service and all applicable laws.
        </p>
        <section className="space-y-2">
          <h2 className="text-lg font-bold">1. Acceptable Use</h2>
          <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed">
            You retain full ownership of all documents, code snippets, and intellectual property created inside your workspaces. You may not use the platform to distribute malware or violate third-party rights.
          </p>
        </section>
        <section className="space-y-2">
          <h2 className="text-lg font-bold">2. Workspace Administration</h2>
          <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed">
            Workspace owners are responsible for managing invite links, member roles (Owner, Editor, Viewer), public share passcodes, and outbound webhook destinations.
          </p>
        </section>
        <section className="space-y-2">
          <h2 className="text-lg font-bold">3. Service Availability</h2>
          <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed">
            We strive for continuous availability and publish real-time service health metrics on our Status page.
          </p>
        </section>
      </article>
    </MarketingShell>
  )
}
