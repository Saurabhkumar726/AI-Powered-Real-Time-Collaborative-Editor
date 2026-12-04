// src/components/marketing/MarketingShell.tsx
import React from 'react'
import SiteHeader from './SiteHeader'
import SiteFooter from './SiteFooter'

interface Props {
  children: React.ReactNode
}

export default function MarketingShell({ children }: Props) {
  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-gray-950 text-gray-900 dark:text-gray-100 transition-colors duration-200">
      <SiteHeader />
      <main className="flex-1">{children}</main>
      <SiteFooter />
    </div>
  )
}
