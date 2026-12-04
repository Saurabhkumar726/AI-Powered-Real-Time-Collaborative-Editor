// src/app/pricing/success/page.tsx
'use client'

import React, { Suspense, useEffect } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { CheckCircle2, ArrowRight, LayoutDashboard, Loader2 } from 'lucide-react'
import MarketingShell from '@/components/marketing/MarketingShell'
import { useSubscription } from '@/hooks/useSubscription'

function SuccessContent() {
  const searchParams = useSearchParams()
  const requestedPlan = searchParams.get('plan')
  const { plan, status, loading, refresh } = useSubscription()

  // Poll briefly if webhook is still completing
  useEffect(() => {
    const timer = setTimeout(() => {
      refresh()
    }, 2000)
    return () => clearTimeout(timer)
  }, [refresh])

  const displayPlan = plan !== 'free' ? plan : requestedPlan === 'team' ? 'team' : 'pro'
  const planTitle = displayPlan === 'team' ? 'Team' : 'Pro'

  return (
    <div className="max-w-lg mx-auto py-20 px-4">
      <div className="p-8 rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-xl text-center space-y-6">
        <div className="w-14 h-14 rounded-2xl bg-emerald-100 dark:bg-emerald-950/60 flex items-center justify-center mx-auto text-emerald-600 dark:text-emerald-400">
          <CheckCircle2 className="w-8 h-8" />
        </div>

        <div>
          <h1 className="text-2xl font-extrabold text-gray-900 dark:text-gray-100">
            Payment Successful
          </h1>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
            You are now subscribed to <span className="font-bold text-violet-600 dark:text-violet-400">{planTitle}</span>.
          </p>
        </div>

        <div className="p-4 rounded-xl bg-gray-50 dark:bg-gray-800/60 border border-gray-100 dark:border-gray-800 grid grid-cols-2 gap-4 text-left">
          <div>
            <span className="text-[11px] font-semibold uppercase text-gray-400 block">Plan</span>
            <span className="text-sm font-bold text-gray-900 dark:text-gray-100">{planTitle}</span>
          </div>
          <div>
            <span className="text-[11px] font-semibold uppercase text-gray-400 block">
              Subscription Status
            </span>
            {loading ? (
              <span className="inline-flex items-center gap-1 text-xs text-gray-500">
                <Loader2 className="w-3 h-3 animate-spin" />
                Syncing...
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 dark:text-emerald-400 capitalize">
                {plan === 'free' ? 'Activating via webhook...' : status}
              </span>
            )}
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <Link
            href="/dashboard"
            className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold text-white bg-violet-600 hover:bg-violet-700 transition"
          >
            <span>Continue to Editor</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
          <Link
            href="/settings/billing"
            className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 transition"
          >
            <LayoutDashboard className="w-3.5 h-3.5" />
            <span>Go to Dashboard</span>
          </Link>
        </div>
      </div>
    </div>
  )
}

export default function PricingSuccessPage() {
  return (
    <MarketingShell>
      <Suspense
        fallback={
          <div className="py-24 text-center text-xs text-gray-500">Loading confirmation...</div>
        }
      >
        <SuccessContent />
      </Suspense>
    </MarketingShell>
  )
}
