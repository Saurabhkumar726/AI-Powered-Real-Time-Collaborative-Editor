// src/app/pricing/cancel/page.tsx
import React from 'react'
import Link from 'next/link'
import { XCircle, ArrowLeft, LayoutDashboard } from 'lucide-react'
import MarketingShell from '@/components/marketing/MarketingShell'

export default function PricingCancelPage() {
  return (
    <MarketingShell>
      <div className="max-w-lg mx-auto py-20 px-4">
        <div className="p-8 rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-xl text-center space-y-6">
          <div className="w-14 h-14 rounded-2xl bg-amber-100 dark:bg-amber-950/60 flex items-center justify-center mx-auto text-amber-600 dark:text-amber-400">
            <XCircle className="w-8 h-8" />
          </div>

          <div>
            <h1 className="text-2xl font-extrabold text-gray-900 dark:text-gray-100">
              Checkout Cancelled
            </h1>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
              No payment was made. Your current plan remains unchanged.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <Link
              href="/pricing"
              className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold text-white bg-violet-600 hover:bg-violet-700 transition"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Return to Pricing</span>
            </Link>
            <Link
              href="/dashboard"
              className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 transition"
            >
              <LayoutDashboard className="w-3.5 h-3.5" />
              <span>Return to Dashboard</span>
            </Link>
          </div>
        </div>
      </div>
    </MarketingShell>
  )
}
