// src/app/pricing/loading.tsx
import MarketingShell from '@/components/marketing/MarketingShell'
import BillingSkeleton from '@/components/skeletons/BillingSkeleton'

export default function PricingLoading() {
  return (
    <MarketingShell>
      <BillingSkeleton />
    </MarketingShell>
  )
}
