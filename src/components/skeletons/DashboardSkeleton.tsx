// src/components/skeletons/DashboardSkeleton.tsx
import React from 'react'
import { Skeleton, SkeletonButton, SkeletonCard, SkeletonHeading } from '@/components/ui/Skeleton'

export default function DashboardSkeleton() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading dashboard."
      className="p-6 sm:p-8 max-w-5xl mx-auto space-y-8"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-2">
          <SkeletonHeading className="w-48" />
          <Skeleton className="h-3.5 w-64" />
        </div>
        <div className="flex items-center gap-2.5">
          <SkeletonButton className="w-36" />
          <SkeletonButton className="w-36" />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <SkeletonCard />
        <SkeletonCard />
        <SkeletonCard />
      </div>
    </div>
  )
}
