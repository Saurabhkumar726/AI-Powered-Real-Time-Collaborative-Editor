// src/components/landing/PricingPreview.tsx
'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { Check, Sparkles, ArrowRight } from 'lucide-react'
import BillingToggle from '@/components/pricing/BillingToggle'
import type { BillingInterval } from '@/lib/subscription'

const PREVIEW_PLANS = [
  {
    name: 'Free',
    monthly: '$0/month',
    yearly: '$0/year',
    features: ['Basic collaboration', 'Limited AI', 'Basic documents'],
    cta: 'Get Started',
    href: '/register',
    popular: false,
  },
  {
    name: 'Pro',
    monthly: '$9.99/month',
    yearly: '$99/year',
    features: ['Advanced AI', 'Unlimited documents', 'Version history', 'More collaboration'],
    cta: 'Upgrade to Pro',
    href: '/pricing',
    popular: true,
  },
  {
    name: 'Team',
    monthly: '$24.99/month',
    yearly: '$249/year',
    features: ['Team workspaces', 'Unlimited collaborators', 'Advanced governance', 'Unlimited AI'],
    cta: 'Choose Team',
    href: '/pricing',
    popular: false,
  },
]

export default function PricingPreview() {
  const [interval, setInterval] = useState<BillingInterval>('monthly')

  return (
    <section
      id="pricing-preview"
      aria-labelledby="pricing-preview-heading"
      className="py-20 border-t border-gray-100 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-900/40"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="inline-block px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-violet-50 dark:bg-violet-950/60 text-violet-700 dark:text-violet-300 border border-violet-200/80 dark:border-violet-800/80 mb-3">
            Pricing
          </span>
          <h2
            id="pricing-preview-heading"
            className="text-3xl font-extrabold text-gray-900 dark:text-gray-100 tracking-tight sm:text-4xl mb-6"
          >
            Choose the Workspace That Fits You
          </h2>

          <BillingToggle interval={interval} onChange={setInterval} />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {PREVIEW_PLANS.map((plan) => (
            <div
              key={plan.name}
              className={`rounded-2xl p-6 border flex flex-col ${
                plan.popular
                  ? 'border-violet-500 bg-violet-50/30 dark:bg-violet-950/20 shadow-lg relative'
                  : 'border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900'
              }`}
            >
              {plan.popular && (
                <span className="absolute -top-3 left-6 inline-flex items-center gap-1 px-3 py-0.5 rounded-full text-[11px] font-bold bg-violet-600 text-white">
                  <Sparkles className="w-3 h-3" />
                  Most Popular
                </span>
              )}

              <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-1">
                {plan.name}
              </h3>
              <p className="text-2xl font-extrabold text-gray-900 dark:text-gray-100 mb-5">
                {interval === 'yearly' ? plan.yearly : plan.monthly}
              </p>

              <ul className="space-y-2.5 mb-6 flex-1">
                {plan.features.map((f) => (
                  <li
                    key={f}
                    className="flex items-center gap-2 text-xs text-gray-700 dark:text-gray-300"
                  >
                    <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>

              <Link
                href={plan.href}
                className={`w-full text-center py-2.5 rounded-xl text-xs font-semibold transition ${
                  plan.popular
                    ? 'bg-violet-600 hover:bg-violet-700 text-white shadow-xs'
                    : 'bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-900 dark:text-gray-100'
                }`}
              >
                {plan.cta}
              </Link>
            </div>
          ))}
        </div>

        <div className="mt-10 text-center">
          <Link
            href="/pricing"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-violet-600 dark:text-violet-400 hover:underline"
          >
            <span>View Full Pricing</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </section>
  )
}
