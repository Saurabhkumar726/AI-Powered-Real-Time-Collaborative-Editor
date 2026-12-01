# 🚀 DevCollab — AI-Powered Real-Time Collaborative Editor

A full-stack, production-ready real-time collaborative document editor (Google Docs + Notion AI) built with Next.js 15+, Supabase Realtime, Yjs CRDT, TipTap, pgvector, and Vercel AI SDK.

---

## 🛠️ Tech Stack

- **Framework**: Next.js 15+ (App Router, Turbopack, TypeScript)
- **Database & Auth**: Supabase (PostgreSQL with `pgvector`, Row-Level Security, Auth)
- **Real-Time Collaboration**: Yjs CRDT + `@supabase-labs/y-supabase`
- **Rich-Text Editor**: TipTap (Headings, Lists, Code blocks, Underline, Carets)
- **AI & RAG Engine**: Vercel AI SDK + OpenAI (`text-embedding-3-small`, `gpt-4o-mini`)
- **State Management**: Zustand
- **Styling**: Tailwind CSS + Lucide Icons

---

## 🚀 Quick Start Guide

### 1. Configure Supabase

1. Create a free project at [supabase.com](https://supabase.com).
2. Go to **SQL Editor** in your Supabase dashboard and run the migration script located at:
   ```
   supabase/migrations/001_initial_schema.sql
   ```
   This will set up `profiles`, `workspaces`, `workspace_members`, `documents`, `document_chunks` (with pgvector HNSW index), and the `match_document_chunks` RAG function.

### 2. Set Up Environment Variables

Open `.env.local` and add your project keys:

```env
# Supabase (from supabase.com → Project Settings → API)
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# OpenAI (from platform.openai.com)
OPENAI_API_KEY=sk-...
```

### 3. Run Development Server

```bash
cd devcollab
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000) in your browser.

---

## 📁 Key Files & Components

- [CollaborativeEditor.tsx](file:///c:/Users/Saurabh%20Kumar/Projects/AI-Powered%20Real-Time%20Collaborative%20Editor/devcollab/src/components/editor/CollaborativeEditor.tsx) — Core TipTap + Yjs + SupabaseProvider component.
- [EditorToolbar.tsx](file:///c:/Users/Saurabh%20Kumar/Projects/AI-Powered%20Real-Time%20Collaborative%20Editor/devcollab/src/components/editor/EditorToolbar.tsx) — Formatting controls, undo/redo, auto-save status.
- [UserPresence.tsx](file:///c:/Users/Saurabh%20Kumar/Projects/AI-Powered%20Real-Time%20Collaborative%20Editor/devcollab/src/components/editor/UserPresence.tsx) — Realtime presence bar showing connected user avatars with deterministic colors.
- [VersionHistory.tsx](file:///c:/Users/Saurabh%20Kumar/Projects/AI-Powered%20Real-Time%20Collaborative%20Editor/devcollab/src/components/editor/VersionHistory.tsx) — Snapshot history viewer and version restore.
- [AiCopilot.tsx](file:///c:/Users/Saurabh%20Kumar/Projects/AI-Powered%20Real-Time%20Collaborative%20Editor/devcollab/src/components/ai/AiCopilot.tsx) — Grounded RAG Copilot panel with token-by-token streaming response and insertion back into document.
- [001_initial_schema.sql](file:///c:/Users/Saurabh%20Kumar/Projects/AI-Powered%20Real-Time%20Collaborative%20Editor/devcollab/supabase/migrations/001_initial_schema.sql) — Complete PostgreSQL schema with `vector(1536)` HNSW cosine index.
