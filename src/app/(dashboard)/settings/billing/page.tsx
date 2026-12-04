// src/app/(dashboard)/settings/billing/page.tsx
import React from 'react'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import SubscriptionStatus from '@/components/billing/SubscriptionStatus'
import FeatureGate from '@/components/billing/FeatureGate'
import { CreditCard, Sparkles } from 'lucide-react'

export default async function BillingSettingsPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  return (
    <div className="p-6 sm:p-8 max-w-5xl mx-auto space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2 text-violet-600 dark:text-violet-400 text-xs font-bold uppercase tracking-wider mb-1">
            <CreditCard className="w-4 h-4" />
            <span>Account & Billing</span>
          </div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
            Subscription & Billing
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            View your active plan, billing cycle, and manage invoices or cancellation via Stripe.
          </p>
        </div>
      </div>

      <SubscriptionStatus />

      {/* Feature Gate Preview / Priority AI Status */}
      <FeatureGate requiredPlan="pro" featureName="Priority AI & Advanced Collaboration">
        <div className="p-6 rounded-2xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/40 dark:bg-emerald-950/20 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-950 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-gray-900 dark:text-gray-100">
              Pro & Advanced Features Unlocked
            </h3>
            <p className="text-xs text-gray-600 dark:text-gray-400">
              You have full access to unlimited documents, version history, advanced sharing, and expanded AI quotas.
            </p>
          </div>
        </div>
      </FeatureGate>
    </div>
  )
}
