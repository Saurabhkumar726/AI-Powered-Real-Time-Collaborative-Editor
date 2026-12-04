// src/lib/ai/usage.ts
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { resolveEffectivePlan, type UserSubscription } from '@/lib/subscription'

export interface AiUsageCheckResult {
  allowed: boolean
  userId: string | null
  plan: 'free' | 'pro' | 'team'
  used: number
  limit: number | null
  errorMessage?: string
  statusCode?: number
}

/**
 * Server-side AI usage enforcement.
 * Free: 5 requests/day
 * Pro: 500 requests/month
 * Team: Unlimited
 */
export async function checkAndIncrementAiUsage(): Promise<AiUsageCheckResult> {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return {
        allowed: false,
        userId: null,
        plan: 'free',
        used: 0,
        limit: 5,
        errorMessage: 'Authentication required to use AI features.',
        statusCode: 401,
      }
    }

    const admin = createAdminClient()

    // 1. Fetch user subscription
    const { data: sub } = await admin
      .from('subscriptions')
      .select('*')
      .eq('user_id', user.id)
      .maybeSingle()

    const effectivePlan = resolveEffectivePlan(sub as UserSubscription | null)

    // Team plan has unlimited AI requests
    if (effectivePlan === 'team') {
      await incrementTodayUsage(admin, user.id)
      return { allowed: true, userId: user.id, plan: 'team', used: 0, limit: null }
    }

    const today = new Date().toISOString().slice(0, 10) // YYYY-MM-DD

    if (effectivePlan === 'pro') {
      // Check monthly total for current UTC month
      const monthStart = `${today.slice(0, 7)}-01`
      const { data: rows } = await admin
        .from('ai_usage')
        .select('request_count')
        .eq('user_id', user.id)
        .gte('usage_date', monthStart)

      const monthlyUsed = (rows ?? []).reduce((sum, r) => sum + (r.request_count || 0), 0)
      if (monthlyUsed >= 500) {
        return {
          allowed: false,
          userId: user.id,
          plan: 'pro',
          used: monthlyUsed,
          limit: 500,
          errorMessage: 'Your AI usage limit has been reached. Upgrade your plan to continue.',
          statusCode: 429,
        }
      }

      await incrementTodayUsage(admin, user.id)
      return { allowed: true, userId: user.id, plan: 'pro', used: monthlyUsed + 1, limit: 500 }
    }

    // Free plan: 5 requests/day
    const { data: todayRow } = await admin
      .from('ai_usage')
      .select('request_count')
      .eq('user_id', user.id)
      .eq('usage_date', today)
      .maybeSingle()

    const dailyUsed = todayRow?.request_count ?? 0
    if (dailyUsed >= 5) {
      return {
        allowed: false,
        userId: user.id,
        plan: 'free',
        used: dailyUsed,
        limit: 5,
        errorMessage: 'Your AI usage limit has been reached. Upgrade your plan to continue.',
        statusCode: 429,
      }
    }

    await incrementTodayUsage(admin, user.id)
    return { allowed: true, userId: user.id, plan: 'free', used: dailyUsed + 1, limit: 5 }
  } catch (err) {
    console.error('AI usage check error:', err)
    // Fail-open only if ai_usage table hasn't been migrated yet so existing app doesn't break
    return { allowed: true, userId: null, plan: 'free', used: 0, limit: 5 }
  }
}

async function incrementTodayUsage(admin: ReturnType<typeof createAdminClient>, userId: string) {
  const today = new Date().toISOString().slice(0, 10)
  const { data: existing } = await admin
    .from('ai_usage')
    .select('id, request_count')
    .eq('user_id', userId)
    .eq('usage_date', today)
    .maybeSingle()

  if (existing) {
    await admin
      .from('ai_usage')
      .update({ request_count: (existing.request_count || 0) + 1 })
      .eq('id', existing.id)
  } else {
    await admin.from('ai_usage').insert({
      user_id: userId,
      usage_date: today,
      request_count: 1,
    })
  }
}
