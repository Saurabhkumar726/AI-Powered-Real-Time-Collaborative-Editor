// src/app/api/demo/seed/route.ts
import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { indexDocument } from '@/lib/ai/embeddings'

export async function POST() {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // 1. Create Demo Workspace
    const workspaceName = '🚀 DevCollab Feature Tour & Demo'
    const slug = `demo-${Date.now().toString().slice(-6)}`

    const { data: workspace, error: wsError } = await supabase
      .from('workspaces')
      .insert({
        name: workspaceName,
        slug,
        owner_id: user.id,
      })
      .select()
      .single()

    if (wsError || !workspace) {
      return NextResponse.json({ error: wsError?.message || 'Failed to create workspace' }, { status: 500 })
    }

    // 2. Add owner membership
    await supabase.from('workspace_members').insert({
      workspace_id: workspace.id,
      user_id: user.id,
      role: 'owner',
    })

    // 3. Create Demo Document with rich sample text
    const sampleContent = `# Welcome to DevCollab 🚀
AI-Powered Real-Time Collaborative Document Editor built with Next.js 15, Supabase Realtime, Yjs CRDT, and Vercel AI SDK.

## ⚡ 1. Real-Time Collaboration Test
Open this URL in another browser window or incognito tab to test conflict-free concurrent editing:
- Every keystroke is merged mathematically via Yjs CRDT.
- Live user presence avatars appear at the top bar with unique colors.
- Zero merge conflicts even when typing in the same paragraph simultaneously.

## 🤖 2. Grounded AI Copilot (pgvector RAG)
Click the "AI Copilot" button on the top right toolbar. Ask questions grounded strictly in this document:
- Question idea: "What database and vector search technology powers DevCollab?"
- Question idea: "Summarize the 3 core architectural pillars."
- Answer preview: DevCollab utilizes Supabase PostgreSQL with the pgvector extension and an HNSW cosine similarity index, embedding chunks via OpenAI text-embedding-3-small and streaming answers through GPT-4o-mini.

## ✨ 3. Notion-Style Inline AI Assistant
Click the "Ask AI" button in the toolbar (or select any sentence):
- Continue writing automatically
- Fix spelling & grammar
- Summarize or condense long paragraphs
- Generate new sections directly inline!

## 📸 4. Image Attachments & File Uploads
Drag and drop any image directly onto this canvas, or click the image icon in the toolbar. Files are uploaded directly to Supabase Storage.

## 🕒 5. Version History & Snapshots
Click "Save" in the toolbar to record a version snapshot, or click "History" to preview and restore previous versions of your work.
`

    const { data: document, error: docError } = await supabase
      .from('documents')
      .insert({
        workspace_id: workspace.id,
        title: 'DevCollab Feature Tour & AI Guide',
        content: sampleContent,
        created_by: user.id,
      })
      .select()
      .single()

    if (docError || !document) {
      return NextResponse.json({ error: docError?.message || 'Failed to create document' }, { status: 500 })
    }

    // 4. Save initial version snapshot
    await supabase.from('document_versions').insert({
      document_id: document.id,
      content: sampleContent,
      version_number: 1,
      saved_by: user.id,
    })

    // 5. Trigger pgvector RAG indexing in background
    try {
      await indexDocument(document.id, sampleContent)
    } catch (e) {
      console.warn('Initial indexing notice (OpenAI key needed for embeddings):', e)
    }

    return NextResponse.json({
      success: true,
      workspaceId: workspace.id,
      documentId: document.id,
    })
  } catch (err: any) {
    console.error('Demo seed error:', err)
    return NextResponse.json({ error: err.message || 'Internal server error' }, { status: 500 })
  }
}
