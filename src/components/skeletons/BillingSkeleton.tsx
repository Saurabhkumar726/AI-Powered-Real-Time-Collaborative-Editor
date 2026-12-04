// src/components/skeletons/BillingSkeleton.tsx
import React from 'react'
import { Skeleton, SkeletonButton, SkeletonHeading } from '@/components/ui/Skeleton'

export default function BillingSkeleton() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading billing information."
      className="p-6 sm:p-8 max-w-5xl mx-auto space-y-8"
    >
      <div className="space-y-2">
        <Skeleton className="h-3 w-28" />
        <SkeletonHeading className="w-56" />
        <Skeleton className="h-3.5 w-80 max-w-full" />
      </div>

      <div className="p-6 sm:p-8 rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-100 dark:border-gray-800 pb-6">
          <div className="space-y-2">
            <Skeleton className="h-3.5 w-24" />
            <Skeleton className="h-8 w-40" />
          </div>
          <div className="flex items-center gap-2.5">
            <SkeletonButton className="w-36" />
            <SkeletonButton className="w-28" />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Skeleton className="h-20 rounded-xl" />
          <Skeleton className="h-20 rounded-xl" />
          <Skeleton className="h-20 rounded-xl" />
          <Skeleton className="h-20 rounded-xl" />
        </div>
      </div>
    </div>
  )
}
