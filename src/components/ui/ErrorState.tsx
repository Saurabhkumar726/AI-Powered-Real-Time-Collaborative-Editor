// src/components/ui/ErrorState.tsx
'use client'

import React from 'react'
import { AlertTriangle, RotateCcw } from 'lucide-react'

interface Props {
  title?: string
  message?: string
  onRetry?: () => void
}

export default function ErrorState({
  title = 'Something went wrong.',
  message = "We couldn't load this content right now.",
  onRetry,
}: Props) {
  return (
    <div
      role="alert"
      className="p-8 rounded-2xl border border-red-200 dark:border-red-900/60 bg-red-50/50 dark:bg-red-950/20 text-center max-w-md mx-auto my-8 space-y-3"
    >
      <div className="w-11 h-11 rounded-xl bg-red-100 dark:bg-red-950/70 flex items-center justify-center mx-auto text-red-600 dark:text-red-400">
        <AlertTriangle className="w-5 h-5" />
      </div>
      <h3 className="text-base font-bold text-gray-900 dark:text-gray-100">{title}</h3>
      <p className="text-xs text-gray-600 dark:text-gray-400">{message}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-violet-600 hover:bg-violet-700 transition"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Try Again</span>
        </button>
      )}
    </div>
  )
}
