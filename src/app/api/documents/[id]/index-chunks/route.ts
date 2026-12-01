// src/app/api/documents/[id]/index-chunks/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { indexDocument } from '@/lib/ai/embeddings'

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: documentId } = await params
    const supabase = await createClient()

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Verify user has access to this document
    const { data: document } = await supabase
      .from('documents')
      .select('id, content, workspace_id')
      .eq('id', documentId)
      .single()

    if (!document) {
      return NextResponse.json({ error: 'Document not found' }, { status: 404 })
    }

    const { data: membership } = await supabase
      .from('workspace_members')
      .select('role')
      .eq('workspace_id', document.workspace_id)
      .eq('user_id', user.id)
      .single()

    if (!membership) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    if (!document.content?.trim()) {
      return NextResponse.json({ message: 'No content to index' })
    }

    await indexDocument(documentId, document.content)

    return NextResponse.json({ success: true, message: 'Document indexed successfully' })
  } catch (error) {
    console.error('Index chunks error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
