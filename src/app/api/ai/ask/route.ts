// src/app/api/ai/ask/route.ts
import { openai } from '@ai-sdk/openai'
import { streamText } from 'ai'
import { createClient } from '@supabase/supabase-js'
import { checkAndIncrementAiUsage } from '@/lib/ai/usage'

export const maxDuration = 30

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

export async function POST(req: Request) {
  try {
    const usage = await checkAndIncrementAiUsage()
    if (!usage.allowed) {
      return Response.json(
        { error: usage.errorMessage, code: 'AI_LIMIT_REACHED', upgradeUrl: '/pricing' },
        { status: usage.statusCode || 429 }
      )
    }

    const { messages, documentId } = await req.json()

    if (!messages || !documentId) {
      return new Response('Missing messages or documentId', { status: 400 })
    }

    const userQuery = messages[messages.length - 1]?.content
    if (!userQuery) {
      return new Response('No user message found', { status: 400 })
    }

    // 1. Embed the user's question using OpenAI SDK directly
    const OpenAIClient = (await import('openai')).default
    const openaiClient = new OpenAIClient({ apiKey: process.env.OPENAI_API_KEY })

    const embeddingRes = await openaiClient.embeddings.create({
      model: 'text-embedding-3-small',
      input: [userQuery],
    })
    const embedding = embeddingRes.data[0].embedding

    // 2. Search pgvector for relevant document chunks
    const { data: chunks } = await supabase.rpc('match_document_chunks', {
      query_embedding: embedding,
      match_document_id: documentId,
      match_threshold: 0.4,
      match_count: 6,
    })

    const context =
      chunks?.map((c: { content: string }) => c.content).join('\n\n---\n\n') ?? ''

    // 3. Stream grounded AI response
    const result = streamText({
      model: openai('gpt-4o-mini'),
      system: `You are an AI writing assistant embedded in a collaborative document editor called DevCollab.
Answer the user's question using ONLY the document content provided below.
Be concise, helpful, and reference specific parts of the document when relevant.
If the answer is not in the document, say "I couldn't find that in this document."

DOCUMENT CONTENT:
${context || 'No content indexed yet. The document may be empty or not yet indexed. Ask the user to type some content and save first.'}`,
      messages,
    })

    return result.toTextStreamResponse()
  } catch (error) {
    console.error('AI route error:', error)
    return new Response('Internal server error', { status: 500 })
  }
}
