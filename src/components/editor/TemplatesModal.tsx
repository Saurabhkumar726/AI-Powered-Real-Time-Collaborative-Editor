// src/components/editor/TemplatesModal.tsx
'use client'

import React from 'react'
import type { Editor } from '@tiptap/react'
import { FileText, X, Check, Sparkles, BookOpen, Layers, CheckSquare, Target } from 'lucide-react'

interface Props {
  editor: Editor | null
  isOpen: boolean
  onClose: () => void
}

interface Template {
  id: string
  title: string
  description: string
  icon: React.ReactNode
  content: string
}

export const TEMPLATES: Template[] = [
  {
    id: 'engineering-rfc',
    title: 'Engineering RFC',
    description: 'Architecture proposal, design rationale, and tradeoff analysis.',
    icon: <Layers className="w-5 h-5 text-indigo-500" />,
    content: `# RFC: [Feature / Architecture Name]
**Author**: [Your Name] · **Date**: ${new Date().toLocaleDateString()} · **Status**: Draft

## 1. Summary & Objective
High-level overview of what we are building and the core problem being solved.

## 2. Proposed Architecture
### System Components
- Component A: Description
- Component B: Description

### Data Flow
\`\`\`
Client -> API Gateway -> Background Worker -> PostgreSQL
\`\`\`

## 3. Tradeoffs & Alternatives Considered
| Approach | Pros | Cons |
|---|---|---|
| Proposed | High scalability, low latency | Moderate initial complexity |
| Alternative A | Simpler setup | Single point of failure |

## 4. Rollout & Security Considerations
- Feature flag percentage rollout plan
- Row Level Security & token verification
`,
  },
  {
    id: 'product-spec',
    title: 'Product Requirement Doc (PRD)',
    description: 'Feature scope, user stories, success metrics, and release criteria.',
    icon: <Target className="w-5 h-5 text-violet-500" />,
    content: `# Product Specification: [Feature Name]
**Target Launch**: Q1 · **Priority**: High · **Lead**: [Product Manager]

## 1. Problem Statement
Why does this matter? What user pain point are we addressing?

## 2. User Stories & Acceptance Criteria
- As a **team collaborator**, I want to **see live colored cursors**, so that **I know where others are editing**.
- As a **document owner**, I want to **export to PDF and Markdown**, so that **I can share external snapshots**.

## 3. Key Performance Indicators (KPIs)
- Primary metric: Weekly Active Users (WAU)
- Secondary metric: Mean time to collaborate

## 4. Out of Scope (Non-Goals)
- Offline-first peer-to-peer sync (deferred to Phase 2)
`,
  },
  {
    id: 'sprint-retro',
    title: 'Sprint Retrospective',
    description: 'What went well, what could be improved, and committed action items.',
    icon: <CheckSquare className="w-5 h-5 text-emerald-500" />,
    content: `# Sprint Retrospective: [Sprint #]
**Facilitator**: [Name] · **Sprint Goal**: Ship Real-Time Collaborative Editor

## 🟢 What Went Well
- Real-time Yjs CRDT integration delivered ahead of schedule.
- Instant token streaming with Vercel AI SDK.

## 🟡 What Could Be Improved
- Better documentation on Supabase RLS security policies.
- Automated end-to-end Playwright tests for concurrent editing.

## 🔴 Action Items (Next Sprint)
- [ ] Implement password-protected share links
- [ ] Add global quick search modal
`,
  },
  {
    id: 'meeting-notes',
    title: 'Team Meeting Notes',
    description: 'Attendees, agenda items, key decisions, and tracked action items.',
    icon: <BookOpen className="w-5 h-5 text-amber-500" />,
    content: `# Meeting Notes: [Topic]
**Date**: ${new Date().toLocaleDateString()} · **Attendees**: [Names]

## Agenda
1. Review roadmap progress
2. Demo of new inline Notion AI capabilities
3. Architecture review for cross-document RAG

## Key Decisions Made
- Decision 1: Adopt pgvector with cosine similarity distance.
- Decision 2: Enable dark mode by default for code blocks.

## Action Items
- [ ] Prepare Vercel production preview URL
- [ ] Test cross-browser WebSockets
`,
  },
]

export default function TemplatesModal({ editor, isOpen, onClose }: Props) {
  if (!isOpen || !editor) return null

  const handleApply = (content: string) => {
    editor.chain().focus().setContent(content).run()
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="w-full max-w-2xl bg-white dark:bg-gray-900 rounded-2xl shadow-2xl border border-gray-100 dark:border-gray-800 overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-100 dark:border-gray-800 bg-gray-50/70 dark:bg-gray-800/40">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-violet-100 dark:bg-violet-950 flex items-center justify-center text-violet-600 dark:text-violet-400">
              <FileText className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 dark:text-gray-100 text-sm">
                Document Templates Library
              </h3>
              <p className="text-xs text-gray-400">
                Choose a pre-structured template to start writing immediately.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 p-1 rounded-md transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Templates Grid */}
        <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[480px] overflow-y-auto">
          {TEMPLATES.map((tmpl) => (
            <div
              key={tmpl.id}
              className="p-4 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-850 hover:border-violet-300 dark:hover:border-violet-700 hover:shadow-sm transition-all flex flex-col justify-between"
            >
              <div>
                <div className="w-9 h-9 rounded-lg bg-gray-50 dark:bg-gray-800 flex items-center justify-center mb-3">
                  {tmpl.icon}
                </div>
                <h4 className="font-semibold text-gray-900 dark:text-gray-100 text-sm mb-1">
                  {tmpl.title}
                </h4>
                <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed mb-4">
                  {tmpl.description}
                </p>
              </div>

              <button
                type="button"
                onClick={() => handleApply(tmpl.content)}
                className="w-full flex items-center justify-center gap-1.5 py-1.5 px-3 bg-violet-50 dark:bg-violet-950/60 hover:bg-violet-600 hover:text-white text-violet-700 dark:text-violet-300 rounded-lg text-xs font-semibold transition"
              >
                <Check className="w-3.5 h-3.5" />
                Use Template
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
