// src/lib/feature-access.ts
import {
  getPlanRank,
  resolveEffectivePlan,
  type PlanId,
  type SubscriptionStatus,
  type UserSubscription,
} from './subscription'

export interface FeatureAccess {
  plan: PlanId
  status: SubscriptionStatus
  isFree: boolean
  isPro: boolean
  isTeam: boolean
  isActive: boolean
  canUseAI: boolean
  canUseUnlimitedDocuments: boolean
  canUseTeamWorkspace: boolean
  canUseAdvancedFeatures: boolean
  aiDailyLimit: number | null
  aiMonthlyLimit: number | null
  maxDocuments: number | null
}

export function getFeatureAccess(subscription?: Partial<UserSubscription> | null): FeatureAccess {
  const effectivePlan = resolveEffectivePlan(subscription)
  const status: SubscriptionStatus = subscription?.status ?? 'active'
  const isActive = status === 'active' || status === 'trialing'

  const isFree = effectivePlan === 'free'
  const isPro = effectivePlan === 'pro'
  const isTeam = effectivePlan === 'team'

  return {
    plan: effectivePlan,
    status,
    isFree,
    isPro,
    isTeam,
    isActive,
    canUseAI: true, // All plans have AI access up to their tier limit
    canUseUnlimitedDocuments: isPro || isTeam,
    canUseTeamWorkspace: isTeam,
    canUseAdvancedFeatures: isPro || isTeam,
    aiDailyLimit: isFree ? 5 : null,
    aiMonthlyLimit: isPro ? 500 : null,
    maxDocuments: isFree ? 3 : null,
  }
}

export function hasRequiredPlan(currentPlan: PlanId, requiredPlan: PlanId): boolean {
  return getPlanRank(currentPlan) >= getPlanRank(requiredPlan)
}
