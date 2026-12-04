// src/components/billing/FeatureGate.tsx
'use client'

import React from 'react'
import Link from 'next/link'
import { Lock, Sparkles } from 'lucide-react'
import { useSubscription } from '@/hooks/useSubscription'
import { hasRequiredPlan } from '@/lib/feature-access'
import type { PlanId } from '@/lib/subscription'

interface Props {
  requiredPlan: Exclude<PlanId, 'free'>
  featureName?: string
  children: React.ReactNode
}

export default function FeatureGate({ requiredPlan, featureName, children }: Props) {
  const { plan, loading } = useSubscription()

  if (loading) {
    return (
      <div className="p-6 rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 animate-pulse space-y-3">
        <div className="h-4 w-32 bg-gray-200 dark:bg-gray-800 rounded" />
        <div className="h-3 w-56 bg-gray-100 dark:bg-gray-800 rounded" />
      </div>
    )
  }

  if (hasRequiredPlan(plan, requiredPlan)) {
    return <>{children}</>
  }

  const label = requiredPlan === 'team' ? 'Team' : 'Pro'

  return (
    <div className="p-6 rounded-2xl border border-violet-200 dark:border-violet-900/60 bg-violet-50/40 dark:bg-violet-950/20 text-center space-y-3">
      <div className="w-10 h-10 rounded-xl bg-violet-100 dark:bg-violet-950/70 flex items-center justify-center mx-auto text-violet-600 dark:text-violet-400">
        <Lock className="w-5 h-5" />
      </div>
      <div>
        <h3 className="text-sm font-bold text-gray-900 dark:text-gray-100">
          {featureName ? `${featureName} (${label} Feature)` : `${label} Feature`}
        </h3>
        <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
          Upgrade to {label} to unlock this feature.
        </p>
      </div>
      <Link
        href="/pricing"
        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-violet-600 hover:bg-violet-700 transition shadow-xs"
      >
        <Sparkles className="w-3.5 h-3.5" />
        <span>Upgrade</span>
      </Link>
    </div>
  )
}
