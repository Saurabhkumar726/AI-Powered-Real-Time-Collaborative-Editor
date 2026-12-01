// src/components/editor/EditorToolbar.tsx
'use client'

import React, { useRef } from 'react'
import type { Editor } from '@tiptap/react'
import {
  Bold,
  Italic,
  Underline as UnderlineIcon,
  Heading1,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  Code,
  Quote,
  Undo2,
  Redo2,
  History,
  Bot,
  Save,
  CheckCircle2,
  ImagePlus,
  Sparkles,
  CheckSquare,
  LayoutTemplate,
  Mic,
  MessageSquare,
  Share2,
  Workflow,
  Languages,
  FileCheck2,
  Loader2,
  Wand2,
  FileCode2,
  FileSignature,
  ListTree,
  Columns,
  Calculator,
  Terminal,
  Link2,
  GitCommit,
  ListTodo,
  Code2,
  CheckCheck,
  FileSpreadsheet,
  PlaySquare,
  Megaphone,
} from 'lucide-react'
import { useEditorStore } from '@/stores/editor.store'

interface Props {
  editor: Editor | null
  isSaving?: boolean
  lastSaved?: Date | null
  onManualSave?: () => void
  onTriggerInlineAi?: () => void
  onUploadImage?: (file: File) => void
  onOpenTemplates?: () => void
  onOpenShare?: () => void
  onToggleComments?: () => void
  isCommentsOpen?: boolean
  commentCount?: number
  isListening?: boolean
  onToggleVoice?: () => void
  hasVoiceSupport?: boolean
  onOpenDiagram?: () => void
  onOpenTranslate?: () => void
  onGenerateSummary?: () => void
  isSummarizing?: boolean
  onOpenTone?: () => void
  onOpenCodeToDoc?: () => void
  onOpenSignatures?: () => void
  onToggleOutline?: () => void
  onToggleSplit?: () => void
  isSplitOpen?: boolean
  isOutlineOpen?: boolean
  onOpenMath?: () => void
  onOpenApiTester?: () => void
  onOpenWikiLinks?: () => void
  onOpenChangelog?: () => void
  onOpenActionItems?: () => void
  onOpenRegex?: () => void
  onOpenGrammar?: () => void
  onOpenDataTable?: () => void
  onOpenCodeRunner?: () => void
  onOpenCallout?: () => void
}

export default function EditorToolbar({
  editor,
  isSaving = false,
  lastSaved,
  onManualSave,
  onTriggerInlineAi,
  onUploadImage,
  onOpenTemplates,
  onOpenShare,
  onToggleComments,
  isCommentsOpen = false,
  commentCount = 0,
  isListening = false,
  onToggleVoice,
  hasVoiceSupport = true,
  onOpenDiagram,
  onOpenTranslate,
  onGenerateSummary,
  isSummarizing = false,
  onOpenTone,
  onOpenCodeToDoc,
  onOpenSignatures,
  onToggleOutline,
  onToggleSplit,
  isSplitOpen = false,
  isOutlineOpen = false,
  onOpenMath,
  onOpenApiTester,
  onOpenWikiLinks,
  onOpenChangelog,
  onOpenActionItems,
  onOpenRegex,
  onOpenGrammar,
  onOpenDataTable,
  onOpenCodeRunner,
  onOpenCallout,
}: Props) {
  const { isAiPanelOpen, setAiPanelOpen, isVersionHistoryOpen, setVersionHistoryOpen } =
    useEditorStore()
  const fileInputRef = useRef<HTMLInputElement>(null)

  if (!editor) {
    return (
      <div className="h-12 border-b border-gray-200 bg-white flex items-center px-4 animate-pulse">
        <div className="h-4 w-48 bg-gray-200 rounded" />
      </div>
    )
  }

  const ToolbarButton = ({
    onClick,
    isActive = false,
    disabled = false,
    title,
    children,
  }: {
    onClick: () => void
    isActive?: boolean
    disabled?: boolean
    title: string
    children: React.ReactNode
  }) => (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      title={title}
      className={`p-1.5 rounded-md text-sm font-medium transition-colors ${
        isActive
          ? 'bg-violet-100 dark:bg-violet-950/60 text-violet-700 dark:text-violet-300'
          : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-gray-100 disabled:opacity-40 disabled:hover:bg-transparent'
      }`}
    >
      {children}
    </button>
  )

  const Separator = () => <div className="w-[1px] h-5 bg-gray-200 dark:bg-gray-800 mx-1 self-center" />

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file && onUploadImage) {
      onUploadImage(file)
    }
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  return (
    <div className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-1 border-b border-gray-200 dark:border-gray-800 bg-white/95 dark:bg-gray-900/95 px-4 py-1.5 backdrop-blur-xs transition-colors">
      <div className="flex flex-wrap items-center gap-0.5">
        {/* Inline AI Quick Prompt */}
        {onTriggerInlineAi && (
          <button
            type="button"
            onClick={onTriggerInlineAi}
            title="Inline AI Assistant (Notion-style)"
            className="flex items-center gap-1.5 px-2.5 py-1 mr-1 text-xs font-semibold text-violet-700 bg-violet-50 hover:bg-violet-100 border border-violet-200 rounded-lg transition shadow-xs"
          >
            <Sparkles className="w-3.5 h-3.5 text-violet-600" />
            <span>Ask AI</span>
          </button>
        )}

        {/* AI Diagram Generator */}
        {onOpenDiagram && (
          <button
            type="button"
            onClick={onOpenDiagram}
            title="Generate Architecture Diagram or Flowchart"
            className="flex items-center gap-1 px-2 py-1 mr-0.5 text-xs font-medium text-gray-700 hover:text-violet-700 hover:bg-violet-50 border border-gray-200 rounded-lg transition"
          >
            <Workflow className="w-3.5 h-3.5 text-violet-600" />
            <span className="hidden sm:inline">Diagram</span>
          </button>
        )}

        {/* Tone Redrafter */}
        {onOpenTone && (
          <button
            type="button"
            onClick={onOpenTone}
            title="Redraft Tone (Executive, Technical, Pitch, Casual)"
            className="flex items-center gap-1 px-2 py-1 mr-0.5 text-xs font-medium text-gray-700 hover:text-violet-700 hover:bg-violet-50 border border-gray-200 rounded-lg transition"
          >
            <Wand2 className="w-3.5 h-3.5 text-violet-600" />
            <span className="hidden sm:inline">Tone</span>
          </button>
        )}

        {/* Code to Doc */}
        {onOpenCodeToDoc && (
          <button
            type="button"
            onClick={onOpenCodeToDoc}
            title="Generate Technical Documentation from Code"
            className="flex items-center gap-1 px-2 py-1 mr-0.5 text-xs font-medium text-gray-700 hover:text-violet-700 hover:bg-violet-50 border border-gray-200 rounded-lg transition"
          >
            <FileCode2 className="w-3.5 h-3.5 text-blue-600" />
            <span className="hidden sm:inline">Code-to-Doc</span>
          </button>
        )}

        {/* AI Translation */}
        {onOpenTranslate && (
          <button
            type="button"
            onClick={onOpenTranslate}
            title="Translate Selection or Document"
            className="flex items-center gap-1 px-2 py-1 mr-0.5 text-xs font-medium text-gray-700 hover:text-violet-700 hover:bg-violet-50 border border-gray-200 rounded-lg transition"
          >
            <Languages className="w-3.5 h-3.5 text-gray-500" />
            <span className="hidden sm:inline">Translate</span>
          </button>
        )}

        {/* Executive Summary / TL;DR */}
        {onGenerateSummary && (
          <button
            type="button"
            onClick={onGenerateSummary}
            disabled={isSummarizing}
            title="Generate AI Executive Summary & TL;DR"
            className="flex items-center gap-1 px-2 py-1 mr-0.5 text-xs font-medium text-gray-700 hover:text-violet-700 hover:bg-violet-50 border border-gray-200 rounded-lg transition"
          >
            {isSummarizing ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin text-violet-600" />
            ) : (
              <FileCheck2 className="w-3.5 h-3.5 text-gray-500" />
            )}
            <span className="hidden sm:inline">{isSummarizing ? '...' : 'TL;DR'}</span>
          </button>
        )}

        {/* LaTeX Math Formula */}
        {onOpenMath && (
          <button
            type="button"
            onClick={onOpenMath}
            title="Insert KaTeX LaTeX Scientific Formula"
            className="flex items-center gap-1 px-2 py-1 mr-0.5 text-xs font-medium text-gray-700 hover:text-indigo-700 hover:bg-indigo-50 border border-gray-200 rounded-lg transition"
          >
            <Calculator className="w-3.5 h-3.5 text-indigo-600" />
            <span className="hidden sm:inline">Math</span>
          </button>
        )}

        {/* REST API & cURL Tester */}
        {onOpenApiTester && (
          <button
            type="button"
            onClick={onOpenApiTester}
            title="REST API & cURL Tester"
            className="flex items-center gap-1 px-2 py-1 mr-0.5 text-xs font-medium text-gray-700 hover:text-emerald-700 hover:bg-emerald-50 border border-gray-200 rounded-lg transition"
          >
            <Terminal className="w-3.5 h-3.5 text-emerald-600" />
            <span className="hidden sm:inline">API</span>
          </button>
        )}

        {/* Wiki Links [[Doc]] */}
        {onOpenWikiLinks && (
          <button
            type="button"
            onClick={onOpenWikiLinks}
            title="Bi-Directional Wiki Link [[Doc]]"
            className="flex items-center gap-1 px-2 py-1 mr-0.5 text-xs font-medium text-gray-700 hover:text-blue-700 hover:bg-blue-50 border border-gray-200 rounded-lg transition"
          >
            <Link2 className="w-3.5 h-3.5 text-blue-600" />
            <span className="hidden sm:inline">Wiki Link</span>
          </button>
        )}

        {/* AI Changelog Generator */}
        {onOpenChangelog && (
          <button
            type="button"
            onClick={onOpenChangelog}
            title="AI Release Changelog Generator"
            className="flex items-center gap-1 px-2 py-1 mr-0.5 text-xs font-medium text-gray-700 hover:text-violet-700 hover:bg-violet-50 border border-gray-200 rounded-lg transition"
          >
            <GitCommit className="w-3.5 h-3.5 text-violet-600" />
            <span className="hidden sm:inline">Changelog</span>
          </button>
        )}

        {/* Action Items Extractor */}
        {onOpenActionItems && (
          <button
            type="button"
            onClick={onOpenActionItems}
            title="AI Action Items & Task Extractor"
            className="flex items-center gap-1 px-2 py-1 mr-0.5 text-xs font-medium text-gray-700 hover:text-emerald-700 hover:bg-emerald-50 border border-gray-200 rounded-lg transition"
          >
            <ListTodo className="w-3.5 h-3.5 text-emerald-600" />
            <span className="hidden sm:inline">Tasks</span>
          </button>
        )}

        {/* Regex Generator & Tester */}
        {onOpenRegex && (
          <button
            type="button"
            onClick={onOpenRegex}
            title="AI Regex Generator & Live Tester"
            className="flex items-center gap-1 px-2 py-1 mr-0.5 text-xs font-medium text-gray-700 hover:text-blue-700 hover:bg-blue-50 border border-gray-200 rounded-lg transition"
          >
            <Code2 className="w-3.5 h-3.5 text-blue-600" />
            <span className="hidden sm:inline">Regex</span>
          </button>
        )}

        {/* Grammar & Clarity Inspector */}
        {onOpenGrammar && (
          <button
            type="button"
            onClick={onOpenGrammar}
            title="AI Grammar, Clarity & Spell-Check Inspector"
            className="flex items-center gap-1 px-2 py-1 mr-0.5 text-xs font-medium text-gray-700 hover:text-amber-700 hover:bg-amber-50 border border-gray-200 rounded-lg transition"
          >
            <CheckCheck className="w-3.5 h-3.5 text-amber-600" />
            <span className="hidden sm:inline">Grammar</span>
          </button>
        )}

        {/* Data Table Builder */}
        {onOpenDataTable && (
          <button
            type="button"
            onClick={onOpenDataTable}
            title="Interactive CSV/Data Table Builder"
            className="flex items-center gap-1 px-2 py-1 mr-0.5 text-xs font-medium text-gray-700 hover:text-indigo-700 hover:bg-indigo-50 border border-gray-200 rounded-lg transition"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-indigo-600" />
            <span className="hidden sm:inline">Table</span>
          </button>
        )}

        {/* Code Runner Sandbox */}
        {onOpenCodeRunner && (
          <button
            type="button"
            onClick={onOpenCodeRunner}
            title="Interactive JS/TS Code Runner Sandbox"
            className="flex items-center gap-1 px-2 py-1 mr-0.5 text-xs font-medium text-gray-700 hover:text-emerald-700 hover:bg-emerald-50 border border-gray-200 rounded-lg transition"
          >
            <PlaySquare className="w-3.5 h-3.5 text-emerald-600" />
            <span className="hidden sm:inline">Run Code</span>
          </button>
        )}

        {/* Notion-style Callout Box */}
        {onOpenCallout && (
          <button
            type="button"
            onClick={onOpenCallout}
            title="Insert Callout Box (Info, Warning, Success)"
            className="flex items-center gap-1 px-2 py-1 mr-0.5 text-xs font-medium text-gray-700 hover:text-rose-700 hover:bg-rose-50 border border-gray-200 rounded-lg transition"
          >
            <Megaphone className="w-3.5 h-3.5 text-rose-600" />
            <span className="hidden sm:inline">Callout</span>
          </button>
        )}

        {/* Templates Modal Trigger */}
        {onOpenTemplates && (
          <button
            type="button"
            onClick={onOpenTemplates}
            title="Insert Document Template"
            className="flex items-center gap-1 px-2 py-1 mr-0.5 text-xs font-medium text-gray-700 hover:text-violet-700 hover:bg-violet-50 border border-gray-200 rounded-lg transition"
          >
            <LayoutTemplate className="w-3.5 h-3.5 text-gray-500" />
            <span className="hidden sm:inline">Templates</span>
          </button>
        )}

        {/* AI Voice Dictation */}
        {onToggleVoice && hasVoiceSupport && (
          <button
            type="button"
            onClick={onToggleVoice}
            title={isListening ? 'Stop voice dictation' : 'Start AI Voice Dictation'}
            className={`flex items-center gap-1 px-2 py-1 mr-0.5 text-xs font-medium rounded-lg border transition ${
              isListening
                ? 'bg-red-50 text-red-600 border-red-300 animate-pulse'
                : 'text-gray-700 hover:text-gray-900 border-gray-200 hover:bg-gray-50'
            }`}
          >
            {isListening ? (
              <>
                <Mic className="w-3.5 h-3.5 text-red-600 animate-bounce" />
                <span className="text-[11px] font-semibold">Listening...</span>
              </>
            ) : (
              <>
                <Mic className="w-3.5 h-3.5 text-gray-500" />
                <span className="hidden sm:inline">Voice</span>
              </>
            )}
          </button>
        )}

        <Separator />

        <ToolbarButton
          onClick={() => editor.chain().focus().toggleBold().run()}
          isActive={editor.isActive('bold')}
          title="Bold (Ctrl+B)"
        >
          <Bold className="w-4 h-4" />
        </ToolbarButton>

        <ToolbarButton
          onClick={() => editor.chain().focus().toggleItalic().run()}
          isActive={editor.isActive('italic')}
          title="Italic (Ctrl+I)"
        >
          <Italic className="w-4 h-4" />
        </ToolbarButton>

        <ToolbarButton
          onClick={() => editor.chain().focus().toggleUnderline().run()}
          isActive={editor.isActive('underline')}
          title="Underline (Ctrl+U)"
        >
          <UnderlineIcon className="w-4 h-4" />
        </ToolbarButton>

        <Separator />

        <ToolbarButton
          onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
          isActive={editor.isActive('heading', { level: 1 })}
          title="Heading 1"
        >
          <Heading1 className="w-4 h-4" />
        </ToolbarButton>

        <ToolbarButton
          onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
          isActive={editor.isActive('heading', { level: 2 })}
          title="Heading 2"
        >
          <Heading2 className="w-4 h-4" />
        </ToolbarButton>

        <ToolbarButton
          onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
          isActive={editor.isActive('heading', { level: 3 })}
          title="Heading 3"
        >
          <Heading3 className="w-4 h-4" />
        </ToolbarButton>

        <Separator />

        <ToolbarButton
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          isActive={editor.isActive('bulletList')}
          title="Bullet List"
        >
          <List className="w-4 h-4" />
        </ToolbarButton>

        <ToolbarButton
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          isActive={editor.isActive('orderedList')}
          title="Numbered List"
        >
          <ListOrdered className="w-4 h-4" />
        </ToolbarButton>

        {/* Task List / Checklist */}
        <ToolbarButton
          onClick={() => (editor.chain().focus() as any).toggleTaskList().run()}
          isActive={editor.isActive('taskList')}
          title="Checklist / Task List"
        >
          <CheckSquare className="w-4 h-4" />
        </ToolbarButton>

        <ToolbarButton
          onClick={() => editor.chain().focus().toggleCodeBlock().run()}
          isActive={editor.isActive('codeBlock')}
          title="Code Block"
        >
          <Code className="w-4 h-4" />
        </ToolbarButton>

        <ToolbarButton
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
          isActive={editor.isActive('blockquote')}
          title="Quote"
        >
          <Quote className="w-4 h-4" />
        </ToolbarButton>

        {/* Image Attachment Upload */}
        {onUploadImage && (
          <>
            <Separator />
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept="image/*"
              className="hidden"
            />
            <ToolbarButton
              onClick={() => fileInputRef.current?.click()}
              title="Upload image attachment (Supabase Storage)"
            >
              <ImagePlus className="w-4 h-4 text-violet-600" />
            </ToolbarButton>
          </>
        )}

        <Separator />

        <ToolbarButton
          onClick={() => editor.chain().focus().undo().run()}
          disabled={!editor.can().undo()}
          title="Undo"
        >
          <Undo2 className="w-4 h-4" />
        </ToolbarButton>

        <ToolbarButton
          onClick={() => editor.chain().focus().redo().run()}
          disabled={!editor.can().redo()}
          title="Redo"
        >
          <Redo2 className="w-4 h-4" />
        </ToolbarButton>
      </div>

      <div className="flex items-center gap-1.5">
        {/* Save status */}
        <div className="flex items-center gap-1.5 text-xs text-gray-400 mr-1">
          {isSaving ? (
            <span className="flex items-center gap-1 text-amber-600">
              <span className="w-2 h-2 rounded-full bg-amber-500 animate-ping" />
              Saving...
            </span>
          ) : lastSaved ? (
            <span className="flex items-center gap-1 text-gray-500" title={lastSaved.toLocaleTimeString()}>
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
              Saved
            </span>
          ) : null}
        </div>

        {onManualSave && (
          <button
            type="button"
            onClick={onManualSave}
            title="Save version snapshot"
            className="flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-gray-600 hover:text-gray-900 border border-gray-200 rounded-lg hover:bg-gray-50 transition"
          >
            <Save className="w-3.5 h-3.5" />
            Save
          </button>
        )}

        {/* Document Outline / TOC */}
        {onToggleOutline && (
          <button
            type="button"
            onClick={onToggleOutline}
            className={`p-1.5 rounded-lg border transition ${
              isOutlineOpen
                ? 'bg-violet-50 text-violet-700 border-violet-200'
                : 'text-gray-600 border-gray-200 hover:bg-gray-50'
            }`}
            title="Document Outline & Headings"
          >
            <ListTree className="w-3.5 h-3.5" />
          </button>
        )}

        {/* Split Screen Co-Editing */}
        {onToggleSplit && (
          <button
            type="button"
            onClick={onToggleSplit}
            className={`p-1.5 rounded-lg border transition ${
              isSplitOpen
                ? 'bg-violet-50 text-violet-700 border-violet-200'
                : 'text-gray-600 border-gray-200 hover:bg-gray-50'
            }`}
            title="Toggle Split-Screen Reference View"
          >
            <Columns className="w-3.5 h-3.5" />
          </button>
        )}

        {/* Document Sign-Off & Approvals */}
        {onOpenSignatures && (
          <button
            type="button"
            onClick={onOpenSignatures}
            className="flex items-center gap-1 px-2 py-1 text-xs font-medium text-gray-700 hover:text-emerald-700 hover:bg-emerald-50 border border-gray-200 rounded-lg transition"
            title="Cryptographic Sign-Off & Approvals"
          >
            <FileSignature className="w-3.5 h-3.5 text-emerald-600" />
            <span className="hidden sm:inline">Sign</span>
          </button>
        )}

        {/* Comments Sidebar Toggle */}
        {onToggleComments && (
          <button
            type="button"
            onClick={onToggleComments}
            className={`flex items-center gap-1 px-2 py-1 text-xs font-medium rounded-lg border transition ${
              isCommentsOpen
                ? 'bg-violet-50 text-violet-700 border-violet-200'
                : 'text-gray-600 border-gray-200 hover:bg-gray-50'
            }`}
            title="Toggle comments & discussions"
          >
            <MessageSquare className="w-3.5 h-3.5" />
            {commentCount > 0 && (
              <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-violet-600 text-white font-bold">
                {commentCount}
              </span>
            )}
          </button>
        )}

        {/* Public Share Modal Trigger */}
        {onOpenShare && (
          <button
            type="button"
            onClick={onOpenShare}
            className="flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-gray-600 hover:text-gray-900 border border-gray-200 rounded-lg hover:bg-gray-50 transition"
            title="Share document link"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>Share</span>
          </button>
        )}

        {/* History toggle */}
        <button
          type="button"
          onClick={() => setVersionHistoryOpen(!isVersionHistoryOpen)}
          className={`flex items-center gap-1 px-2 py-1 text-xs font-medium rounded-lg border transition ${
            isVersionHistoryOpen
              ? 'bg-violet-50 text-violet-700 border-violet-200'
              : 'text-gray-600 border-gray-200 hover:bg-gray-50'
          }`}
          title="Version history"
        >
          <History className="w-3.5 h-3.5" />
        </button>

        {/* AI copilot toggle */}
        <button
          type="button"
          onClick={() => setAiPanelOpen(!isAiPanelOpen)}
          className={`flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-lg shadow-xs transition ${
            isAiPanelOpen
              ? 'bg-violet-700 text-white shadow-violet-200'
              : 'bg-violet-600 hover:bg-violet-700 text-white'
          }`}
          title="Toggle AI Copilot"
        >
          <Bot className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">AI</span>
        </button>
      </div>
    </div>
  )
}
