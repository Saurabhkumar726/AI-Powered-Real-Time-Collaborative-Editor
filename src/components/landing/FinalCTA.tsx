// src/components/landing/FinalCTA.tsx
import React from 'react'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'

export default function FinalCTA() {
  return (
    <section
      aria-labelledby="final-cta-heading"
      className="relative overflow-hidden py-20 border-t border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-950"
    >
      {/* Subtle purple ambient glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[520px] h-[240px] bg-gradient-to-tr from-violet-600/15 via-indigo-500/15 to-purple-500/10 blur-[110px] rounded-full pointer-events-none" />

      <div className="relative max-w-4xl mx-auto px-4 text-center">
        <h2
          id="final-cta-heading"
          className="text-3xl sm:text-5xl font-extrabold tracking-tight text-gray-900 dark:text-gray-100 mb-4"
        >
          Build. Collaborate. Ship.
        </h2>
        <p className="max-w-xl mx-auto text-sm sm:text-base text-gray-600 dark:text-gray-400 mb-8 leading-relaxed">
          Bring your engineering knowledge, teammates, and AI into one collaborative workspace.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link
            href="/register"
            className="w-full sm:w-auto flex items-center justify-center gap-2 px-8 py-3.5 text-sm sm:text-base font-bold text-white bg-violet-600 hover:bg-violet-700 rounded-2xl shadow-xl shadow-violet-500/25 transition motion-safe:hover:-translate-y-0.5"
          >
            <span>Start Free</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            href="/dashboard"
            className="w-full sm:w-auto flex items-center justify-center gap-2 px-8 py-3.5 text-sm sm:text-base font-semibold text-gray-700 dark:text-gray-200 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-2xl transition"
          >
            <span>Explore Dashboard</span>
          </Link>
        </div>
      </div>
    </section>
  )
}
