// src/hooks/usePresence.ts
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { OnlineUser } from '@/types'
import { getUserColor } from '@/lib/utils'

export function usePresence(
  documentId: string,
  currentUser: { id: string; name: string; avatarUrl?: string }
) {
  const [onlineUsers, setOnlineUsers] = useState<OnlineUser[]>([])
  const supabase = createClient()
  const userColor = getUserColor(currentUser.id)

  useEffect(() => {
    const channel = supabase.channel(`presence-${documentId}`, {
      config: { presence: { key: currentUser.id } },
    })

    channel
      .on('presence', { event: 'sync' }, () => {
        const state = channel.presenceState()
        const users: OnlineUser[] = []
        Object.values(state).forEach((presences: any) => {
          presences.forEach((pData: any) => {
            if (pData.userId) {
              users.push({
                userId: pData.userId,
                name: pData.name || 'Collaborator',
                color: pData.color || '#7c3aed',
                avatarUrl: pData.avatarUrl,
              })
            }
          })
        })
        setOnlineUsers(users)
      })
      .subscribe(async (status) => {
        if (status === 'SUBSCRIBED') {
          await channel.track({
            userId: currentUser.id,
            name: currentUser.name,
            color: userColor,
            avatarUrl: currentUser.avatarUrl,
          })
        }
      })

    return () => {
      supabase.removeChannel(channel)
    }
  }, [documentId, currentUser.id, currentUser.name, currentUser.avatarUrl, userColor])

  return { onlineUsers, userColor }
}
