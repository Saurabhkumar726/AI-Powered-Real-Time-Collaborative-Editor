// src/app/cookies/page.tsx
import React from 'react'
import MarketingShell from '@/components/marketing/MarketingShell'
import { Cookie } from 'lucide-react'

export default function CookiesPage() {
  return (
    <MarketingShell>
      <article className="py-20 px-4 max-w-3xl mx-auto space-y-6">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-50 dark:bg-violet-950/60 border border-violet-200 dark:border-violet-800 text-violet-700 dark:text-violet-300 text-xs font-semibold">
          <Cookie className="w-3.5 h-3.5" />
          <span>Cookie Policy</span>
        </div>
        <h1 className="text-4xl font-extrabold tracking-tight">Cookie & Local Storage Policy</h1>
        <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
          DevCollab uses strictly necessary authentication cookies and browser localStorage to keep your session secure and preserve your workspace preferences.
        </p>
        <div className="p-5 rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 space-y-3 text-xs text-gray-600 dark:text-gray-400">
          <p><strong className="text-gray-900 dark:text-gray-100">Supabase Auth Cookies:</strong> Maintain your authenticated session securely across page reloads and API requests.</p>
          <p><strong className="text-gray-900 dark:text-gray-100">Theme Preference (`devcollab-theme`):</strong> Remembers your Light or Dark mode selection.</p>
          <p><strong className="text-gray-900 dark:text-gray-100">Quick Scratchpad (`devcollab-quick-scratchpad`):</strong> Stores your local scratchpad notes and floating window coordinates.</p>
        </div>
      </article>
    </MarketingShell>
  )
}
