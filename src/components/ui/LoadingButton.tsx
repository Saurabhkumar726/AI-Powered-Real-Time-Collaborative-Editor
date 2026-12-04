// src/components/ui/LoadingButton.tsx
'use client'

import React from 'react'
import { Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'

interface Props extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  loading?: boolean
  loadingText?: string
  children: React.ReactNode
}

export default function LoadingButton({
  loading = false,
  loadingText,
  disabled,
  className,
  children,
  ...props
}: Props) {
  return (
    <button
      disabled={loading || disabled}
      aria-busy={loading}
      className={cn(
        'inline-flex items-center justify-center gap-2 transition disabled:opacity-60 disabled:cursor-not-allowed',
        className
      )}
      {...props}
    >
      {loading && <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />}
      <span>{loading && loadingText ? loadingText : children}</span>
    </button>
  )
}
