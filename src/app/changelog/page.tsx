// src/app/changelog/page.tsx
import React from 'react'
import MarketingShell from '@/components/marketing/MarketingShell'
import { GitCommit } from 'lucide-react'

const RELEASES = [
  {
    version: 'v2.4.0',
    date: 'December 2026',
    badge: 'Latest',
    items: [
      'Workspace Three-Dot Menu with Rename, Duplicate, Copy Link & Delete Confirmation.',
      'Freely draggable Quick Scratchpad pill and floating window with viewport persistence.',
      'Full Tailwind v4 Dark Mode across Toolbar, Sidebar, Presence Bar, and Public Pages.',
      '29+ Language AI Document Translator with English-first support and multi-tier fallback.',
    ],
  },
  {
    version: 'v2.3.0',
    date: 'November 2026',
    badge: 'AI & Sandbox',
    items: [
      'AI Release Changelog Generator, Action Item Extractor, Regex Playground, and Grammar Inspector.',
      'Interactive CSV/JSON Data Table Builder and browser-sandboxed JS/TS Code Runner.',
      'Visual Workspace Knowledge Graph Explorer and Compliance Audit Logs.',
    ],
  },
  {
    version: 'v2.2.0',
    date: 'November 2026',
    badge: 'Engineering',
    items: [
      'KaTeX LaTeX Formula Editor and In-Browser REST API / cURL Tester.',
      'Bi-directional [[Wiki Links]] with Backlinks Footer, Tags, Starred Favorites, and Live Reactions.',
      'Slack & Discord Outbound Webhooks for workspace events.',
    ],
  },
]

export default function ChangelogPage() {
  return (
    <MarketingShell>
      <section className="py-20 px-4 max-w-4xl mx-auto">
        <div className="mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-50 dark:bg-violet-950/60 border border-violet-200 dark:border-violet-800 text-violet-700 dark:text-violet-300 text-xs font-semibold mb-4">
            <GitCommit className="w-3.5 h-3.5" />
            <span>Product Updates</span>
          </div>
          <h1 className="text-4xl font-extrabold tracking-tight mb-3">Changelog</h1>
          <p className="text-base text-gray-600 dark:text-gray-400">
            New features, AI capabilities, and performance improvements shipped to DevCollab.
          </p>
        </div>

        <div className="space-y-6">
          {RELEASES.map((rel) => (
            <div
              key={rel.version}
              className="p-6 rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                <div className="flex items-center gap-2.5">
                  <span className="text-lg font-extrabold font-mono text-violet-600 dark:text-violet-400">
                    {rel.version}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-violet-100 dark:bg-violet-950 text-violet-700 dark:text-violet-300">
                    {rel.badge}
                  </span>
                </div>
                <span className="text-xs text-gray-400">{rel.date}</span>
              </div>
              <ul className="space-y-2 text-xs text-gray-700 dark:text-gray-300 list-disc pl-5">
                {rel.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>
    </MarketingShell>
  )
}
