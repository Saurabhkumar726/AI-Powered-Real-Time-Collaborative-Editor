// src/app/(dashboard)/workspace/[workspaceId]/page.tsx
import { redirect, notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import DocumentList from '@/components/workspace/DocumentList'
import CreateDocumentButton from '@/components/workspace/CreateDocumentButton'
import InviteMemberModal from '@/components/workspace/InviteMemberModal'
import WebhookTriggerButton from '@/components/workspace/WebhookTriggerButton'
import WorkspaceHeaderControls from '@/components/workspace/WorkspaceHeaderControls'

interface Props {
  params: Promise<{ workspaceId: string }>
}

export default async function WorkspacePage({ params }: Props) {
  const { workspaceId } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  // Verify membership
  const { data: membership } = await supabase
    .from('workspace_members')
    .select('role, workspaces(*)')
    .eq('workspace_id', workspaceId)
    .eq('user_id', user.id)
    .single()

  if (!membership) notFound()

  const workspace = membership.workspaces as any

  const { data: documents } = await supabase
    .from('documents')
    .select('*')
    .eq('workspace_id', workspaceId)
    .order('updated_at', { ascending: false })

  const { data: members } = await supabase
    .from('workspace_members')
    .select('*, profiles(*)')
    .eq('workspace_id', workspaceId)

  return (
    <div className="p-8 max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">{workspace.name}</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">
            {members?.length ?? 0} member{members?.length !== 1 ? 's' : ''} · {documents?.length ?? 0} document{documents?.length !== 1 ? 's' : ''}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <WorkspaceHeaderControls
            workspaceId={workspaceId}
            isOwner={membership.role === 'owner'}
          />
          {membership.role === 'owner' && (
            <>
              <WebhookTriggerButton workspaceId={workspaceId} />
              <InviteMemberModal workspaceId={workspaceId} />
            </>
          )}
          <CreateDocumentButton workspaceId={workspaceId} userId={user.id} />
        </div>
      </div>

      <DocumentList
        documents={documents ?? []}
        workspaceId={workspaceId}
        currentUserId={user.id}
        userRole={membership.role as 'owner' | 'editor' | 'viewer'}
      />
    </div>
  )
}
