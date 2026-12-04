// src/components/landing/UseCases.tsx
import React from 'react'
import { Code2, Users, GraduationCap, Building2, Check } from 'lucide-react'

const USE_CASES = [
  {
    icon: Code2,
    title: 'Individual Developers',
    desc: 'Build, experiment, document, and use AI assistance.',
    benefits: [
      'Inline AI drafting & code-to-doc generation',
      'Sandboxed JS/TS execution & REST API tester',
      'Draggable Quick Scratchpad (Alt+S)',
    ],
  },
  {
    icon: Users,
    title: 'Engineering Teams',
    desc: 'Collaborate on architecture, specifications, and implementation.',
    benefits: [
      'Real-time Yjs CRDT co-editing & cursor follow',
      'Bi-directional [[Wiki Links]] & Knowledge Graph',
      'Threaded inline comments & version diffs',
    ],
  },
  {
    icon: GraduationCap,
    title: 'Students & Learners',
    desc: 'Learn through collaborative documents and AI explanations.',
    benefits: [
      'KaTeX LaTeX math & scientific formula editor',
      '29+ language translation for study notes',
      'AI grammar, clarity, and concept explanations',
    ],
  },
  {
    icon: Building2,
    title: 'Technical Organizations',
    desc: 'Create governed technical documentation and shared engineering knowledge.',
    benefits: [
      'Role-based workspace access (Owner, Editor, Viewer)',
      'SHA-256 document sign-offs & freeze locks',
      'Workspace audit logs & Slack/Discord webhooks',
    ],
  },
]

export default function UseCases() {
  return (
    <section
      id="use-cases"
      aria-labelledby="use-cases-heading"
      className="py-20 border-t border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-950"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <span className="inline-block px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-violet-50 dark:bg-violet-950/60 text-violet-700 dark:text-violet-300 border border-violet-200/80 dark:border-violet-800/80 mb-3">
            Use Cases
          </span>
          <h2
            id="use-cases-heading"
            className="text-3xl font-extrabold text-gray-900 dark:text-gray-100 tracking-tight sm:text-4xl"
          >
            Built for Modern Engineering Teams
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {USE_CASES.map((uc) => {
            const Icon = uc.icon
            return (
              <div
                key={uc.title}
                className="p-6 rounded-2xl border border-gray-200 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-900 flex flex-col hover:border-violet-400 dark:hover:border-violet-600 transition"
              >
                <div className="w-10 h-10 rounded-xl bg-violet-100 dark:bg-violet-950/60 flex items-center justify-center text-violet-600 dark:text-violet-400 mb-4">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="text-base font-bold text-gray-900 dark:text-gray-100 mb-1.5">
                  {uc.title}
                </h3>
                <p className="text-xs text-gray-600 dark:text-gray-400 mb-4 leading-relaxed">
                  {uc.desc}
                </p>
                <ul className="space-y-2 mt-auto pt-3 border-t border-gray-200/70 dark:border-gray-800">
                  {uc.benefits.map((b) => (
                    <li
                      key={b}
                      className="flex items-start gap-2 text-[11px] text-gray-700 dark:text-gray-300"
                    >
                      <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
