// src/components/marketing/SiteFooter.tsx
import React from 'react'
import Link from 'next/link'
import { FileText } from 'lucide-react'

const FOOTER_COLUMNS = [
  {
    title: 'Product',
    links: [
      { label: 'Features', href: '/features' },
      { label: 'Pricing', href: '/pricing' },
      { label: 'Changelog', href: '/changelog' },
      { label: 'Roadmap', href: '/roadmap' },
      { label: 'Status', href: '/status' },
    ],
  },
  {
    title: 'Resources',
    links: [
      { label: 'Documentation', href: '/docs' },
      { label: 'Help Center', href: '/help' },
      { label: 'API Reference', href: '/api-reference' },
      { label: 'Developers', href: '/developers' },
      { label: 'Community', href: '/community' },
    ],
  },
  {
    title: 'Company',
    links: [
      { label: 'About', href: '/about' },
      { label: 'Contact', href: '/contact' },
      { label: 'Security', href: '/security' },
      { label: 'Integrations', href: '/integrations' },
      { label: 'GitHub', href: '/github' },
    ],
  },
  {
    title: 'Legal',
    links: [
      { label: 'Privacy Policy', href: '/privacy' },
      { label: 'Terms of Service', href: '/terms' },
      { label: 'Cookie Policy', href: '/cookies' },
      { label: 'AI Overview', href: '/ai' },
      { label: 'AI Docs', href: '/ai/docs' },
    ],
  },
]

export default function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 lg:grid-cols-6 gap-10">
          {/* Brand Column */}
          <div className="lg:col-span-2 space-y-4">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <div className="w-8 h-8 bg-violet-600 rounded-xl flex items-center justify-center shadow-sm">
                <FileText className="w-4 h-4 text-white" />
              </div>
              <span className="font-extrabold text-lg tracking-tight text-gray-900 dark:text-gray-100">
                AI Collaborative Editor
              </span>
            </Link>
            <p className="text-sm font-medium text-violet-600 dark:text-violet-400">
              Build. Collaborate. Create.
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed max-w-xs">
              Real-time Yjs CRDT co-editing, pgvector semantic search, and AI engineering tools built for modern software teams.
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <Link
                href="/api"
                className="px-2.5 py-1 rounded-lg text-[11px] font-medium bg-gray-100 dark:bg-gray-900 text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-800 hover:border-violet-400 transition"
              >
                API Platform
              </Link>
              <Link
                href="/status"
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-medium bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-900"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                All Systems Operational
              </Link>
            </div>
          </div>

          {/* 4 Navigation Columns */}
          <div className="lg:col-span-4 grid grid-cols-2 sm:grid-cols-4 gap-8">
            {FOOTER_COLUMNS.map((col) => (
              <div key={col.title}>
                <h3 className="text-xs font-bold uppercase tracking-wider text-gray-900 dark:text-gray-100 mb-4">
                  {col.title}
                </h3>
                <ul className="space-y-2.5">
                  {col.links.map((link) => (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        className="text-xs text-gray-600 dark:text-gray-400 hover:text-violet-600 dark:hover:text-violet-400 transition"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom Copyright Bar */}
        <div className="mt-12 pt-8 border-t border-gray-100 dark:border-gray-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-gray-500 dark:text-gray-400">
          <p>© 2026 AI Collaborative Editor (DevCollab). All rights reserved.</p>
          <div className="flex items-center gap-5">
            <Link href="/login" className="hover:text-violet-600 dark:hover:text-violet-400 transition">
              Sign In
            </Link>
            <Link href="/register" className="hover:text-violet-600 dark:hover:text-violet-400 transition">
              Register
            </Link>
            <Link href="/dashboard" className="hover:text-violet-600 dark:hover:text-violet-400 transition">
              Dashboard
            </Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
