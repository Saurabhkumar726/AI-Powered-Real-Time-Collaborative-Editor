// src/components/pricing/BillingToggle.tsx
'use client'

import React from 'react'
import type { BillingInterval } from '@/lib/subscription'

interface Props {
  interval: BillingInterval
  onChange: (interval: BillingInterval) => void
}

export default function BillingToggle({ interval, onChange }: Props) {
  return (
    <div
      role="group"
      aria-label="Billing interval"
      className="inline-flex items-center gap-1.5 p-1 rounded-xl bg-gray-100 dark:bg-gray-900 border border-gray-200 dark:border-gray-800"
    >
      <button
        type="button"
        aria-pressed={interval === 'monthly'}
        onClick={() => onChange('monthly')}
        className={`px-4 py-2 rounded-lg text-xs font-semibold transition focus:outline-hidden focus-visible:ring-2 focus-visible:ring-violet-500 ${
          interval === 'monthly'
            ? 'bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 shadow-xs'
            : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
        }`}
      >
        Monthly
      </button>

      <button
        type="button"
        aria-pressed={interval === 'yearly'}
        onClick={() => onChange('yearly')}
        className={`px-4 py-2 rounded-lg text-xs font-semibold transition flex items-center gap-2 focus:outline-hidden focus-visible:ring-2 focus-visible:ring-violet-500 ${
          interval === 'yearly'
            ? 'bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 shadow-xs'
            : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
        }`}
      >
        <span>Yearly</span>
        <span className="px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 text-[10px] font-bold">
          Save 17%
        </span>
      </button>
    </div>
  )
}
