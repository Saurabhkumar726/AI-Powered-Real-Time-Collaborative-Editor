// src/app/(dashboard)/layout.tsx
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import DashboardSidebar from '@/components/workspace/DashboardSidebar'
import CommandPalette from '@/components/workspace/CommandPalette'
import QuickScratchpad from '@/components/workspace/QuickScratchpad'

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50 dark:bg-gray-950 transition-colors">
      <DashboardSidebar user={user} profile={profile} />
      <main className="flex-1 overflow-auto">
        {children}
      </main>
      <CommandPalette />
      <QuickScratchpad />
    </div>
  )
}
