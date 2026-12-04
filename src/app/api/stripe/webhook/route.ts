// src/app/api/stripe/webhook/route.ts
import { NextResponse } from 'next/server'
import type Stripe from 'stripe'
import { getStripe, resolvePlanFromPriceId } from '@/lib/stripe'
import { createAdminClient } from '@/lib/supabase/admin'
import type { BillingInterval, PlanId, SubscriptionStatus } from '@/lib/subscription'

function toIsoOrNull(unixSeconds?: number | null): string | null {
  if (!unixSeconds || typeof unixSeconds !== 'number') return null
  return new Date(unixSeconds * 1000).toISOString()
}

function normalizeStatus(status: Stripe.Subscription.Status): SubscriptionStatus {
  const allowed: SubscriptionStatus[] = [
    'active',
    'trialing',
    'past_due',
    'canceled',
    'incomplete',
    'incomplete_expired',
    'unpaid',
  ]
  return allowed.includes(status as SubscriptionStatus)
    ? (status as SubscriptionStatus)
    : 'incomplete'
}

async function syncSubscriptionToSupabase(
  subscription: Stripe.Subscription,
  fallbackUserId?: string | null
) {
  const admin = createAdminClient()
  const customerId =
    typeof subscription.customer === 'string'
      ? subscription.customer
      : subscription.customer?.id

  let userId = subscription.metadata?.userId || fallbackUserId || null

  if (!userId && customerId) {
    const { data: existing } = await admin
      .from('subscriptions')
      .select('user_id')
      .eq('stripe_customer_id', customerId)
      .maybeSingle()
    userId = existing?.user_id ?? null
  }

  if (!userId) {
    console.warn('Stripe webhook: could not resolve user_id for subscription', subscription.id)
    return
  }

  const firstItem = subscription.items.data[0]
  const priceId = firstItem?.price?.id ?? null
  const resolved = resolvePlanFromPriceId(priceId)

  const plan: PlanId =
    resolved.plan !== 'free'
      ? resolved.plan
      : ((subscription.metadata?.plan as PlanId) || 'free')

  const interval: BillingInterval =
    resolved.plan !== 'free'
      ? resolved.interval
      : ((subscription.metadata?.billingInterval as BillingInterval) || 'monthly')

  const status = normalizeStatus(subscription.status)

  // Support both top-level period fields and item-level period fields across Stripe API versions
  type PeriodCarrier = { current_period_start?: number; current_period_end?: number }
  const subPeriods = subscription as unknown as PeriodCarrier
  const itemPeriods = firstItem as unknown as PeriodCarrier | undefined
  const periodStartUnix = subPeriods.current_period_start ?? itemPeriods?.current_period_start ?? null
  const periodEndUnix = subPeriods.current_period_end ?? itemPeriods?.current_period_end ?? null

  const effectivePlan: PlanId =
    status === 'canceled' || status === 'incomplete_expired' ? 'free' : plan

  await admin.from('subscriptions').upsert(
    {
      user_id: userId,
      stripe_customer_id: customerId ?? null,
      stripe_subscription_id: subscription.id,
      stripe_price_id: priceId,
      plan: effectivePlan,
      billing_interval: interval,
      status,
      current_period_start: toIsoOrNull(periodStartUnix),
      current_period_end: toIsoOrNull(periodEndUnix),
      cancel_at_period_end: Boolean(subscription.cancel_at_period_end),
    },
    { onConflict: 'user_id' }
  )
}

export async function POST(req: Request) {
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET
  if (!webhookSecret) {
    console.error('STRIPE_WEBHOOK_SECRET is not configured.')
    return NextResponse.json({ error: 'Webhook configuration error.' }, { status: 500 })
  }

  const signature = req.headers.get('stripe-signature')
  if (!signature) {
    return NextResponse.json({ error: 'Missing stripe-signature header.' }, { status: 400 })
  }

  let event: Stripe.Event
  const stripe = getStripe()

  try {
    const rawBody = await req.text()
    event = stripe.webhooks.constructEvent(rawBody, signature, webhookSecret)
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Invalid signature'
    console.error('Stripe webhook signature verification failed:', message)
    return NextResponse.json({ error: 'Invalid webhook signature.' }, { status: 400 })
  }

  try {
    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session
        if (session.mode === 'subscription' && session.subscription) {
          const subscriptionId =
            typeof session.subscription === 'string'
              ? session.subscription
              : session.subscription.id
          const subscription = await stripe.subscriptions.retrieve(subscriptionId)
          await syncSubscriptionToSupabase(subscription, session.metadata?.userId)
        }
        break
      }

      case 'customer.subscription.created':
      case 'customer.subscription.updated': {
        const subscription = event.data.object as Stripe.Subscription
        await syncSubscriptionToSupabase(subscription)
        break
      }

      case 'customer.subscription.deleted': {
        const subscription = event.data.object as Stripe.Subscription
        const admin = createAdminClient()
        const customerId =
          typeof subscription.customer === 'string'
            ? subscription.customer
            : subscription.customer?.id

        if (customerId) {
          await admin
            .from('subscriptions')
            .update({
              plan: 'free',
              status: 'canceled',
              cancel_at_period_end: false,
              stripe_subscription_id: null,
              stripe_price_id: null,
            })
            .eq('stripe_customer_id', customerId)
        }
        break
      }

      case 'invoice.paid': {
        const invoice = event.data.object as Stripe.Invoice & {
          subscription?: string | { id: string } | null
        }
        const subId =
          typeof invoice.subscription === 'string'
            ? invoice.subscription
            : invoice.subscription?.id
        if (subId) {
          const subscription = await stripe.subscriptions.retrieve(subId)
          await syncSubscriptionToSupabase(subscription)
        }
        break
      }

      case 'invoice.payment_failed': {
        const invoice = event.data.object as Stripe.Invoice
        const customerId =
          typeof invoice.customer === 'string' ? invoice.customer : invoice.customer?.id
        if (customerId) {
          const admin = createAdminClient()
          await admin
            .from('subscriptions')
            .update({ status: 'past_due' })
            .eq('stripe_customer_id', customerId)
        }
        break
      }

      default:
        break
    }

    return NextResponse.json({ received: true })
  } catch (err: unknown) {
    console.error('Stripe webhook handler error:', err)
    return NextResponse.json({ error: 'Webhook processing failed.' }, { status: 500 })
  }
}
