// src/components/landing/CollaborationShowcase.tsx
import React from 'react'
import { CheckCircle2, MousePointer2, RefreshCw, Eye } from 'lucide-react'

const COLLABORATORS = [
  { name: 'Saurabh', status: 'Editing', color: '#7c3aed', initials: 'SK' },
  { name: 'Rahul', status: 'Reviewing', color: '#059669', initials: 'RG' },
  { name: 'Priya', status: 'Viewing', color: '#2563eb', initials: 'PM' },
]

const POINTS = [
  {
    title: 'Conflict-Free Synchronization',
    desc: 'Yjs CRDT updates merge deterministically without locking or overwriting teammate edits.',
  },
  {
    title: 'Real-Time Updates',
    desc: 'Document changes broadcast over Supabase Realtime channels as collaborators type.',
  },
  {
    title: 'Live Presence & Cursor Tracking',
    desc: 'See who is currently in the document and click any collaborator avatar to follow their viewport.',
  },
  {
    title: 'Automatic Persistence',
    desc: 'Debounced background saves persist document state and trigger vector re-indexing.',
  },
]

export default function CollaborationShowcase() {
  return (
    <section
      id="collaborative"
      aria-labelledby="collaboration-heading"
      className="py-20 border-t border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-950"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <span className="inline-block px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-violet-50 dark:bg-violet-950/60 text-violet-700 dark:text-violet-300 border border-violet-200/80 dark:border-violet-800/80 mb-3">
            Real-Time Sync
          </span>
          <h2
            id="collaboration-heading"
            className="text-3xl font-extrabold text-gray-900 dark:text-gray-100 tracking-tight sm:text-4xl"
          >
            Everyone Editing. Everyone in Sync.
          </h2>
          <p className="mt-3 text-base text-gray-500 dark:text-gray-400">
            Real-time collaboration powered by Yjs CRDT synchronization and Supabase Realtime.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Collaborative Canvas Mockup */}
          <div className="lg:col-span-7 rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-xl overflow-hidden">
            {/* Presence Bar */}
            <div className="px-4 py-3 bg-gray-50 dark:bg-gray-800/80 border-b border-gray-200 dark:border-gray-800 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-500 motion-safe:animate-pulse" />
                <span className="text-xs font-semibold text-gray-700 dark:text-gray-200">
                  3 people editing
                </span>
                <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-violet-100 dark:bg-violet-950 text-violet-700 dark:text-violet-300">
                  CRDT Connected · 3 Peers
                </span>
              </div>

              <div className="flex items-center gap-3">
                <div className="flex items-center -space-x-1.5">
                  {COLLABORATORS.map((c) => (
                    <div
                      key={c.name}
                      style={{ backgroundColor: c.color }}
                      className="w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold text-white ring-2 ring-white dark:ring-gray-900"
                      title={`${c.name} — ${c.status}`}
                    >
                      {c.initials}
                    </div>
                  ))}
                </div>
                <span className="inline-flex items-center gap-1 text-[11px] text-emerald-600 dark:text-emerald-400 font-medium">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Synced
                </span>
              </div>
            </div>

            {/* Active Collaborator Pills */}
            <div className="px-4 py-2.5 border-b border-gray-100 dark:border-gray-800 flex flex-wrap gap-2 bg-white dark:bg-gray-900">
              {COLLABORATORS.map((c) => (
                <div
                  key={c.name}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700"
                >
                  <span
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: c.color }}
                  />
                  <span className="font-semibold text-gray-900 dark:text-gray-100">{c.name}</span>
                  <span className="text-gray-400">— {c.status}</span>
                </div>
              ))}
            </div>

            {/* Simulated Shared Document with Cursors */}
            <div className="p-6 sm:p-8 space-y-4 text-left">
              <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100">
                API Gateway Rate-Limiting RFC
              </h3>
              <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 leading-relaxed relative">
                All incoming requests pass through session verification before hitting{' '}
                <span className="relative inline-block bg-violet-100 dark:bg-violet-950/70 text-violet-900 dark:text-violet-200 px-1 rounded">
                  pgvector similarity search
                  <span className="inline-flex items-center gap-1 ml-1 px-1.5 py-0.5 rounded bg-violet-600 text-white text-[10px] font-bold align-middle">
                    <MousePointer2 className="w-2.5 h-2.5" />
                    Saurabh
                  </span>
                </span>{' '}
                and streaming token responses.
              </p>

              <div className="p-3.5 rounded-xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/50 dark:bg-emerald-950/20 flex items-center justify-between text-xs">
                <div className="flex items-center gap-2 text-emerald-800 dark:text-emerald-300">
                  <Eye className="w-4 h-4 shrink-0" />
                  <span>
                    <strong>Rahul</strong> left an inline review comment on Section 2
                  </span>
                </div>
                <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium motion-safe:animate-pulse">
                  Saurabh is typing...
                </span>
              </div>
            </div>
          </div>

          {/* Right Column Explanations */}
          <div className="lg:col-span-5 space-y-4">
            {POINTS.map((pt) => (
              <div
                key={pt.title}
                className="p-4 rounded-2xl border border-gray-200 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-900/60 flex items-start gap-3"
              >
                <div className="w-8 h-8 rounded-lg bg-violet-100 dark:bg-violet-950/60 flex items-center justify-center text-violet-600 dark:text-violet-400 shrink-0 mt-0.5">
                  <RefreshCw className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-gray-900 dark:text-gray-100">{pt.title}</h3>
                  <p className="text-xs text-gray-600 dark:text-gray-400 mt-1 leading-relaxed">
                    {pt.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
