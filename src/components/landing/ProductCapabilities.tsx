// src/components/landing/ProductCapabilities.tsx
import React from 'react'

const CAPABILITIES = [
  { top: 'Real-Time', bottom: 'CRDT Collaboration' },
  { top: 'AI-Powered', bottom: 'Knowledge Search' },
  { top: '29+', bottom: 'Translation Languages' },
  { top: 'Live', bottom: 'Code Execution' },
  { top: 'Secure', bottom: 'Audit Governance' },
]

export default function ProductCapabilities() {
  return (
    <section
      aria-label="Core product capabilities"
      className="py-12 border-t border-b border-gray-100 dark:border-gray-800 bg-violet-50/40 dark:bg-violet-950/15"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-6 text-center">
          {CAPABILITIES.map((cap) => (
            <div key={cap.bottom} className="px-3 py-2">
              <div className="text-2xl sm:text-3xl font-extrabold bg-gradient-to-r from-violet-600 to-indigo-600 dark:from-violet-400 dark:to-indigo-300 bg-clip-text text-transparent">
                {cap.top}
              </div>
              <div className="text-xs font-semibold text-gray-600 dark:text-gray-300 mt-1">
                {cap.bottom}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
