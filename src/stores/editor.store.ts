// src/stores/editor.store.ts
import { create } from 'zustand'

interface EditorStore {
  // AI Copilot
  isAiPanelOpen: boolean
  setAiPanelOpen: (open: boolean) => void

  // Version history
  isVersionHistoryOpen: boolean
  setVersionHistoryOpen: (open: boolean) => void

  // Document saving state
  isSaving: boolean
  setIsSaving: (saving: boolean) => void
  lastSaved: Date | null
  setLastSaved: (date: Date) => void

  // Active document
  documentTitle: string
  setDocumentTitle: (title: string) => void
}

export const useEditorStore = create<EditorStore>((set) => ({
  isAiPanelOpen: false,
  setAiPanelOpen: (open) => set({ isAiPanelOpen: open }),

  isVersionHistoryOpen: false,
  setVersionHistoryOpen: (open) => set({ isVersionHistoryOpen: open }),

  isSaving: false,
  setIsSaving: (saving) => set({ isSaving: saving }),
  lastSaved: null,
  setLastSaved: (date) => set({ lastSaved: date }),

  documentTitle: 'Untitled Document',
  setDocumentTitle: (title) => set({ documentTitle: title }),
}))
