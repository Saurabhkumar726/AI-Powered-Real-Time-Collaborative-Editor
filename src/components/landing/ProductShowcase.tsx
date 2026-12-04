// src/components/landing/ProductShowcase.tsx
import React from 'react'
import { FileText, Bot, Folders, Lock, Star, Sparkles } from 'lucide-react'

export default function ProductShowcase() {
  return (
    <section
      id="product-showcase"
      aria-labelledby="showcase-heading"
      className="py-20 border-t border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-950"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <span className="inline-block px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-violet-50 dark:bg-violet-950/60 text-violet-700 dark:text-violet-300 border border-violet-200/80 dark:border-violet-800/80 mb-3">
            Workspace Experience
          </span>
          <h2
            id="showcase-heading"
            className="text-3xl font-extrabold text-gray-900 dark:text-gray-100 tracking-tight sm:text-4xl"
          >
            Everything in One Engineering Workspace
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Card 1: Collaborative Documents */}
          <div className="rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm overflow-hidden flex flex-col">
            <div className="px-4 py-3 bg-gray-50 dark:bg-gray-800/80 border-b border-gray-200 dark:border-gray-800 flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-bold text-gray-800 dark:text-gray-200">
                <FileText className="w-4 h-4 text-violet-600 dark:text-violet-400" />
                <span>Collaborative Documents</span>
              </div>
              <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
            </div>
            <div className="p-5 space-y-3 flex-1">
              <div className="flex flex-wrap gap-1.5">
                <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-violet-100 dark:bg-violet-950 text-violet-700 dark:text-violet-300">
                  #Architecture
                </span>
                <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300">
                  #Approved
                </span>
              </div>
              <h3 className="text-sm font-bold text-gray-900 dark:text-gray-100">
                Distributed Cache Invalidation Spec
              </h3>
              <p className="text-[11px] text-gray-500 dark:text-gray-400 leading-relaxed">
                Rich-text TipTap canvas with checklists, KaTeX math blocks, Mermaid diagrams, and bi-directional [[Wiki Links]].
              </p>
              <div className="pt-2 border-t border-gray-100 dark:border-gray-800 flex items-center justify-between text-[10px] text-gray-400">
                <span>Backlinks: 3 docs</span>
                <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-semibold">
                  <Lock className="w-3 h-3" /> Sign-Off Ready
                </span>
              </div>
            </div>
          </div>

          {/* Card 2: AI Copilot */}
          <div className="rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm overflow-hidden flex flex-col">
            <div className="px-4 py-3 bg-gray-50 dark:bg-gray-800/80 border-b border-gray-200 dark:border-gray-800 flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-bold text-gray-800 dark:text-gray-200">
                <Bot className="w-4 h-4 text-violet-600 dark:text-violet-400" />
                <span>AI Copilot</span>
              </div>
              <span className="text-[10px] font-semibold text-violet-600 dark:text-violet-400">
                AI Indexed
              </span>
            </div>
            <div className="p-5 space-y-3 flex-1">
              <div className="p-2.5 rounded-xl bg-violet-50 dark:bg-violet-950/40 text-[11px] text-violet-900 dark:text-violet-200 font-medium">
                &ldquo;Summarize action items and translate section 2 to Hindi.&rdquo;
              </div>
              <div className="p-2.5 rounded-xl bg-gray-50 dark:bg-gray-800/70 border border-gray-100 dark:border-gray-800 text-[11px] text-gray-600 dark:text-gray-300 space-y-1">
                <div className="flex items-center gap-1.5 font-semibold text-gray-900 dark:text-gray-100">
                  <Sparkles className="w-3.5 h-3.5 text-violet-500" />
                  <span>Extracted 3 Tasks</span>
                </div>
                <p className="font-mono text-[10px] text-gray-500 dark:text-gray-400">
                  - [ ] Enable pgvector chunking<br />
                  - [ ] Configure Stripe webhook
                </p>
              </div>
            </div>
          </div>

          {/* Card 3: Engineering Workspace */}
          <div className="rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm overflow-hidden flex flex-col">
            <div className="px-4 py-3 bg-gray-50 dark:bg-gray-800/80 border-b border-gray-200 dark:border-gray-800 flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-bold text-gray-800 dark:text-gray-200">
                <Folders className="w-4 h-4 text-violet-600 dark:text-violet-400" />
                <span>Engineering Workspace</span>
              </div>
              <span className="text-[10px] font-mono text-gray-400">Owner</span>
            </div>
            <div className="p-5 space-y-2.5 flex-1">
              {[
                { name: 'Platform Core RFCs', meta: 'Active · Graph & Audit Logs' },
                { name: 'API & Webhook Specs', meta: 'Shared · 4 Collaborators' },
                { name: 'Release Notes v2.4', meta: 'Signed · Archived to Trash' },
              ].map((ws) => (
                <div
                  key={ws.name}
                  className="p-2.5 rounded-xl border border-gray-100 dark:border-gray-800 bg-gray-50/70 dark:bg-gray-800/50 flex items-center justify-between"
                >
                  <div>
                    <p className="text-xs font-semibold text-gray-900 dark:text-gray-100">
                      {ws.name}
                    </p>
                    <p className="text-[10px] text-gray-400">{ws.meta}</p>
                  </div>
                  <span className="text-[10px] font-bold text-violet-600 dark:text-violet-400">
                    Open →
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
