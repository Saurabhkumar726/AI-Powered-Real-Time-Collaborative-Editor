// src/lib/ai/rag.ts
import { createClient } from '@supabase/supabase-js'
import OpenAI from 'openai'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })

export async function searchDocumentChunks(
  documentId: string,
  query: string,
  threshold = 0.4,
  count = 6
): Promise<string[]> {
  // Embed the query
  const embeddingRes = await openai.embeddings.create({
    model: 'text-embedding-3-small',
    input: [query],
  })
  const embedding = embeddingRes.data[0].embedding

  // Search pgvector
  const { data: chunks, error } = await supabase.rpc('match_document_chunks', {
    query_embedding: embedding,
    match_document_id: documentId,
    match_threshold: threshold,
    match_count: count,
  })

  if (error) {
    console.error('RAG search error:', error)
    return []
  }

  return (chunks ?? []).map((c: { content: string }) => c.content)
}
