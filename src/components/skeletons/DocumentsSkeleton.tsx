// src/components/skeletons/DocumentsSkeleton.tsx
import React from 'react'
import { Skeleton, SkeletonButton, SkeletonHeading, SkeletonListItem } from '@/components/ui/Skeleton'

export default function DocumentsSkeleton() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading workspace documents."
      className="p-6 sm:p-8 max-w-5xl mx-auto space-y-8"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-2">
          <SkeletonHeading className="w-44" />
          <Skeleton className="h-3.5 w-36" />
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <SkeletonButton className="w-24" />
          <SkeletonButton className="w-28" />
          <SkeletonButton className="w-32" />
          <SkeletonButton className="w-36" />
        </div>
      </div>

      <div className="flex items-center gap-2 border-b border-gray-200 dark:border-gray-800 pb-2">
        <Skeleton className="h-8 w-36 rounded-lg" />
        <Skeleton className="h-8 w-24 rounded-lg" />
      </div>

      <div className="space-y-2.5">
        <SkeletonListItem />
        <SkeletonListItem />
        <SkeletonListItem />
        <SkeletonListItem />
      </div>
    </div>
  )
}
