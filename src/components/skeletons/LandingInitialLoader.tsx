// src/components/skeletons/LandingInitialLoader.tsx
'use client'

import React, { useEffect, useState } from 'react'
import { FileText } from 'lucide-react'
import { LOADING_DURATIONS } from '@/lib/loading'

export default function LandingInitialLoader({ children }: { children: React.ReactNode }) {
  const [phase, setPhase] = useState<'checking' | 'showing' | 'fading' | 'done'>('checking')

  useEffect(() => {
    const alreadyLoaded = sessionStorage.getItem('devcollab-landing-loaded') === '1'
    if (alreadyLoaded) {
      void Promise.resolve().then(() => setPhase('done'))
      return
    }

    void Promise.resolve().then(() => setPhase('showing'))

    let timer2: ReturnType<typeof setTimeout> | undefined
    const timer1 = setTimeout(() => {
      setPhase('fading')
      sessionStorage.setItem('devcollab-landing-loaded', '1')
      timer2 = setTimeout(() => {
        setPhase('done')
      }, 300)
    }, LOADING_DURATIONS.LANDING_INITIAL_MS)

    return () => {
      clearTimeout(timer1)
      if (timer2) clearTimeout(timer2)
    }
  }, [])

  if (phase === 'done') {
    return <>{children}</>
  }

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading DevCollab."
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-white dark:bg-gray-950 text-gray-900 dark:text-gray-100 transition-opacity duration-300 ${
        phase === 'fading' ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      {/* Subtle purple ambient glow */}
      <div className="absolute w-72 h-72 rounded-full bg-violet-600/15 blur-[90px] pointer-events-none" />

      <div className="relative flex flex-col items-center text-center px-6 space-y-5">
        <div className="w-16 h-16 rounded-2xl bg-violet-600 flex items-center justify-center shadow-xl shadow-violet-500/30 motion-safe:animate-pulse">
          <FileText className="w-8 h-8 text-white" />
        </div>

        <div className="space-y-1.5">
          <h1 className="text-2xl font-extrabold tracking-tight bg-gradient-to-r from-violet-600 to-indigo-600 dark:from-violet-400 dark:to-indigo-300 bg-clip-text text-transparent">
            DevCollab
          </h1>
          <p className="text-xs font-medium text-gray-500 dark:text-gray-400">
            Preparing workspace...
          </p>
        </div>

        {/* Progress Track */}
        <div className="w-48 h-1.5 rounded-full bg-gray-100 dark:bg-gray-800 overflow-hidden">
          <div className="h-full w-2/3 rounded-full bg-gradient-to-r from-violet-600 to-indigo-500 devcollab-shimmer" />
        </div>
      </div>
    </div>
  )
}
