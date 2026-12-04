// src/components/pricing/PricingCard.tsx
'use client'

import React from 'react'
import { Check, Sparkles, Loader2, CheckCircle2 } from 'lucide-react'
import { getPlanRank, type BillingInterval, type PlanId, type PlanMetadata } from '@/lib/subscription'

interface Props {
  plan: PlanMetadata
  interval: BillingInterval
  currentPlan: PlanId
  isAuthenticated: boolean
  isLoadingSub: boolean
  isProcessing: boolean
  onSelectPlan: (planId: PlanId) => void
}

export default function PricingCard({
  plan,
  interval,
  currentPlan,
  isAuthenticated,
  isLoadingSub,
  isProcessing,
  onSelectPlan,
}: Props) {
  const price = interval === 'yearly' ? plan.yearlyPrice : plan.monthlyPrice
  const periodLabel = interval === 'yearly' ? '/year' : '/month'

  const isCurrentPlan = isAuthenticated && currentPlan === plan.id
  const isIncluded =
    isAuthenticated &&
    plan.id !== currentPlan &&
    getPlanRank(currentPlan) > getPlanRank(plan.id)

  let ctaLabel = 'Get Started'
  if (plan.id === 'pro') ctaLabel = 'Upgrade to Pro'
  if (plan.id === 'team') ctaLabel = 'Upgrade to Team'

  if (isCurrentPlan) {
    ctaLabel = 'Current Plan'
  } else if (isIncluded) {
    ctaLabel = 'Included'
  }

  const isDisabled = isProcessing || isLoadingSub || isCurrentPlan || isIncluded

  return (
    <div
      className={`rounded-2xl p-6 sm:p-7 border flex flex-col transition-all duration-200 ${
        plan.popular
          ? 'border-violet-500 bg-violet-50/40 dark:bg-violet-950/20 shadow-xl shadow-violet-500/10 relative md:-translate-y-1'
          : 'border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 hover:border-violet-300 dark:hover:border-violet-700'
      }`}
    >
      {plan.popular && (
        <span className="absolute -top-3 left-6 inline-flex items-center gap-1 px-3 py-0.5 rounded-full text-[11px] font-bold bg-violet-600 text-white shadow-xs">
          <Sparkles className="w-3 h-3" />
          Most Popular
        </span>
      )}

      <div className="flex items-center justify-between gap-2 mb-1">
        <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100">{plan.name}</h2>
        {interval === 'yearly' && plan.yearlySavings && (
          <span className="px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 text-[10px] font-bold">
            {plan.yearlySavings}
          </span>
        )}
      </div>

      <p className="text-xs text-gray-500 dark:text-gray-400 mb-5 min-h-[32px]">
        {plan.tagline}
      </p>

      <div className="flex items-baseline gap-1 mb-6" aria-label={`${plan.name} price ${price} dollars ${periodLabel}`}>
        <span className="text-4xl font-extrabold tracking-tight text-gray-900 dark:text-gray-100">
          ${price}
        </span>
        <span className="text-xs font-medium text-gray-500 dark:text-gray-400">
          {periodLabel}
        </span>
      </div>

      <ul className="space-y-2.5 mb-8 flex-1">
        {plan.features.map((feat) => (
          <li
            key={feat}
            className="flex items-start gap-2.5 text-xs text-gray-700 dark:text-gray-300"
          >
            <Check className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{feat}</span>
          </li>
        ))}
      </ul>

      {isLoadingSub ? (
        <div className="w-full h-10 rounded-xl bg-gray-100 dark:bg-gray-800 animate-pulse" />
      ) : (
        <button
          type="button"
          disabled={isDisabled}
          onClick={() => onSelectPlan(plan.id)}
          aria-busy={isProcessing}
          className={`w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs font-semibold transition focus:outline-hidden focus-visible:ring-2 focus-visible:ring-violet-500 ${
            isCurrentPlan
              ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 cursor-default'
              : isIncluded
                ? 'bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400 cursor-default'
                : plan.popular
                  ? 'bg-violet-600 hover:bg-violet-700 text-white shadow-sm disabled:opacity-60'
                  : 'bg-gray-900 dark:bg-gray-100 hover:bg-black dark:hover:bg-white text-white dark:text-gray-900 disabled:opacity-60'
          }`}
        >
          {isProcessing ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              <span>Processing...</span>
            </>
          ) : isCurrentPlan ? (
            <>
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>{ctaLabel}</span>
            </>
          ) : (
            <span>{ctaLabel}</span>
          )}
        </button>
      )}
    </div>
  )
}
