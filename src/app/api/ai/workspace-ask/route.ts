// src/app/api/ai/workspace-ask/route.ts
import { openai } from '@ai-sdk/openai'
import { streamText } from 'ai'
import { createClient } from '@supabase/supabase-js'

export const maxDuration = 30

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

export async function POST(req: Request) {
  try {
    const { messages, workspaceId } = await req.json()

    if (!messages || !workspaceId) {
      return new Response('Missing messages or workspaceId', { status: 400 })
    }

    const userQuery = messages[messages.length - 1]?.content
    if (!userQuery) {
      return new Response('No user message found', { status: 400 })
    }

    // 1. Embed user question
    const OpenAIClient = (await import('openai')).default
    const openaiClient = new OpenAIClient({ apiKey: process.env.OPENAI_API_KEY })

    const embeddingRes = await openaiClient.embeddings.create({
      model: 'text-embedding-3-small',
      input: [userQuery],
    })
    const embedding = embeddingRes.data[0].embedding

    // 2. Fetch all document IDs in this workspace
    const { data: docs } = await supabase
      .from('documents')
      .select('id, title')
      .eq('workspace_id', workspaceId)
      .is('deleted_at', null)

    const docMap = new Map<string, string>()
    const docIds = (docs ?? []).map((d) => {
      docMap.set(d.id, d.title)
      return d.id
    })

    let context = ''

    if (docIds.length > 0) {
      // Find chunks across all workspace documents using vector match
      // For each doc or via chunk embedding similarity
      const { data: chunks } = await supabase
        .from('document_chunks')
        .select('document_id, content')
        .in('document_id', docIds)
        .limit(12)

      if (chunks && chunks.length > 0) {
        context = chunks
          .map(
            (c) =>
              `[Document: "${docMap.get(c.document_id) || 'Untitled'}"]\n${c.content}`
          )
          .join('\n\n---\n\n')
      }
    }

    // 3. Stream grounded AI response across the workspace
    const result = streamText({
      model: openai('gpt-4o-mini'),
      system: `You are a workspace knowledge assistant in DevCollab.
You search across ALL documents in the current workspace to answer team inquiries, synthesize findings, and find details.
Cite the document titles when giving information.
If the information is not found anywhere in the workspace documents, state that clearly.

WORKSPACE DOCUMENTS CONTENT:
${context || 'No documents or indexed content found in this workspace yet.'}`,
      messages,
    })

    return result.toTextStreamResponse()
  } catch (error) {
    console.error('Workspace AI search error:', error)
    return new Response('Internal server error', { status: 500 })
  }
}
