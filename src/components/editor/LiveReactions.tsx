// src/components/editor/LiveReactions.tsx
'use client'

import React, { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Smile } from 'lucide-react'

interface Props {
  documentId: string
  userName: string
}

interface Particle {
  id: number
  emoji: string
  x: number
}

const EMOJIS = ['🎉', '🚀', '❤️', '🔥', '👏']

export default function LiveReactions({ documentId, userName }: Props) {
  const [particles, setParticles] = useState<Particle[]>([])
  const [isOpen, setIsOpen] = useState(false)
  const supabase = createClient()

  useEffect(() => {
    const channel = supabase.channel(`reactions-${documentId}`)

    channel
      .on('broadcast', { event: 'reaction' }, ({ payload }) => {
        spawnParticle(payload.emoji)
      })
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [documentId])

  const spawnParticle = (emoji: string) => {
    const id = Date.now() + Math.random()
    const x = Math.floor(Math.random() * 80) + 10 // 10% to 90%
    setParticles((prev) => [...prev, { id, emoji, x }])

    setTimeout(() => {
      setParticles((prev) => prev.filter((p) => p.id !== id))
    }, 2000)
  }

  const handleSendReaction = (emoji: string) => {
    spawnParticle(emoji)
    const channel = supabase.channel(`reactions-${documentId}`)
    channel.send({
      type: 'broadcast',
      event: 'reaction',
      payload: { emoji, user: userName },
    })
  }

  return (
    <>
      {/* Floating Animated Emojis in Viewport */}
      <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden">
        {particles.map((p) => (
          <div
            key={p.id}
            style={{ left: `${p.x}%` }}
            className="absolute bottom-16 text-3xl animate-in fade-in slide-in-from-bottom-20 duration-1000 ease-out transition-transform"
          >
            {p.emoji}
          </div>
        ))}
      </div>

      {/* Trigger Bar */}
      <div className="no-print fixed bottom-6 left-6 z-40 flex items-center gap-1 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-full px-2 py-1 shadow-lg backdrop-blur-md">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="p-1 text-gray-500 hover:text-gray-800 dark:hover:text-gray-200 transition"
          title="Send real-time reaction"
        >
          <Smile className="w-4 h-4 text-violet-600" />
        </button>

        {isOpen && (
          <div className="flex items-center gap-1 pl-1 border-l border-gray-200 dark:border-gray-800 animate-in fade-in duration-100">
            {EMOJIS.map((emoji) => (
              <button
                key={emoji}
                onClick={() => handleSendReaction(emoji)}
                className="hover:scale-125 p-1 text-base transition-transform cursor-pointer"
                title={`Cheer ${emoji}`}
              >
                {emoji}
              </button>
            ))}
          </div>
        )}
      </div>
    </>
  )
}
