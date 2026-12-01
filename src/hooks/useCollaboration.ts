// src/hooks/useCollaboration.ts
import { useEffect, useState } from 'react'
import * as Y from 'yjs'
import { SupabaseProvider } from '@supabase-labs/y-supabase'
import { createClient } from '@/lib/supabase/client'

export function useCollaboration(documentId: string) {
  const [ydoc] = useState(() => new Y.Doc())
  const [provider, setProvider] = useState<SupabaseProvider | null>(null)
  const [connected, setConnected] = useState(false)
  const supabase = createClient()

  useEffect(() => {
    let p: SupabaseProvider | null = null
    try {
      p = new SupabaseProvider(`document-${documentId}`, ydoc, supabase)
      p.on('connect', () => setConnected(true))
      p.on('disconnect', () => setConnected(false))
      setProvider(p)
    } catch (e) {
      console.warn('Y-Supabase setup:', e)
    }

    return () => {
      if (p) p.destroy()
    }
  }, [documentId, ydoc])

  return { ydoc, provider, connected }
}
