// src/components/editor/UserPresence.tsx
'use client'

import React, { useState } from 'react'
import type { OnlineUser } from '@/types'
import { Eye } from 'lucide-react'
import { SkeletonAvatar } from '@/components/ui/Skeleton'

interface Props {
  users: OnlineUser[]
  onFollowUser?: (user: OnlineUser) => void
}

export default function UserPresence({ users, onFollowUser }: Props) {
  const [followingId, setFollowingId] = useState<string | null>(null)

  // Deduplicate users by userId
  const uniqueUsers = Array.from(
    new Map(users.map((u) => [u.userId, u])).values()
  )

  const handleUserClick = (user: OnlineUser) => {
    if (followingId === user.userId) {
      setFollowingId(null)
    } else {
      setFollowingId(user.userId)
      onFollowUser?.(user)
    }
  }

  return (
    <div className="flex items-center justify-between px-4 py-2 border-b border-gray-100 dark:border-gray-800 bg-white/50 dark:bg-gray-900/50 backdrop-blur-xs transition-colors">
      <div className="flex items-center gap-1.5">
        <span className="text-xs font-medium text-gray-400 dark:text-gray-500 mr-1.5 flex items-center gap-1.5">
          <span
            className={`w-2 h-2 rounded-full ${
              uniqueUsers.length > 0 ? 'bg-emerald-500 animate-pulse' : 'bg-amber-400 animate-pulse'
            }`}
          />
          {uniqueUsers.length > 0
            ? `Collaborators (${uniqueUsers.length}):`
            : 'Connecting...'}
        </span>
        <div className="flex items-center -space-x-1.5 overflow-hidden">
          {uniqueUsers.length === 0 ? (
            <>
              <SkeletonAvatar size="sm" />
              <SkeletonAvatar size="sm" />
            </>
          ) : (
            uniqueUsers.slice(0, 7).map((user) => {
            const isFollowing = followingId === user.userId
            return (
              <button
                key={user.userId}
                onClick={() => handleUserClick(user)}
                title={`Click to ${isFollowing ? 'unfollow' : 'follow cursor of'} ${user.name}`}
                style={{ backgroundColor: user.color || '#7c3aed' }}
                className={`relative w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold text-white ring-2 ring-white dark:ring-gray-900 shadow-xs cursor-pointer transition-transform hover:scale-110 hover:z-10 ${
                  isFollowing ? 'ring-violet-500 scale-110 z-10 animate-pulse' : ''
                }`}
              >
                {user.avatarUrl ? (
                  <img
                    src={user.avatarUrl}
                    alt={user.name}
                    className="w-full h-full rounded-full object-cover"
                  />
                ) : (
                  Array.from(user.name.trim())[0]?.toUpperCase() || 'U'
                )}
                {isFollowing && (
                  <span className="absolute -bottom-1 -right-1 bg-violet-600 rounded-full p-0.5 shadow-xs">
                    <Eye className="w-2.5 h-2.5 text-white" />
                  </span>
                )}
              </button>
            )
          })
          )}
          {uniqueUsers.length > 7 && (
            <div className="w-7 h-7 rounded-full bg-gray-200 text-gray-600 flex items-center justify-center text-[10px] font-semibold ring-2 ring-white">
              +{uniqueUsers.length - 7}
            </div>
          )}
        </div>
      </div>

      {followingId && (
        <div className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-violet-50 text-violet-700 border border-violet-200 animate-in fade-in">
          <Eye className="w-3 h-3 text-violet-600 animate-pulse" />
          <span>Following {uniqueUsers.find((u) => u.userId === followingId)?.name || 'user'}</span>
          <button
            onClick={() => setFollowingId(null)}
            className="ml-1 text-gray-400 hover:text-gray-700 text-xs font-bold"
          >
            ×
          </button>
        </div>
      )}
    </div>
  )
}
