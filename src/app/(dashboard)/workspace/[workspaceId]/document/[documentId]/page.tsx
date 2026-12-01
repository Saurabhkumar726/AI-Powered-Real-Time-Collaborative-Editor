// src/app/(dashboard)/workspace/[workspaceId]/document/[documentId]/page.tsx
import { redirect, notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import CollaborativeEditor from '@/components/editor/CollaborativeEditor'

interface Props {
  params: Promise<{ workspaceId: string; documentId: string }>
}

export default async function DocumentPage({ params }: Props) {
  const { workspaceId, documentId } = await params
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  // Verify membership
  const { data: membership } = await supabase
    .from('workspace_members')
    .select('role')
    .eq('workspace_id', workspaceId)
    .eq('user_id', user.id)
    .single()

  if (!membership) notFound()

  // Load document
  const { data: document } = await supabase
    .from('documents')
    .select('*')
    .eq('id', documentId)
    .eq('workspace_id', workspaceId)
    .single()

  if (!document) notFound()

  // Load user profile
  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  return (
    <CollaborativeEditor
      documentId={documentId}
      workspaceId={workspaceId}
      initialTitle={document.title}
      initialContent={document.content ?? ''}
      currentUser={{
        id: user.id,
        name: profile?.display_name ?? user.email ?? 'Anonymous',
        avatarUrl: profile?.avatar_url ?? undefined,
      }}
      userRole={membership.role as 'owner' | 'editor' | 'viewer'}
    />
  )
}
