// src/components/landing/DeveloperWorkflow.tsx
import React from 'react'
import {
  PenTool,
  Lightbulb,
  Search,
  PlaySquare,
  MessageSquare,
  FileSignature,
  ArrowRight,
} from 'lucide-react'

const PIPELINE = ['Write', 'Understand', 'Search', 'Collaborate', 'Run', 'Review', 'Approve', 'Ship']

const CARDS = [
  { icon: PenTool, title: 'Write', desc: 'Technical documentation and code.' },
  { icon: Lightbulb, title: 'Understand', desc: 'AI-powered explanations.' },
  { icon: Search, title: 'Search', desc: 'Semantic knowledge search.' },
  { icon: PlaySquare, title: 'Run', desc: 'Execute supported code safely.' },
  { icon: MessageSquare, title: 'Review', desc: 'Collaborative review and feedback.' },
  { icon: FileSignature, title: 'Approve', desc: 'Sign-off and governance.' },
]

export default function DeveloperWorkflow() {
  return (
    <section
      id="developer-workflow"
      aria-labelledby="workflow-heading"
      className="py-20 border-t border-gray-100 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-900/40"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="inline-block px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-violet-50 dark:bg-violet-950/60 text-violet-700 dark:text-violet-300 border border-violet-200/80 dark:border-violet-800/80 mb-3">
            Developer Workflow
          </span>
          <h2
            id="workflow-heading"
            className="text-3xl font-extrabold text-gray-900 dark:text-gray-100 tracking-tight sm:text-4xl"
          >
            Built Around the Way Engineers Actually Work
          </h2>
        </div>

        {/* Connected Pipeline Strip */}
        <div className="mb-12 p-4 rounded-2xl border border-violet-200/70 dark:border-violet-900/60 bg-white dark:bg-gray-900 flex flex-wrap items-center justify-center gap-2">
          {PIPELINE.map((stage, idx) => (
            <React.Fragment key={stage}>
              <span className="px-3 py-1.5 rounded-xl text-xs font-bold bg-violet-50 dark:bg-violet-950/60 text-violet-700 dark:text-violet-300 border border-violet-200/60 dark:border-violet-800/60">
                {stage}
              </span>
              {idx < PIPELINE.length - 1 && (
                <ArrowRight className="w-3.5 h-3.5 text-gray-400 shrink-0" />
              )}
            </React.Fragment>
          ))}
        </div>

        {/* 6 Compact Horizontal Workflow Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {CARDS.map((card, i) => {
            const Icon = card.icon
            return (
              <div
                key={card.title}
                className="p-5 rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 flex items-center gap-4 hover:border-violet-400 dark:hover:border-violet-600 transition"
              >
                <div className="w-11 h-11 rounded-xl bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-violet-600 dark:text-violet-400 shrink-0">
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-mono font-bold text-gray-400">
                      0{i + 1}
                    </span>
                    <h3 className="text-sm font-bold text-gray-900 dark:text-gray-100">
                      {card.title}
                    </h3>
                  </div>
                  <p className="text-xs text-gray-600 dark:text-gray-400 mt-0.5">{card.desc}</p>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
