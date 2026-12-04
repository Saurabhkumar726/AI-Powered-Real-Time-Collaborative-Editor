// src/lib/subscription.ts

export type PlanId = 'free' | 'pro' | 'team'
export type BillingInterval = 'monthly' | 'yearly'
export type SubscriptionStatus =
  | 'active'
  | 'trialing'
  | 'past_due'
  | 'canceled'
  | 'incomplete'
  | 'incomplete_expired'
  | 'unpaid'

export interface UserSubscription {
  id?: string
  user_id: string
  stripe_customer_id: string | null
  stripe_subscription_id: string | null
  stripe_price_id: string | null
  plan: PlanId
  billing_interval: BillingInterval
  status: SubscriptionStatus
  current_period_start: string | null
  current_period_end: string | null
  cancel_at_period_end: boolean
  created_at?: string
  updated_at?: string
}

export interface PlanMetadata {
  id: PlanId
  name: string
  tagline: string
  monthlyPrice: number
  yearlyPrice: number
  monthlyLabel: string
  yearlyLabel: string
  yearlySavings?: string
  popular?: boolean
  features: string[]
}

export const PLAN_CATALOG: Record<PlanId, PlanMetadata> = {
  free: {
    id: 'free',
    name: 'Free',
    tagline: 'Essential real-time collaboration for individuals.',
    monthlyPrice: 0,
    yearlyPrice: 0,
    monthlyLabel: '$0/month',
    yearlyLabel: '$0/year',
    features: [
      '3 collaborative documents',
      'Basic real-time collaboration',
      'Basic editor',
      'Limited AI assistance',
      '5 AI requests/day',
      'Basic sharing',
      'Community support',
    ],
  },
  pro: {
    id: 'pro',
    name: 'Pro',
    tagline: 'Advanced AI & unlimited docs for power builders.',
    monthlyPrice: 9.99,
    yearlyPrice: 99,
    monthlyLabel: '$9.99/month',
    yearlyLabel: '$99/year',
    yearlySavings: 'Save 17%',
    popular: true,
    features: [
      'Unlimited documents',
      'Real-time collaboration',
      'Advanced AI assistance',
      '500 AI requests/month',
      'Version history',
      'Advanced sharing',
      'Export documents',
      'Priority support',
      'Advanced collaboration features',
    ],
  },
  team: {
    id: 'team',
    name: 'Team',
    tagline: 'Unlimited AI, team workspaces & admin controls.',
    monthlyPrice: 24.99,
    yearlyPrice: 249,
    monthlyLabel: '$24.99/month',
    yearlyLabel: '$249/year',
    yearlySavings: 'Save 17%',
    features: [
      'Everything in Pro',
      'Team workspaces',
      'Unlimited collaborators',
      'Team permissions',
      'Admin controls',
      'Advanced analytics',
      'Unlimited AI requests',
      'Priority support',
      'Team billing',
    ],
  },
}

const PAID_ACCESS_STATUSES: SubscriptionStatus[] = ['active', 'trialing']

/**
 * Determines the effective plan taking into account status and cancel_at_period_end.
 * If cancel_at_period_end = true, the user retains paid access until current_period_end.
 */
export function resolveEffectivePlan(subscription?: Partial<UserSubscription> | null): PlanId {
  if (!subscription || !subscription.plan || subscription.plan === 'free') {
    return 'free'
  }

  const status = subscription.status || 'active'
  const isPaidStatus = PAID_ACCESS_STATUSES.includes(status)

  if (!isPaidStatus) {
    return 'free'
  }

  if (subscription.current_period_end) {
    const periodEnd = new Date(subscription.current_period_end).getTime()
    if (!Number.isNaN(periodEnd) && periodEnd < Date.now() && subscription.cancel_at_period_end) {
      return 'free'
    }
  }

  return subscription.plan
}

export function getPlanRank(plan: PlanId): number {
  if (plan === 'team') return 3
  if (plan === 'pro') return 2
  return 1
}
