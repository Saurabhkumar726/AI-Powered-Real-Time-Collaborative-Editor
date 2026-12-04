// src/hooks/useSubscription.ts
'use client'

import { useState, useEffect, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'
import { getFeatureAccess, type FeatureAccess } from '@/lib/feature-access'
import type { UserSubscription } from '@/lib/subscription'

export interface UseSubscriptionResult extends FeatureAccess {
  loading: boolean
  isAuthenticated: boolean
  userId: string | null
  subscription: UserSubscription | null
  error: string | null
  refresh: () => Promise<void>
}

export function useSubscription(): UseSubscriptionResult {
  const [loading, setLoading] = useState(true)
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [userId, setUserId] = useState<string | null>(null)
  const [subscription, setSubscription] = useState<UserSubscription | null>(null)
  const [error, setError] = useState<string | null>(null)

  const loadSubscription = useCallback(async (isInitial = false) => {
    if (!isInitial) {
      setLoading(true)
      setError(null)
    }
    try {
      const supabase = createClient()
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser()

      if (userError || !user) {
        setIsAuthenticated(false)
        setUserId(null)
        setSubscription(null)
        setLoading(false)
        return
      }

      setIsAuthenticated(true)
      setUserId(user.id)

      const { data, error: subError } = await supabase
        .from('subscriptions')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle()

      if (subError) {
        console.warn('Subscription lookup notice:', subError.message)
        setSubscription(null)
      } else {
        setSubscription((data as UserSubscription) ?? null)
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Unable to load subscription status.'
      setError(message)
      setSubscription(null)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void Promise.resolve().then(() => loadSubscription(true))
  }, [loadSubscription])

  const refresh = useCallback(() => loadSubscription(false), [loadSubscription])

  const access = getFeatureAccess(subscription)

  return {
    ...access,
    loading,
    isAuthenticated,
    userId,
    subscription,
    error,
    refresh,
  }
}
