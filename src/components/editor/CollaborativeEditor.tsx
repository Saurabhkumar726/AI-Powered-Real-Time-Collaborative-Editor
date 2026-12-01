// src/components/editor/CollaborativeEditor.tsx
'use client'

import React, { useEffect, useState, useCallback, useRef, useMemo } from 'react'
import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Collaboration from '@tiptap/extension-collaboration'
import Placeholder from '@tiptap/extension-placeholder'
import Underline from '@tiptap/extension-underline'
import ImageExtension from '@tiptap/extension-image'
import TaskList from '@tiptap/extension-task-list'
import TaskItem from '@tiptap/extension-task-item'
import * as Y from 'yjs'
import { SupabaseProvider } from '@supabase-labs/y-supabase'
import { createClient } from '@/lib/supabase/client'
import { debounce, getUserColor } from '@/lib/utils'
import { useEditorStore } from '@/stores/editor.store'
import { useThemeStore } from '@/stores/theme.store'
import { exportAsMarkdown, exportAsPdf, exportAsPlainText } from '@/lib/export'
import { useVoiceDictation } from '@/hooks/useVoiceDictation'
import EditorToolbar from './EditorToolbar'
import UserPresence from './UserPresence'
import VersionHistory from './VersionHistory'
import InlineAiMenu from './InlineAiMenu'
import TemplatesModal from './TemplatesModal'
import ShareModal from './ShareModal'
import CommentsSidebar from './CommentsSidebar'
import DiagramModal from './DiagramModal'
import TranslationModal from './TranslationModal'
import ToneModal from './ToneModal'
import CodeToDocModal from './CodeToDocModal'
import SignaturesModal from './SignaturesModal'
import DocumentOutline from './DocumentOutline'
import SplitDocumentViewer from './SplitDocumentViewer'
import MathModal from './MathModal'
import ApiTesterModal from './ApiTesterModal'
import WikiLinksModal from './WikiLinksModal'
import BacklinksFooter from './BacklinksFooter'
import TagManager from './TagManager'
import LiveReactions from './LiveReactions'
import ChangelogModal from './ChangelogModal'
import ActionItemsModal from './ActionItemsModal'
import RegexPlaygroundModal from './RegexPlaygroundModal'
import GrammarInspectorModal from './GrammarInspectorModal'
import DataTableModal from './DataTableModal'
import CodeRunnerModal from './CodeRunnerModal'
import CalloutModal from './CalloutModal'
import AiCopilot from '@/components/ai/AiCopilot'
import { uploadDocumentImage } from '@/lib/supabase/storage'
import type { OnlineUser, WorkspaceRole } from '@/types'
import {
  ArrowLeft,
  Sparkles,
  Loader2,
  Download,
  Moon,
  Sun,
  FileDown,
  Printer,
  ChevronDown,
  Share2,
  Star,
  Lock,
  Unlock,
  Copy,
} from 'lucide-react'
import Link from 'next/link'

interface Props {
  documentId: string
  workspaceId: string
  initialTitle: string
  initialContent: string
  currentUser: {
    id: string
    name: string
    avatarUrl?: string
  }
  userRole: WorkspaceRole
}

export default function CollaborativeEditor({
  documentId,
  workspaceId,
  initialTitle,
  initialContent,
  currentUser,
  userRole,
}: Props) {
  const [ydoc] = useState(() => new Y.Doc())
  const [provider, setProvider] = useState<SupabaseProvider | null>(null)
  const [onlineUsers, setOnlineUsers] = useState<OnlineUser[]>([])
  const [title, setTitle] = useState(initialTitle)
  const [isTitleSaving, setIsTitleSaving] = useState(false)
  const [isIndexed, setIsIndexed] = useState(false)
  const [isInlineAiOpen, setIsInlineAiOpen] = useState(false)
  const [isUploadingImage, setIsUploadingImage] = useState(false)
  const [isExportMenuOpen, setIsExportMenuOpen] = useState(false)
  const [editorText, setEditorText] = useState('')

  // Modals & Advanced Collaboration State
  const [isTemplatesOpen, setIsTemplatesOpen] = useState(false)
  const [isShareOpen, setIsShareOpen] = useState(false)
  const [isCommentsOpen, setIsCommentsOpen] = useState(false)
  const [isDiagramOpen, setIsDiagramOpen] = useState(false)
  const [isTranslateOpen, setIsTranslateOpen] = useState(false)
  const [isToneOpen, setIsToneOpen] = useState(false)
  const [isCodeToDocOpen, setIsCodeToDocOpen] = useState(false)
  const [isSignaturesOpen, setIsSignaturesOpen] = useState(false)
  const [isOutlineOpen, setIsOutlineOpen] = useState(false)
  const [isSplitOpen, setIsSplitOpen] = useState(false)
  const [isSummarizing, setIsSummarizing] = useState(false)
  const [isMathOpen, setIsMathOpen] = useState(false)
  const [isApiTesterOpen, setIsApiTesterOpen] = useState(false)
  const [isWikiLinksOpen, setIsWikiLinksOpen] = useState(false)
  const [isChangelogOpen, setIsChangelogOpen] = useState(false)
  const [isActionItemsOpen, setIsActionItemsOpen] = useState(false)
  const [isRegexOpen, setIsRegexOpen] = useState(false)
  const [isGrammarOpen, setIsGrammarOpen] = useState(false)
  const [isDataTableOpen, setIsDataTableOpen] = useState(false)
  const [isCodeRunnerOpen, setIsCodeRunnerOpen] = useState(false)
  const [isCalloutOpen, setIsCalloutOpen] = useState(false)
  const [isStarred, setIsStarred] = useState(false)
  const [isLocked, setIsLocked] = useState(false)
  const [commentCount, setCommentCount] = useState(0)
  const [selectedText, setSelectedText] = useState('')

  const {
    isVersionHistoryOpen,
    setVersionHistoryOpen,
    isSaving,
    setIsSaving,
    lastSaved,
    setLastSaved,
  } = useEditorStore()

  const { isDark, toggleTheme, setTheme } = useThemeStore()
  const supabase = createClient()
  const userColor = getUserColor(currentUser.id)

  // Initialize theme from storage
  useEffect(() => {
    const saved = localStorage.getItem('devcollab-theme')
    if (saved === 'dark') setTheme(true)
  }, [setTheme])

  // 1. Supabase Realtime Provider for Yjs CRDT + Presence
  useEffect(() => {
    let p: SupabaseProvider | null = null
    try {
      p = new SupabaseProvider(`document-${documentId}`, ydoc, supabase)
      setProvider(p)
    } catch (err) {
      console.warn('Y-Supabase provider init notice:', err)
    }

    const presenceChannel = supabase.channel(`presence-${documentId}`, {
      config: { presence: { key: currentUser.id } },
    })

    presenceChannel
      .on('presence', { event: 'sync' }, () => {
        const state = presenceChannel.presenceState()
        const users: OnlineUser[] = []
        Object.values(state).forEach((presences: any) => {
          presences.forEach((pData: any) => {
            if (pData.userId) {
              users.push({
                userId: pData.userId,
                name: pData.name || 'Anonymous',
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
          await presenceChannel.track({
            userId: currentUser.id,
            name: currentUser.name,
            color: userColor,
            avatarUrl: currentUser.avatarUrl,
            onlineAt: new Date().toISOString(),
          })
        }
      })

    return () => {
      if (p) p.destroy()
      supabase.removeChannel(presenceChannel)
    }
  }, [documentId, ydoc, currentUser.id, currentUser.name, currentUser.avatarUrl, userColor])

  // 2. Load comment count, starred state, and document lock
  useEffect(() => {
    const fetchDocMeta = async () => {
      const { count } = await supabase
        .from('document_comments')
        .select('*', { count: 'exact', head: true })
        .eq('document_id', documentId)
        .eq('resolved', false)
      setCommentCount(count || 0)

      const { data } = await supabase
        .from('documents')
        .select('is_starred, is_locked')
        .eq('id', documentId)
        .single()
      if (data?.is_starred !== undefined) {
        setIsStarred(Boolean(data.is_starred))
      }
      if (data?.is_locked !== undefined) {
        setIsLocked(Boolean(data.is_locked))
      }
    }
    fetchDocMeta()
  }, [documentId, isCommentsOpen])

  const toggleStar = async () => {
    const next = !isStarred
    setIsStarred(next)
    await supabase.from('documents').update({ is_starred: next }).eq('id', documentId)
  }

  const toggleLock = async () => {
    if (userRole === 'viewer') return
    const next = !isLocked
    setIsLocked(next)
    await supabase.from('documents').update({
      is_locked: next,
      locked_by: next ? currentUser.id : null,
      locked_at: next ? new Date().toISOString() : null,
    }).eq('id', documentId)

    // Audit log entry
    await supabase.from('workspace_audit_logs').insert({
      workspace_id: workspaceId,
      user_id: currentUser.id,
      action: next ? 'document.locked' : 'document.unlocked',
      details: { document_id: documentId, title },
    })
  }

  const handleDuplicateDocument = async () => {
    try {
      const { data, error } = await supabase
        .from('documents')
        .insert({
          workspace_id: workspaceId,
          title: `${title} (Copy)`,
          content: editor?.getHTML() || initialContent,
          created_by: currentUser.id,
        })
        .select()
        .single()
      if (data) {
        window.location.href = `/workspace/${workspaceId}/document/${data.id}`
      }
    } catch (err) {
      console.error('Failed to duplicate document:', err)
    }
  }

  // 3. Debounced auto-save to Postgres DB & background chunk re-indexing
  const triggerIndexing = useCallback(
    debounce(async () => {
      try {
        await fetch('/api/ai/index', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ documentId }),
        })
        setIsIndexed(true)
      } catch (err) {
        console.error('Failed to trigger background vector indexing:', err)
      }
    }, 4000),
    [documentId]
  )

  const saveDocumentContent = useCallback(
    debounce(async (text: string) => {
      setIsSaving(true)
      try {
        await supabase
          .from('documents')
          .update({
            content: text,
            updated_at: new Date().toISOString(),
          })
          .eq('id', documentId)

        setLastSaved(new Date())
        setIsSaving(false)
        triggerIndexing()
      } catch (err) {
        console.error('Auto-save error:', err)
        setIsSaving(false)
      }
    }, 2000),
    [documentId, triggerIndexing, setIsSaving, setLastSaved]
  )

  // 4. TipTap Editor setup with Image, Checklists, and Collaboration support
  const editor = useEditor({
    immediatelyRender: false,
    editable: userRole !== 'viewer',
    extensions: [
      StarterKit.configure({
        undoRedo: false,
      }),
      Collaboration.configure({
        document: ydoc,
      }),
      Underline,
      TaskList,
      TaskItem.configure({
        nested: true,
      }),
      ImageExtension.configure({
        inline: false,
        allowBase64: true,
      }),
      Placeholder.configure({
        placeholder: 'Write something insightful, click "Ask AI", or type notes...',
      }),
    ],
    onUpdate: ({ editor }) => {
      const text = editor.getText()
      setEditorText(text)
      saveDocumentContent(text)
    },
  })

  // Track selection for inline commenting, translation, and tone
  useEffect(() => {
    if (!editor) return
    const updateSelection = () => {
      const { from, to } = editor.state.selection
      if (from !== to) {
        const text = editor.state.doc.textBetween(from, to, ' ')
        setSelectedText(text)
      } else {
        setSelectedText('')
      }
    }
    editor.on('selectionUpdate', updateSelection)
    return () => {
      editor.off('selectionUpdate', updateSelection)
    }
  }, [editor])

  // 5. AI Voice Dictation
  const { isListening, isSupported: hasVoiceSupport, toggleListening } = useVoiceDictation({
    onTranscript: (text, isFinal) => {
      if (editor && isFinal) {
        editor.commands.insertContent(text + ' ')
      }
    },
  })

  // 6. Automated TL;DR Summarizer
  const handleGenerateSummary = async () => {
    if (!editor) return
    const text = editor.getText()
    if (!text || !text.trim()) return

    setIsSummarizing(true)
    try {
      const res = await fetch('/api/ai/summarize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text }),
      })
      if (!res.ok) throw new Error('Summarize failed')
      const data = await res.json()
      if (data.summary) {
        editor.chain().focus().insertContentAt(0, `\n${data.summary}\n\n`).run()
      }
    } catch (err) {
      console.error('Failed to generate summary:', err)
    } finally {
      setIsSummarizing(false)
    }
  }

  // Set initial content if Ydoc is empty and initialContent is provided
  const initialContentLoaded = useRef(false)
  useEffect(() => {
    if (editor && initialContent && !initialContentLoaded.current) {
      if (editor.isEmpty) {
        editor.commands.setContent(initialContent)
        setEditorText(initialContent)
      }
      initialContentLoaded.current = true
    }
  }, [editor, initialContent])

  // 7. Image Upload & Attachment handler (Supabase Storage)
  const handleImageUpload = async (file: File) => {
    if (!editor || !file) return
    setIsUploadingImage(true)
    try {
      const imageUrl = await uploadDocumentImage(documentId, file)
      editor.chain().focus().setImage({ src: imageUrl, alt: file.name }).run()
    } catch (err) {
      console.error('Failed to insert image:', err)
    } finally {
      setIsUploadingImage(false)
    }
  }

  const handleDrop = async (e: React.DragEvent) => {
    const files = Array.from(e.dataTransfer.files)
    const imageFile = files.find((f) => f.type.startsWith('image/'))
    if (imageFile) {
      e.preventDefault()
      await handleImageUpload(imageFile)
    }
  }

  const handlePaste = async (e: React.ClipboardEvent) => {
    const items = Array.from(e.clipboardData.items)
    const imageItem = items.find((i) => i.type.startsWith('image/'))
    if (imageItem) {
      const file = imageItem.getAsFile()
      if (file) {
        e.preventDefault()
        await handleImageUpload(file)
      }
    }
  }

  // 8. Save manual version snapshot
  const handleManualSaveSnapshot = async () => {
    if (!editor) return
    setIsSaving(true)
    const content = editor.getText()

    const { count } = await supabase
      .from('document_versions')
      .select('*', { count: 'exact', head: true })
      .eq('document_id', documentId)

    const nextVersion = (count || 0) + 1

    await supabase.from('document_versions').insert({
      document_id: documentId,
      content,
      version_number: nextVersion,
      saved_by: currentUser.id,
    })

    await supabase
      .from('documents')
      .update({
        content,
        updated_at: new Date().toISOString(),
      })
      .eq('id', documentId)

    setLastSaved(new Date())
    setIsSaving(false)
    triggerIndexing()
  }

  // 9. Title change handler
  const saveTitle = useCallback(
    debounce(async (newTitle: string) => {
      setIsTitleSaving(true)
      await supabase
        .from('documents')
        .update({ title: newTitle, updated_at: new Date().toISOString() })
        .eq('id', documentId)
      setIsTitleSaving(false)
    }, 1000),
    [documentId]
  )

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value
    setTitle(val)
    saveTitle(val)
  }

  // 10. Restore version
  const handleRestoreVersion = (content: string) => {
    if (!editor) return
    editor.commands.setContent(content)
    saveDocumentContent(content)
  }

  // 11. AI insertion
  const handleInsertAiText = (text: string) => {
    if (!editor) return
    editor.chain().focus().insertContent(`\n${text}\n`).run()
  }

  // 12. Follow User
  const handleFollowUser = (user: OnlineUser) => {
    const editorEl = document.querySelector('.ProseMirror')
    if (editorEl) {
      editorEl.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }
  }

  // Word & Character count calculation
  const { wordCount, charCount, readingTime } = useMemo(() => {
    const text = (editorText || editor?.getText() || '').trim()
    if (!text) return { wordCount: 0, charCount: 0, readingTime: 0 }
    const words = text.split(/\s+/).filter(Boolean)
    const wordCount = words.length
    const charCount = text.length
    const readingTime = Math.max(1, Math.ceil(wordCount / 200))
    return { wordCount, charCount, readingTime }
  }, [editorText, editor])

  return (
    <div
      className={`flex flex-col h-screen overflow-hidden transition-colors duration-200 ${
        isDark ? 'dark bg-gray-950 text-gray-100' : 'bg-white text-gray-900'
      }`}
    >
      {/* Top Header */}
      <header className="no-print h-14 border-b border-gray-200 dark:border-gray-800 flex items-center justify-between px-4 bg-white/80 dark:bg-gray-900/80 backdrop-blur-md z-30 transition-colors">
        <div className="flex items-center gap-3">
          <Link
            href={`/workspace/${workspaceId}`}
            className="p-1.5 rounded-lg text-gray-500 hover:text-gray-900 dark:hover:text-gray-100 hover:bg-gray-100 dark:hover:bg-gray-800 transition"
            title="Back to Workspace"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>

          <div className="flex items-center gap-1.5">
            <button
              onClick={toggleStar}
              type="button"
              className={`p-1.5 rounded-lg border transition ${
                isStarred
                  ? 'bg-amber-50 dark:bg-amber-950/40 text-amber-500 border-amber-300 dark:border-amber-700'
                  : 'text-gray-400 hover:text-amber-500 border-transparent hover:bg-gray-100 dark:hover:bg-gray-800'
              }`}
              title={isStarred ? 'Remove from favorites' : 'Star / Favorite document'}
            >
              <Star className={`w-4 h-4 ${isStarred ? 'fill-amber-400 text-amber-500' : ''}`} />
            </button>

            {/* Document Read-Only Freeze / Lock Toggle */}
            <button
              onClick={toggleLock}
              disabled={userRole === 'viewer'}
              type="button"
              className={`p-1.5 rounded-lg border transition ${
                isLocked
                  ? 'bg-rose-50 dark:bg-rose-950/40 text-rose-600 border-rose-300 dark:border-rose-700'
                  : 'text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 border-transparent hover:bg-gray-100 dark:hover:bg-gray-800'
              }`}
              title={isLocked ? 'Document is Locked (Read-Only Freeze)' : 'Lock Document (Prevent Edits)'}
            >
              {isLocked ? <Lock className="w-4 h-4" /> : <Unlock className="w-4 h-4" />}
            </button>

            {/* Document Duplicate / Clone */}
            <button
              onClick={handleDuplicateDocument}
              type="button"
              className="p-1.5 rounded-lg text-gray-400 hover:text-violet-600 border border-transparent hover:bg-gray-100 dark:hover:bg-gray-800 transition"
              title="Duplicate / Clone Document"
            >
              <Copy className="w-4 h-4" />
            </button>

            <input
              type="text"
              value={title}
              onChange={handleTitleChange}
              disabled={userRole === 'viewer'}
              placeholder="Untitled Document"
              className={`text-base font-semibold bg-transparent border border-transparent rounded-md px-2 py-0.5 focus:outline-hidden transition w-48 sm:w-64 md:w-80 truncate ${
                isDark
                  ? 'text-white hover:border-gray-700 focus:border-violet-500'
                  : 'text-gray-800 hover:border-gray-200 focus:border-violet-400'
              }`}
            />
            {isTitleSaving && (
              <span className="text-[11px] text-gray-400 animate-pulse">
                saving title...
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          {/* Uploading status indicator */}
          {isUploadingImage && (
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
              <Loader2 className="w-3 h-3 animate-spin text-amber-600" />
              <span>Uploading image...</span>
            </div>
          )}

          {/* AI Vector Indexing status indicator */}
          <div
            className={`hidden sm:flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium ${
              isIndexed
                ? 'bg-violet-50 dark:bg-violet-950/60 text-violet-700 dark:text-violet-300 border border-violet-100 dark:border-violet-800'
                : 'bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400'
            }`}
            title="pgvector chunk indexing status for AI copilot"
          >
            <Sparkles className="w-3 h-3 text-violet-600 dark:text-violet-400" />
            <span>{isIndexed ? 'AI Indexed' : 'AI Ready'}</span>
          </div>

          {/* Share Button */}
          <button
            onClick={() => setIsShareOpen(true)}
            className="flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold text-white bg-violet-600 hover:bg-violet-700 rounded-lg shadow-xs transition"
            title="Public Share Link"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Share</span>
          </button>

          {/* Export Dropdown Menu */}
          <div className="relative">
            <button
              onClick={() => setIsExportMenuOpen(!isExportMenuOpen)}
              className="flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-gray-700 dark:text-gray-200 bg-gray-50 dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700 border border-gray-200 dark:border-gray-700 rounded-lg transition"
              title="Export document"
            >
              <Download className="w-3.5 h-3.5 text-gray-500" />
              <span>Export</span>
              <ChevronDown className="w-3 h-3 text-gray-400" />
            </button>

            {isExportMenuOpen && (
              <div className="absolute right-0 mt-1.5 w-44 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl shadow-xl p-1 z-30 animate-in fade-in duration-100">
                <button
                  onClick={() => {
                    exportAsMarkdown(title, editor?.getText() || '')
                    setIsExportMenuOpen(false)
                  }}
                  className="w-full flex items-center gap-2 px-3 py-1.5 text-xs text-gray-700 dark:text-gray-200 hover:bg-violet-50 dark:hover:bg-violet-950/60 hover:text-violet-600 rounded-lg text-left transition"
                >
                  <FileDown className="w-3.5 h-3.5" />
                  Markdown (.md)
                </button>
                <button
                  onClick={() => {
                    exportAsPdf()
                    setIsExportMenuOpen(false)
                  }}
                  className="w-full flex items-center gap-2 px-3 py-1.5 text-xs text-gray-700 dark:text-gray-200 hover:bg-violet-50 dark:hover:bg-violet-950/60 hover:text-violet-600 rounded-lg text-left transition"
                >
                  <Printer className="w-3.5 h-3.5" />
                  Print / PDF
                </button>
                <button
                  onClick={() => {
                    exportAsPlainText(title, editor?.getText() || '')
                    setIsExportMenuOpen(false)
                  }}
                  className="w-full flex items-center gap-2 px-3 py-1.5 text-xs text-gray-700 dark:text-gray-200 hover:bg-violet-50 dark:hover:bg-violet-950/60 hover:text-violet-600 rounded-lg text-left transition"
                >
                  <FileDown className="w-3.5 h-3.5" />
                  Plain Text (.txt)
                </button>
              </div>
            )}
          </div>

          {/* Dark Mode Toggle */}
          <button
            onClick={toggleTheme}
            className="p-1.5 rounded-lg text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition"
            title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-gray-600" />}
          </button>

          {/* User role badge */}
          <span className="capitalize text-[11px] font-medium px-2 py-0.5 rounded-full bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-gray-700">
            {userRole}
          </span>
        </div>
      </header>

      {/* Online Users Presence Bar with Follow Cursor */}
      <div className="no-print">
        <UserPresence users={onlineUsers} onFollowUser={handleFollowUser} />
      </div>

      {/* Formatting Toolbar */}
      <div className="no-print">
        <EditorToolbar
          editor={editor}
          isSaving={isSaving}
          lastSaved={lastSaved}
          onManualSave={userRole !== 'viewer' ? handleManualSaveSnapshot : undefined}
          onTriggerInlineAi={() => setIsInlineAiOpen(true)}
          onUploadImage={userRole !== 'viewer' ? handleImageUpload : undefined}
          onOpenTemplates={() => setIsTemplatesOpen(true)}
          onOpenShare={() => setIsShareOpen(true)}
          onToggleComments={() => setIsCommentsOpen(!isCommentsOpen)}
          isCommentsOpen={isCommentsOpen}
          commentCount={commentCount}
          isListening={isListening}
          onToggleVoice={toggleListening}
          hasVoiceSupport={hasVoiceSupport}
          onOpenDiagram={() => setIsDiagramOpen(true)}
          onOpenTranslate={() => setIsTranslateOpen(true)}
          onGenerateSummary={handleGenerateSummary}
          isSummarizing={isSummarizing}
          onOpenTone={() => setIsToneOpen(true)}
          onOpenCodeToDoc={() => setIsCodeToDocOpen(true)}
          onOpenSignatures={() => setIsSignaturesOpen(true)}
          onToggleOutline={() => setIsOutlineOpen(!isOutlineOpen)}
          onToggleSplit={() => setIsSplitOpen(!isSplitOpen)}
          isSplitOpen={isSplitOpen}
          isOutlineOpen={isOutlineOpen}
          onOpenMath={() => setIsMathOpen(true)}
          onOpenApiTester={() => setIsApiTesterOpen(true)}
          onOpenWikiLinks={() => setIsWikiLinksOpen(true)}
          onOpenChangelog={() => setIsChangelogOpen(true)}
          onOpenActionItems={() => setIsActionItemsOpen(true)}
          onOpenRegex={() => setIsRegexOpen(true)}
          onOpenGrammar={() => setIsGrammarOpen(true)}
          onOpenDataTable={() => setIsDataTableOpen(true)}
          onOpenCodeRunner={() => setIsCodeRunnerOpen(true)}
          onOpenCallout={() => setIsCalloutOpen(true)}
        />
      </div>

      {/* Main Layout (Supports Side-by-Side Split View) */}
      <div className="flex-1 flex overflow-hidden">
        {/* Main Editor Body */}
        <div
          className={`flex-1 overflow-y-auto p-6 md:p-12 relative transition-colors ${
            isDark ? 'bg-gray-950' : 'bg-gray-50/60'
          }`}
          onDrop={handleDrop}
          onPaste={handlePaste}
          onClick={() => setIsExportMenuOpen(false)}
        >
          <div
            className={`max-w-3xl mx-auto rounded-2xl shadow-xs border min-h-[850px] p-8 md:p-14 relative transition-colors ${
              isDark
                ? 'bg-gray-900 border-gray-800 text-gray-100'
                : 'bg-white border-gray-100 text-gray-900'
            }`}
          >
            {/* Read-Only Lock Banner */}
            {isLocked && (
              <div className="no-print mb-6 p-3 rounded-xl border border-rose-200 dark:border-rose-900/60 bg-rose-50/70 dark:bg-rose-950/30 flex items-center justify-between">
                <div className="flex items-center gap-2 text-rose-700 dark:text-rose-400 text-xs font-semibold">
                  <Lock className="w-4 h-4" />
                  <span>Document is Locked (Read-Only Mode). Modifications are restricted.</span>
                </div>
                {userRole !== 'viewer' && (
                  <button
                    onClick={toggleLock}
                    className="text-xs font-medium text-rose-600 dark:text-rose-400 hover:underline"
                  >
                    Unlock
                  </button>
                )}
              </div>
            )}

            {/* Document Categorization Tags */}
            <div className="mb-6">
              <TagManager documentId={documentId} />
            </div>

            <EditorContent
              editor={editor}
              className={`prose max-w-none focus:outline-hidden ${isDark ? 'prose-invert' : 'prose-violet'} ${
                isLocked ? 'pointer-events-none opacity-90' : ''
              }`}
            />

            {/* Bi-directional Inbound References & Backlinks */}
            <BacklinksFooter documentId={documentId} workspaceId={workspaceId} />
          </div>

          {/* Live Word & Character Counter Footer */}
          <div className="no-print max-w-3xl mx-auto mt-4 px-2 flex items-center justify-between text-xs text-gray-400 dark:text-gray-500 select-none">
            <div className="flex items-center gap-3">
              <span>{wordCount.toLocaleString()} words</span>
              <span>·</span>
              <span>{charCount.toLocaleString()} characters</span>
            </div>
            <div>
              <span>~{readingTime} min read</span>
            </div>
          </div>
        </div>

        {/* Side-by-Side Split Document Viewer */}
        <SplitDocumentViewer
          workspaceId={workspaceId}
          currentDocumentId={documentId}
          isOpen={isSplitOpen}
          onClose={() => setIsSplitOpen(false)}
          onInsertToMain={(text) => editor?.chain().focus().insertContent(`\n\n${text}\n\n`).run()}
        />
      </div>

      {/* Notion-style Inline AI Assistant Modal */}
      <InlineAiMenu
        editor={editor}
        isOpen={isInlineAiOpen}
        onClose={() => setIsInlineAiOpen(false)}
      />

      {/* Templates Library Modal */}
      <TemplatesModal
        editor={editor}
        isOpen={isTemplatesOpen}
        onClose={() => setIsTemplatesOpen(false)}
      />

      {/* AI Diagram Generator Modal */}
      <DiagramModal
        editor={editor}
        isOpen={isDiagramOpen}
        onClose={() => setIsDiagramOpen(false)}
      />

      {/* AI Multi-Language Translation Modal */}
      <TranslationModal
        editor={editor}
        isOpen={isTranslateOpen}
        onClose={() => setIsTranslateOpen(false)}
        currentContent={editorText || editor?.getText() || ''}
      />

      {/* AI Persona & Tone Redrafter Modal */}
      <ToneModal
        editor={editor}
        isOpen={isToneOpen}
        onClose={() => setIsToneOpen(false)}
      />

      {/* AI Code-to-Doc Technical Documentation Generator */}
      <CodeToDocModal
        editor={editor}
        isOpen={isCodeToDocOpen}
        onClose={() => setIsCodeToDocOpen(false)}
      />

      {/* Cryptographic Document Sign-Off & Approvals Modal */}
      <SignaturesModal
        documentId={documentId}
        documentContent={editorText || editor?.getText() || ''}
        currentUser={currentUser}
        isOpen={isSignaturesOpen}
        onClose={() => setIsSignaturesOpen(false)}
      />

      {/* Interactive Document Outline & Headings TOC */}
      <DocumentOutline
        editor={editor}
        isOpen={isOutlineOpen}
        onClose={() => setIsOutlineOpen(false)}
      />

      {/* Public Share Modal with Password & Expiration */}
      <ShareModal
        documentId={documentId}
        isOpen={isShareOpen}
        onClose={() => setIsShareOpen(false)}
      />

      {/* Slide-out Comments & Discussion Sidebar */}
      <CommentsSidebar
        documentId={documentId}
        isOpen={isCommentsOpen}
        onClose={() => setIsCommentsOpen(false)}
        currentUser={currentUser}
        selectedText={selectedText}
      />

      {/* Slide-out Version History with Visual Diff */}
      <VersionHistory
        documentId={documentId}
        isOpen={isVersionHistoryOpen}
        onClose={() => setVersionHistoryOpen(false)}
        onRestore={handleRestoreVersion}
        currentContent={editorText || editor?.getText() || ''}
      />

      {/* Slide-out AI Copilot */}
      <AiCopilot
        documentId={documentId}
        onInsertText={userRole !== 'viewer' ? handleInsertAiText : undefined}
      />

      {/* KaTeX LaTeX Scientific & Math Formula Modal */}
      <MathModal
        editor={editor}
        isOpen={isMathOpen}
        onClose={() => setIsMathOpen(false)}
      />

      {/* REST API & cURL Tester Modal */}
      <ApiTesterModal
        editor={editor}
        isOpen={isApiTesterOpen}
        onClose={() => setIsApiTesterOpen(false)}
      />

      {/* Bi-directional Wiki Links [[Doc]] Modal */}
      <WikiLinksModal
        editor={editor}
        workspaceId={workspaceId}
        currentDocumentId={documentId}
        isOpen={isWikiLinksOpen}
        onClose={() => setIsWikiLinksOpen(false)}
      />

      {/* Ephemeral Realtime Reaction Burst Particles */}
      <LiveReactions
        documentId={documentId}
        userName={currentUser.name}
      />

      {/* AI Release Notes & Changelog Generator Modal */}
      <ChangelogModal
        editor={editor}
        isOpen={isChangelogOpen}
        onClose={() => setIsChangelogOpen(false)}
        currentContent={editorText || editor?.getText() || ''}
      />

      {/* AI Action Item & Task Extractor Modal */}
      <ActionItemsModal
        editor={editor}
        isOpen={isActionItemsOpen}
        onClose={() => setIsActionItemsOpen(false)}
        currentContent={editorText || editor?.getText() || ''}
      />

      {/* AI Regex Generator & Live Playground Modal */}
      <RegexPlaygroundModal
        editor={editor}
        isOpen={isRegexOpen}
        onClose={() => setIsRegexOpen(false)}
      />

      {/* AI Grammar, Clarity & Spell-Check Inspector */}
      <GrammarInspectorModal
        editor={editor}
        isOpen={isGrammarOpen}
        onClose={() => setIsGrammarOpen(false)}
        currentContent={editorText || editor?.getText() || ''}
      />

      {/* CSV & JSON Data Table Builder Modal */}
      <DataTableModal
        editor={editor}
        isOpen={isDataTableOpen}
        onClose={() => setIsDataTableOpen(false)}
      />

      {/* Interactive Code Runner Sandbox */}
      <CodeRunnerModal
        editor={editor}
        isOpen={isCodeRunnerOpen}
        onClose={() => setIsCodeRunnerOpen(false)}
      />

      {/* Notion-Style Callout Box Modal */}
      <CalloutModal
        editor={editor}
        isOpen={isCalloutOpen}
        onClose={() => setIsCalloutOpen(false)}
      />
    </div>
  )
}
