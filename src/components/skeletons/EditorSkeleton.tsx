// src/components/skeletons/EditorSkeleton.tsx
import React from 'react'
import { Skeleton, SkeletonAvatar, SkeletonButton, SkeletonEditorBlock } from '@/components/ui/Skeleton'

export default function EditorSkeleton() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading collaborative editor."
      className="flex flex-col h-screen overflow-hidden bg-white dark:bg-gray-950"
    >
      {/* Top Header Skeleton */}
      <div className="h-14 border-b border-gray-200 dark:border-gray-800 flex items-center justify-between px-4 bg-white dark:bg-gray-900">
        <div className="flex items-center gap-3">
          <Skeleton className="w-8 h-8 rounded-lg" />
          <Skeleton className="w-8 h-8 rounded-lg" />
          <Skeleton className="h-5 w-48 sm:w-64" />
        </div>
        <div className="flex items-center gap-2">
          <SkeletonButton className="w-20 h-8" />
          <SkeletonButton className="w-20 h-8" />
          <Skeleton className="w-8 h-8 rounded-lg" />
        </div>
      </div>

      {/* Presence Bar Skeleton */}
      <div className="px-4 py-2 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between bg-white/50 dark:bg-gray-900/50">
        <div className="flex items-center gap-2">
          <Skeleton className="h-3.5 w-28" />
          <div className="flex items-center -space-x-1.5">
            <SkeletonAvatar size="sm" />
            <SkeletonAvatar size="sm" />
            <SkeletonAvatar size="sm" />
          </div>
        </div>
        <Skeleton className="h-3.5 w-24" />
      </div>

      {/* Toolbar Skeleton */}
      <div className="border-b border-gray-200 dark:border-gray-800 px-4 py-2 flex flex-wrap items-center gap-2 bg-white dark:bg-gray-900">
        {Array.from({ length: 10 }).map((_, idx) => (
          <Skeleton key={idx} className="h-7 w-16 rounded-lg" />
        ))}
      </div>

      {/* Editor Canvas Skeleton */}
      <div className="flex-1 overflow-y-auto p-6 md:p-12 bg-gray-50/60 dark:bg-gray-950">
        <div className="max-w-3xl mx-auto rounded-2xl border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 min-h-[700px] p-8 md:p-14">
          <SkeletonEditorBlock />
        </div>
      </div>
    </div>
  )
}
