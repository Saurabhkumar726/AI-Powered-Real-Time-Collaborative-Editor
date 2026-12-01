// src/app/(dashboard)/page.tsx
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import WorkspaceList from '@/components/workspace/WorkspaceList'
import CreateWorkspaceButton from '@/components/workspace/CreateWorkspaceButton'
import QuickDemoButton from '@/components/workspace/QuickDemoButton'

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: memberships } = await supabase
    .from('workspace_members')
    .select('*, workspaces(*)')
    .eq('user_id', user.id)
    .order('joined_at', { ascending: false })

  const workspaces = memberships?.map((m) => m.workspaces).filter(Boolean) ?? []

  return (
    <div className="p-8 max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Your Workspaces</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">Collaborate with your team in real-time</p>
        </div>
        <div className="flex items-center gap-2.5">
          <QuickDemoButton />
          <CreateWorkspaceButton userId={user.id} />
        </div>
      </div>

      <WorkspaceList workspaces={workspaces as any[]} currentUserId={user.id} />
    </div>
  )
}
