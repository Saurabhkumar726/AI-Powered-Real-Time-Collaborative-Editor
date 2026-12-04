// src/app/api/stripe/create-checkout-session/route.ts
import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { getAppUrl, getStripe, getStripePriceId } from '@/lib/stripe'
import { resolveEffectivePlan, type BillingInterval, type PlanId, type UserSubscription } from '@/lib/subscription'

export async function POST(req: Request) {
  try {
    const supabase = await createClient()
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json({ error: 'Authentication required. Please sign in.' }, { status: 401 })
    }

    const body = await req.json().catch(() => ({}))
    const plan = body?.plan as PlanId | undefined
    const interval = (body?.interval || 'monthly') as BillingInterval

    if (plan !== 'pro' && plan !== 'team') {
      return NextResponse.json({ error: 'Invalid subscription plan selected.' }, { status: 400 })
    }

    if (interval !== 'monthly' && interval !== 'yearly') {
      return NextResponse.json({ error: 'Invalid billing interval selected.' }, { status: 400 })
    }

    const admin = createAdminClient()
    const stripe = getStripe()
    const priceId = getStripePriceId(plan, interval)
    const appUrl = getAppUrl()

    // Check existing subscription record
    const { data: existingSub } = await admin
      .from('subscriptions')
      .select('*')
      .eq('user_id', user.id)
      .maybeSingle()

    const currentEffectivePlan = resolveEffectivePlan(existingSub as UserSubscription | null)
    if (
      existingSub &&
      currentEffectivePlan === plan &&
      existingSub.billing_interval === interval &&
      existingSub.status === 'active'
    ) {
      return NextResponse.json(
        { error: `You are already subscribed to the ${plan.toUpperCase()} (${interval}) plan.` },
        { status: 400 }
      )
    }

    // Reuse existing Stripe Customer or create a new one
    let stripeCustomerId = existingSub?.stripe_customer_id ?? null

    if (!stripeCustomerId) {
      const customer = await stripe.customers.create({
        email: user.email ?? undefined,
        metadata: {
          userId: user.id,
        },
      })
      stripeCustomerId = customer.id

      await admin.from('subscriptions').upsert(
        {
          user_id: user.id,
          stripe_customer_id: stripeCustomerId,
          plan: existingSub?.plan || 'free',
          status: existingSub?.status || 'active',
        },
        { onConflict: 'user_id' }
      )
    }

    // Create Stripe Subscription Checkout Session
    const session = await stripe.checkout.sessions.create({
      mode: 'subscription',
      customer: stripeCustomerId,
      line_items: [
        {
          price: priceId,
          quantity: 1,
        },
      ],
      allow_promotion_codes: true,
      success_url: `${appUrl}/pricing/success?session_id={CHECKOUT_SESSION_ID}&plan=${plan}`,
      cancel_url: `${appUrl}/pricing/cancel`,
      metadata: {
        userId: user.id,
        plan,
        billingInterval: interval,
      },
      subscription_data: {
        metadata: {
          userId: user.id,
          plan,
          billingInterval: interval,
        },
      },
    })

    if (!session.url) {
      return NextResponse.json({ error: 'Unable to create checkout session URL.' }, { status: 500 })
    }

    return NextResponse.json({ url: session.url })
  } catch (error: unknown) {
    console.error('Stripe checkout session error:', error)
    return NextResponse.json(
      { error: 'Unable to start checkout right now. Please try again shortly.' },
      { status: 500 }
    )
  }
}
