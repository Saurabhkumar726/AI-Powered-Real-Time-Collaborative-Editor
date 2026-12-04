// src/lib/stripe.ts
import Stripe from 'stripe'
import type { BillingInterval, PlanId } from './subscription'

let stripeInstance: Stripe | null = null

export function getStripe(): Stripe {
  if (!stripeInstance) {
    const secretKey = process.env.STRIPE_SECRET_KEY
    if (!secretKey) {
      throw new Error('STRIPE_SECRET_KEY is not configured in environment variables.')
    }
    stripeInstance = new Stripe(secretKey, {
      typescript: true,
    })
  }
  return stripeInstance
}

export function getAppUrl(): string {
  return (process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000').replace(/\/$/, '')
}

/**
 * Server-side mapping from (plan, interval) -> Stripe Price ID.
 * Never trust a price ID sent from the browser.
 */
export function getStripePriceId(plan: Exclude<PlanId, 'free'>, interval: BillingInterval): string {
  const map: Record<Exclude<PlanId, 'free'>, Record<BillingInterval, string | undefined>> = {
    pro: {
      monthly: process.env.STRIPE_PRO_MONTHLY_PRICE_ID,
      yearly: process.env.STRIPE_PRO_YEARLY_PRICE_ID,
    },
    team: {
      monthly: process.env.STRIPE_TEAM_MONTHLY_PRICE_ID,
      yearly: process.env.STRIPE_TEAM_YEARLY_PRICE_ID,
    },
  }

  const priceId = map[plan]?.[interval]
  if (!priceId) {
    throw new Error(`Stripe Price ID is not configured for ${plan} (${interval}).`)
  }
  return priceId
}

/**
 * Resolve internal PlanId & BillingInterval from a Stripe Price ID.
 */
export function resolvePlanFromPriceId(
  priceId?: string | null
): { plan: PlanId; interval: BillingInterval } {
  if (!priceId) return { plan: 'free', interval: 'monthly' }

  if (priceId === process.env.STRIPE_PRO_MONTHLY_PRICE_ID) {
    return { plan: 'pro', interval: 'monthly' }
  }
  if (priceId === process.env.STRIPE_PRO_YEARLY_PRICE_ID) {
    return { plan: 'pro', interval: 'yearly' }
  }
  if (priceId === process.env.STRIPE_TEAM_MONTHLY_PRICE_ID) {
    return { plan: 'team', interval: 'monthly' }
  }
  if (priceId === process.env.STRIPE_TEAM_YEARLY_PRICE_ID) {
    return { plan: 'team', interval: 'yearly' }
  }

  return { plan: 'free', interval: 'monthly' }
}
