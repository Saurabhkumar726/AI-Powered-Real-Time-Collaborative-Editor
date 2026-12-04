// src/components/billing/SubscriptionStatus.tsx
'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import {
  CreditCard,
  Sparkles,
  Calendar,
  AlertTriangle,
  CheckCircle2,
  Loader2,
  ExternalLink,
  XCircle,
} from 'lucide-react'
import { useSubscription } from '@/hooks/useSubscription'
import { PLAN_CATALOG } from '@/lib/subscription'

function formatDate(iso?: string | null): string {
  if (!iso) return '—'
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return '—'
  return date.toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  })
}

export default function SubscriptionStatus() {
  const { plan, status, subscription, loading, error: subError } = useSubscription()
  const [portalLoading, setPortalLoading] = useState(false)
  const [portalError, setPortalError] = useState('')

  const planMeta = PLAN_CATALOG[plan]
  const interval = subscription?.billing_interval || 'monthly'
  const priceLabel = interval === 'yearly' ? planMeta.yearlyLabel : planMeta.monthlyLabel

  const handleOpenPortal = async () => {
    if (portalLoading) return
    setPortalLoading(true)
    setPortalError('')
    try {
      const res = await fetch('/api/stripe/create-portal-session', {
        method: 'POST',
      })
      const data = await res.json()
      if (!res.ok || !data.url) {
        throw new Error(data.error || 'Unable to open Stripe Customer Portal.')
      }
      window.location.assign(data.url)
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Unable to open billing portal right now.'
      setPortalError(message)
      setPortalLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="p-8 rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 animate-pulse space-y-4">
        <div className="h-6 w-40 bg-gray-200 dark:bg-gray-800 rounded" />
        <div className="h-4 w-64 bg-gray-100 dark:bg-gray-800 rounded" />
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4">
          <div className="h-20 bg-gray-100 dark:bg-gray-800 rounded-xl" />
          <div className="h-20 bg-gray-100 dark:bg-gray-800 rounded-xl" />
          <div className="h-20 bg-gray-100 dark:bg-gray-800 rounded-xl" />
        </div>
      </div>
    )
  }

  const isPastDue = status === 'past_due' || status === 'unpaid'
  const isCanceling = Boolean(subscription?.cancel_at_period_end)
  const hasStripeCustomer = Boolean(subscription?.stripe_customer_id)

  return (
    <div className="space-y-6">
      {(subError || portalError) && (
        <div
          role="alert"
          className="p-4 rounded-xl border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/40 text-xs text-red-700 dark:text-red-300 flex items-start gap-2.5"
        >
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{portalError || subError}</span>
        </div>
      )}

      {isPastDue && (
        <div
          role="alert"
          className="p-4 rounded-xl border border-amber-200 dark:border-amber-900 bg-amber-50 dark:bg-amber-950/40 text-xs text-amber-800 dark:text-amber-300 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">Your payment could not be completed.</p>
              <p className="mt-0.5 opacity-90">
                Update your payment method in the billing portal to avoid losing access.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Link
              href="/pricing"
              className="px-3 py-1.5 rounded-lg font-semibold bg-amber-600 text-white hover:bg-amber-700 transition"
            >
              Try Again
            </Link>
            {hasStripeCustomer && (
              <button
                type="button"
                onClick={handleOpenPortal}
                className="px-3 py-1.5 rounded-lg font-semibold border border-amber-300 dark:border-amber-700 hover:bg-amber-100 dark:hover:bg-amber-900/40 transition"
              >
                Manage Billing
              </button>
            )}
          </div>
        </div>
      )}

      {/* Main Subscription Card */}
      <div className="p-6 sm:p-8 rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-xs space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-100 dark:border-gray-800 pb-6">
          <div>
            <div className="flex items-center gap-2.5 mb-1">
              <span className="text-xs font-bold uppercase tracking-wider text-gray-400">
                Current Plan
              </span>
              <span
                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold capitalize ${
                  status === 'active' || status === 'trialing'
                    ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                    : isPastDue
                      ? 'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300'
                      : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300'
                }`}
              >
                <CheckCircle2 className="w-3 h-3" />
                {status.replace('_', ' ')}
              </span>
            </div>
            <div className="flex items-baseline gap-3">
              <h2 className="text-2xl font-extrabold text-gray-900 dark:text-gray-100 uppercase">
                {planMeta.name}
              </h2>
              <span className="text-sm font-semibold text-violet-600 dark:text-violet-400">
                {priceLabel}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {hasStripeCustomer && (
              <button
                type="button"
                onClick={handleOpenPortal}
                disabled={portalLoading}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-100 hover:bg-gray-50 dark:hover:bg-gray-700 transition disabled:opacity-60"
              >
                {portalLoading ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <CreditCard className="w-3.5 h-3.5 text-violet-600 dark:text-violet-400" />
                )}
                <span>{portalLoading ? 'Processing...' : 'Manage Subscription'}</span>
                <ExternalLink className="w-3 h-3 opacity-60" />
              </button>
            )}

            <Link
              href="/pricing"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-violet-600 hover:bg-violet-700 transition shadow-xs"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Upgrade Plan</span>
            </Link>

            {hasStripeCustomer && plan !== 'free' && !isCanceling && (
              <button
                type="button"
                onClick={handleOpenPortal}
                disabled={portalLoading}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/40 hover:bg-red-100 dark:hover:bg-red-900/50 border border-red-200 dark:border-red-900 transition disabled:opacity-60"
              >
                <XCircle className="w-3.5 h-3.5" />
                <span>Cancel Subscription</span>
              </button>
            )}
          </div>
        </div>

        {/* Billing Metadata Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-4 rounded-xl bg-gray-50 dark:bg-gray-800/60 border border-gray-100 dark:border-gray-800">
            <span className="text-[11px] font-semibold text-gray-400 uppercase block mb-1">
              Billing Interval
            </span>
            <span className="text-sm font-bold text-gray-900 dark:text-gray-100 capitalize">
              {plan === 'free' ? 'Free Tier' : interval}
            </span>
          </div>

          <div className="p-4 rounded-xl bg-gray-50 dark:bg-gray-800/60 border border-gray-100 dark:border-gray-800">
            <span className="text-[11px] font-semibold text-gray-400 uppercase block mb-1">
              Current Billing Period
            </span>
            <span className="text-xs font-semibold text-gray-800 dark:text-gray-200">
              {subscription?.current_period_start
                ? `${formatDate(subscription.current_period_start)} – ${formatDate(subscription.current_period_end)}`
                : 'No active paid period'}
            </span>
          </div>

          <div className="p-4 rounded-xl bg-gray-50 dark:bg-gray-800/60 border border-gray-100 dark:border-gray-800">
            <span className="text-[11px] font-semibold text-gray-400 uppercase block mb-1 flex items-center gap-1">
              <Calendar className="w-3 h-3" />
              {isCanceling ? 'Ends On' : 'Renewal Date'}
            </span>
            <span className="text-sm font-bold text-gray-900 dark:text-gray-100">
              {subscription?.current_period_end ? formatDate(subscription.current_period_end) : '—'}
            </span>
          </div>

          <div className="p-4 rounded-xl bg-gray-50 dark:bg-gray-800/60 border border-gray-100 dark:border-gray-800">
            <span className="text-[11px] font-semibold text-gray-400 uppercase block mb-1">
              Cancellation Status
            </span>
            <span className="text-xs font-semibold text-gray-800 dark:text-gray-200">
              {isCanceling
                ? `Cancels on ${formatDate(subscription?.current_period_end)} (Access retained until then)`
                : plan === 'free'
                  ? 'Not applicable'
                  : 'Auto-renews'}
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
