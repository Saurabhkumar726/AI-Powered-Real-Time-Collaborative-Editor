// src/components/workspace/DashboardSidebar.tsx
'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter, usePathname } from 'next/navigation'
import { FileText, Home, LogOut, Folders } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import type { User as SupabaseUser } from '@supabase/supabase-js'
import type { Profile } from '@/types'

interface Props {
  user: SupabaseUser
  profile: Profile | null
}

function getInitial(name: string): string {
  if (!name) return 'W'
  const chars = Array.from(name.trim())
  return chars.length > 0 ? chars[0] : 'W'
}

export default function DashboardSidebar({ user, profile }: Props) {
  const router = useRouter()
  const pathname = usePathname()
  const supabase = createClient()

  const handleLogout = async () => {
    await supabase.auth.signOut()
    window.location.assign('/')
  }

  const displayName = profile?.display_name ?? user.email ?? 'User'
  const initials = displayName.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)

  return (
    <aside className="w-64 h-full bg-white dark:bg-gray-900 border-r border-gray-100 dark:border-gray-800 flex flex-col transition-colors">
      {/* Logo */}
      <div className="p-5 border-b border-gray-100 dark:border-gray-800">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="w-8 h-8 bg-violet-600 rounded-lg flex items-center justify-center">
            <FileText className="w-4 h-4 text-white" />
          </div>
          <span className="font-bold text-gray-900 dark:text-gray-100 text-lg">DevCollab</span>
        </Link>
      </div>

      {/* Nav */}
      <nav className="flex-1 p-3 overflow-y-auto">
        <div className="space-y-1">
          <Link
            href="/dashboard"
            className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition ${
              pathname === '/dashboard'
                ? 'bg-violet-50 dark:bg-violet-950/60 text-violet-700 dark:text-violet-300'
                : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-gray-100'
            }`}
          >
            <Home className="w-4 h-4" />
            Home
          </Link>
        </div>

        <div className="mt-6">
          <div className="flex items-center gap-2 px-3 py-1.5 mb-2">
            <Folders className="w-3.5 h-3.5 text-gray-400" />
            <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
              Workspaces
            </span>
          </div>
          <WorkspaceNavItems userId={user.id} currentPath={pathname} />
        </div>
      </nav>

      {/* User area */}
      <div className="p-3 border-t border-gray-100 dark:border-gray-800">
        <div className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 cursor-default">
          <div
            className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-semibold flex-shrink-0"
            style={{ backgroundColor: '#7c3aed' }}
          >
            {profile?.avatar_url ? (
              <img
                src={profile.avatar_url}
                alt={displayName}
                className="w-8 h-8 rounded-full object-cover"
              />
            ) : (
              initials
            )}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">{displayName}</p>
            <p className="text-xs text-gray-400 truncate">{user.email}</p>
          </div>
          <button
            onClick={handleLogout}
            className="p-1 rounded hover:bg-gray-200 dark:hover:bg-gray-700 transition text-gray-400"
            title="Sign out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  )
}

function WorkspaceNavItems({ userId, currentPath }: { userId: string; currentPath: string }) {
  const [workspaces, setWorkspaces] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  useEffect(() => {
    let isMounted = true

    const fetchWorkspaces = async (showLoading = false) => {
      if (showLoading) setLoading(true)
      const { data } = await supabase
        .from('workspace_members')
        .select('workspace_id, workspaces(id, name, slug)')
        .eq('user_id', userId)

      if (isMounted) {
        setWorkspaces(data?.map((m) => m.workspaces).filter(Boolean) ?? [])
        setLoading(false)
      }
    }

    fetchWorkspaces(true)

    const handleWorkspacesUpdated = () => {
      fetchWorkspaces(false)
    }

    window.addEventListener('devcollab-workspaces-updated', handleWorkspacesUpdated)

    return () => {
      isMounted = false
      window.removeEventListener('devcollab-workspaces-updated', handleWorkspacesUpdated)
    }
  }, [userId])

  if (loading) {
    return (
      <div className="px-3 py-2 text-xs text-gray-400">Loading workspaces...</div>
    )
  }

  return (
    <div className="space-y-0.5">
      {workspaces.map((ws: any) => (
        <Link
          key={ws.id}
          href={`/workspace/${ws.id}`}
          className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition ${
            currentPath.startsWith(`/workspace/${ws.id}`)
              ? 'bg-violet-50 dark:bg-violet-950/60 text-violet-700 dark:text-violet-300 font-medium'
              : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-gray-100'
          }`}
        >
          <div className="w-5 h-5 bg-gray-200 dark:bg-gray-800 rounded flex items-center justify-center text-xs font-semibold text-gray-600 dark:text-gray-300 flex-shrink-0">
            {getInitial(ws.name)}
          </div>
          <span className="truncate">{ws.name}</span>
        </Link>
      ))}
      {workspaces.length === 0 && (
        <p className="px-3 py-2 text-xs text-gray-400">No workspaces yet</p>
      )}
    </div>
  )
}
