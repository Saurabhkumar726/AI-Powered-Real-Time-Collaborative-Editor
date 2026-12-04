// src/app/pricing/page.tsx
'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Sparkles, AlertCircle, ArrowRight } from 'lucide-react'
import MarketingShell from '@/components/marketing/MarketingShell'
import BillingToggle from '@/components/pricing/BillingToggle'
import PricingCard from '@/components/pricing/PricingCard'
import FeatureComparison from '@/components/pricing/FeatureComparison'
import PricingFAQ from '@/components/pricing/PricingFAQ'
import { useSubscription } from '@/hooks/useSubscription'
import { PLAN_CATALOG, type BillingInterval, type PlanId } from '@/lib/subscription'

export default function PricingPage() {
  const [interval, setInterval] = useState<BillingInterval>('monthly')
  const [processingPlan, setProcessingPlan] = useState<PlanId | null>(null)
  const [checkoutError, setCheckoutError] = useState('')
  const router = useRouter()

  const { plan: currentPlan, isAuthenticated, loading: subLoading } = useSubscription()

  const handleSelectPlan = async (planId: PlanId) => {
    setCheckoutError('')

    if (planId === 'free') {
      if (!isAuthenticated) {
        router.push('/register')
      }
      return
    }

    if (!isAuthenticated) {
      router.push(`/login?redirect=${encodeURIComponent('/pricing')}`)
      return
    }

    if (processingPlan) return
    setProcessingPlan(planId)

    try {
      const res = await fetch('/api/stripe/create-checkout-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          plan: planId,
          interval,
        }),
      })

      const data = await res.json().catch(() => ({}))

      if (res.status === 401) {
        router.push(`/login?redirect=${encodeURIComponent('/pricing')}`)
        return
      }

      if (!res.ok || !data.url) {
        throw new Error(data.error || 'Unable to start checkout. Please try again.')
      }

      window.location.assign(data.url)
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Network error while starting checkout. Please try again.'
      setCheckoutError(message)
      setProcessingPlan(null)
    }
  }

  return (
    <MarketingShell>
      <section className="py-16 sm:py-20 px-4 max-w-6xl mx-auto">
        {/* Hero Header */}
        <div className="text-center max-w-2xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-50 dark:bg-violet-950/60 border border-violet-200 dark:border-violet-800 text-violet-700 dark:text-violet-300 text-xs font-semibold mb-4">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Flexible SaaS Plans</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight mb-4">
            Simple, Transparent Pricing
          </h1>
          <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400 mb-8">
            Start collaborating in real time for free. Upgrade anytime for unlimited documents, higher AI limits, and team governance.
          </p>

          <BillingToggle interval={interval} onChange={setInterval} />
        </div>

        {/* Error Banner */}
        {checkoutError && (
          <div
            role="alert"
            className="max-w-2xl mx-auto mb-8 p-4 rounded-xl border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/40 text-xs text-red-700 dark:text-red-300 flex items-start gap-2.5"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="font-bold">Checkout Error</p>
              <p className="mt-0.5">{checkoutError}</p>
            </div>
          </div>
        )}

        {/* Pricing Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8 items-stretch">
          {(['free', 'pro', 'team'] as PlanId[]).map((planId) => (
            <PricingCard
              key={planId}
              plan={PLAN_CATALOG[planId]}
              interval={interval}
              currentPlan={currentPlan}
              isAuthenticated={isAuthenticated}
              isLoadingSub={subLoading}
              isProcessing={processingPlan === planId}
              onSelectPlan={handleSelectPlan}
            />
          ))}
        </div>

        {/* Feature Comparison Table */}
        <FeatureComparison />

        {/* FAQ Section */}
        <PricingFAQ />

        {/* Bottom CTA */}
        <div className="mt-20 p-8 sm:p-10 rounded-2xl border border-violet-200 dark:border-violet-900/60 bg-gradient-to-br from-violet-50 via-white to-indigo-50 dark:from-violet-950/30 dark:via-gray-900 dark:to-indigo-950/30 text-center">
          <h2 className="text-2xl font-extrabold mb-2">Ready to build with your team?</h2>
          <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 max-w-lg mx-auto mb-6">
            Launch a real-time CRDT workspace in seconds or manage your active subscription in billing settings.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              href={isAuthenticated ? '/dashboard' : '/register'}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold text-white bg-violet-600 hover:bg-violet-700 transition shadow-sm"
            >
              <span>{isAuthenticated ? 'Go to Dashboard' : 'Start Free Today'}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            {isAuthenticated && (
              <Link
                href="/settings/billing"
                className="w-full sm:w-auto inline-flex items-center justify-center px-6 py-3 rounded-xl text-sm font-semibold border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 hover:bg-gray-50 dark:hover:bg-gray-800 transition"
              >
                Manage Billing
              </Link>
            )}
          </div>
        </div>
      </section>
    </MarketingShell>
  )
}
