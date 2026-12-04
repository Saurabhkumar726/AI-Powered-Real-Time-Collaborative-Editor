// src/components/landing/HowItWorks.tsx
import React from 'react'
import { FolderPlus, Users, Sparkles, Rocket, ArrowRight, ArrowDown } from 'lucide-react'

const STEPS = [
  {
    num: '01',
    title: 'Create',
    desc: 'Create a collaborative workspace and start a document.',
    icon: FolderPlus,
  },
  {
    num: '02',
    title: 'Collaborate',
    desc: 'Invite teammates and work together in real time.',
    icon: Users,
  },
  {
    num: '03',
    title: 'Accelerate with AI',
    desc: 'Use the AI engine to search knowledge, generate content, explain code, translate content, and assist development.',
    icon: Sparkles,
  },
  {
    num: '04',
    title: 'Ship',
    desc: 'Review, approve, execute, share, and maintain your work.',
    icon: Rocket,
  },
]

export default function HowItWorks() {
  return (
    <section
      id="how-it-works"
      aria-labelledby="how-it-works-heading"
      className="py-20 border-t border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-950"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <span className="inline-block px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-violet-50 dark:bg-violet-950/60 text-violet-700 dark:text-violet-300 border border-violet-200/80 dark:border-violet-800/80 mb-3">
            Workflow
          </span>
          <h2
            id="how-it-works-heading"
            className="text-3xl font-extrabold text-gray-900 dark:text-gray-100 tracking-tight sm:text-4xl"
          >
            From Idea to Execution
          </h2>
          <p className="mt-3 text-base text-gray-500 dark:text-gray-400">
            Everything your engineering team needs to go from an idea to a production-ready solution.
          </p>
        </div>

        {/* Connected 4-Step Timeline */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 relative">
          {STEPS.map((step, idx) => {
            const Icon = step.icon
            return (
              <div key={step.num} className="relative flex flex-col">
                <div className="flex-1 p-6 rounded-2xl bg-gray-50/70 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 hover:border-violet-400 dark:hover:border-violet-600 transition motion-safe:hover:-translate-y-0.5 shadow-xs">
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-10 h-10 rounded-xl bg-violet-100 dark:bg-violet-950/60 flex items-center justify-center text-violet-600 dark:text-violet-400">
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-xs font-mono font-extrabold text-violet-600 dark:text-violet-400">
                      {step.num}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-gray-900 dark:text-gray-100 mb-2">
                    {step.title}
                  </h3>
                  <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed">
                    {step.desc}
                  </p>
                </div>

                {idx < STEPS.length - 1 && (
                  <>
                    <div className="hidden md:flex items-center justify-center absolute -right-4 top-1/2 -translate-y-1/2 z-10 w-6 h-6 rounded-full bg-white dark:bg-gray-950 border border-gray-200 dark:border-gray-800 text-violet-500">
                      <ArrowRight className="w-3.5 h-3.5" />
                    </div>
                    <div className="flex md:hidden justify-center py-2 text-violet-500">
                      <ArrowDown className="w-4 h-4" />
                    </div>
                  </>
                )}
              </div>
            )
          })}
        </div>

        {/* Flow Pill Strip */}
        <div className="mt-10 flex flex-wrap items-center justify-center gap-2 text-xs font-semibold text-gray-500 dark:text-gray-400">
          {['Create', 'Collaborate', 'AI Assist', 'Review', 'Ship'].map((label, i, arr) => (
            <React.Fragment key={label}>
              <span className="px-3 py-1 rounded-full bg-gray-100 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 text-gray-700 dark:text-gray-300">
                {label}
              </span>
              {i < arr.length - 1 && <ArrowRight className="w-3.5 h-3.5 text-violet-500" />}
            </React.Fragment>
          ))}
        </div>
      </div>
    </section>
  )
}
