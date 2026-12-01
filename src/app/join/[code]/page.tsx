// src/app/join/[code]/page.tsx
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { CheckCircle2, AlertTriangle, ArrowRight, Sparkles } from 'lucide-react'

interface Props {
  params: Promise<{ code: string }>
}

export default async function JoinWorkspacePage({ params }: Props) {
  const { code } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect(`/login?next=/join/${code}`)
  }

  // 1. Fetch invite by code
  const { data: invite, error: inviteError } = await supabase
    .from('workspace_invites')
    .select('*, workspaces(*)')
    .eq('invite_code', code)
    .single()

  if (inviteError || !invite) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-8 text-center border border-gray-100">
          <div className="w-14 h-14 bg-red-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <AlertTriangle className="w-7 h-7 text-red-500" />
          </div>
          <h1 className="text-xl font-bold text-gray-900 mb-2">Invalid Invite Link</h1>
          <p className="text-sm text-gray-500 mb-6">
            This workspace invitation link is invalid or has been revoked.
          </p>
          <Link
            href="/"
            className="inline-flex items-center gap-2 bg-violet-600 text-white px-5 py-2.5 rounded-xl font-medium text-sm hover:bg-violet-700 transition"
          >
            Go to Dashboard
          </Link>
        </div>
      </div>
    )
  }

  // 2. Check expiration
  if (invite.expires_at && new Date(invite.expires_at) < new Date()) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-8 text-center border border-gray-100">
          <div className="w-14 h-14 bg-amber-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <AlertTriangle className="w-7 h-7 text-amber-500" />
          </div>
          <h1 className="text-xl font-bold text-gray-900 mb-2">Invite Expired</h1>
          <p className="text-sm text-gray-500 mb-6">
            This invitation link has expired. Please ask the workspace owner to send you a new link.
          </p>
          <Link
            href="/"
            className="inline-flex items-center gap-2 bg-violet-600 text-white px-5 py-2.5 rounded-xl font-medium text-sm hover:bg-violet-700 transition"
          >
            Go to Dashboard
          </Link>
        </div>
      </div>
    )
  }

  const workspace = invite.workspaces

  // 3. Add user as member if not already
  const { error: joinError } = await supabase
    .from('workspace_members')
    .upsert(
      {
        workspace_id: invite.workspace_id,
        user_id: user.id,
        role: invite.role || 'editor',
      },
      { onConflict: 'workspace_id,user_id' }
    )

  if (joinError) {
    console.error('Error joining workspace:', joinError)
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-8 text-center border border-gray-100 animate-in fade-in zoom-in-95 duration-200">
        <div className="w-14 h-14 bg-violet-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
          <CheckCircle2 className="w-7 h-7 text-violet-600" />
        </div>
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 mb-3">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Joined as {invite.role}</span>
        </div>
        <h1 className="text-2xl font-bold text-gray-900 mb-2">
          Welcome to {workspace?.name || 'the Workspace'}!
        </h1>
        <p className="text-sm text-gray-500 mb-8">
          You now have full access to collaborate in real-time with the team.
        </p>

        <Link
          href={`/workspace/${invite.workspace_id}`}
          className="w-full inline-flex items-center justify-center gap-2 bg-violet-600 hover:bg-violet-700 text-white py-3 px-6 rounded-xl font-semibold text-sm transition shadow-md shadow-violet-200"
        >
          <span>Open Workspace</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  )
}
