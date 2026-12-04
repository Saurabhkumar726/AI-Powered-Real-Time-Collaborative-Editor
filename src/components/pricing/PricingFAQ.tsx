// src/components/pricing/PricingFAQ.tsx
'use client'

import React, { useState } from 'react'
import { ChevronDown } from 'lucide-react'

const FAQS = [
  {
    q: 'Can I cancel anytime?',
    a: 'Yes. You can cancel your subscription anytime from your Billing Settings or Stripe Customer Portal with one click—no lock-in or cancellation fees.',
  },
  {
    q: 'What happens when I cancel?',
    a: 'When you cancel, cancel_at_period_end is enabled so you keep full access to your Pro or Team features until the end of your current billing cycle. After that, your account automatically reverts to Free.',
  },
  {
    q: 'Can I change my plan?',
    a: 'Yes. You can upgrade from Free to Pro or Team directly from the Pricing page, or switch between plans and billing intervals inside the Stripe Customer Portal.',
  },
  {
    q: 'Do you support yearly billing?',
    a: 'Yes! Switch the billing toggle to Yearly to save 17%—Pro is $99/year and Team is $249/year.',
  },
  {
    q: 'Is my payment information secure?',
    a: 'All payments are processed securely by Stripe (PCI DSS Level 1). DevCollab never stores card numbers, CVVs, or sensitive payment credentials in our database.',
  },
  {
    q: 'What happens when I reach my AI limit?',
    a: 'Free users get 5 AI requests/day and Pro users get 500 AI requests/month. Once reached, AI endpoints return a clear limit notice with a quick Upgrade Plan option—your documents remain fully editable.',
  },
  {
    q: 'Can I upgrade from Pro to Team?',
    a: 'Yes. Click "Upgrade to Team" on the Pricing page or switch plans in your Billing Portal—Stripe automatically prorates the remaining balance.',
  },
  {
    q: 'Can I downgrade to Free?',
    a: 'Yes. Simply cancel your paid subscription via Manage Subscription in /settings/billing, and your account will transition to Free at the end of your billing period.',
  },
]

export default function PricingFAQ() {
  const [openIdx, setOpenIdx] = useState<number | null>(0)

  return (
    <section aria-labelledby="faq-heading" className="mt-20 max-w-3xl mx-auto">
      <div className="text-center mb-10">
        <h2 id="faq-heading" className="text-2xl sm:text-3xl font-extrabold tracking-tight">
          Frequently Asked Questions
        </h2>
        <p className="mt-2 text-xs sm:text-sm text-gray-500 dark:text-gray-400">
          Everything you need to know about billing, upgrades, and AI usage limits.
        </p>
      </div>

      <div className="space-y-3">
        {FAQS.map((item, idx) => {
          const isOpen = openIdx === idx
          return (
            <div
              key={item.q}
              className="rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 overflow-hidden"
            >
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpenIdx(isOpen ? null : idx)}
                className="w-full flex items-center justify-between px-5 py-4 text-left text-sm font-semibold text-gray-900 dark:text-gray-100 focus:outline-hidden focus-visible:ring-2 focus-visible:ring-violet-500"
              >
                <span>{item.q}</span>
                <ChevronDown
                  className={`w-4 h-4 text-gray-400 shrink-0 transition-transform duration-200 ${
                    isOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>
              {isOpen && (
                <div className="px-5 pb-4 pt-2 border-t border-gray-100 dark:border-gray-800 text-xs text-gray-600 dark:text-gray-400 leading-relaxed">
                  {item.a}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </section>
  )
}
