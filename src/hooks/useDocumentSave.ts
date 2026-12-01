// src/hooks/useDocumentSave.ts
import { useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'
import { debounce } from '@/lib/utils'
import { useEditorStore } from '@/stores/editor.store'

export function useDocumentSave(documentId: string) {
  const supabase = createClient()
  const { setIsSaving, setLastSaved } = useEditorStore()

  const saveContent = useCallback(
    debounce(async (content: string) => {
      setIsSaving(true)
      try {
        await supabase
          .from('documents')
          .update({
            content,
            updated_at: new Date().toISOString(),
          })
          .eq('id', documentId)

        // Trigger indexing
        fetch(`/api/documents/${documentId}/index-chunks`, { method: 'POST' }).catch(
          console.error
        )

        setLastSaved(new Date())
      } catch (err) {
        console.error('Failed to auto-save document:', err)
      } finally {
        setIsSaving(false)
      }
    }, 2000),
    [documentId, setIsSaving, setLastSaved]
  )

  return { saveContent }
}
