// src/lib/ai/embeddings.ts
import { createClient } from '@supabase/supabase-js'
import OpenAI from 'openai'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })

// Split text into chunks of ~500 chars with 100-char overlap
export function chunkText(text: string, chunkSize = 500, overlap = 100): string[] {
  const chunks: string[] = []
  let start = 0
  while (start < text.length) {
    chunks.push(text.slice(start, start + chunkSize))
    start += chunkSize - overlap
  }
  return chunks.filter((c) => c.trim().length > 0)
}

export async function indexDocument(documentId: string, content: string) {
  if (!content.trim()) return

  const chunks = chunkText(content)
  if (chunks.length === 0) return

  // Generate embeddings in batch
  const embeddingRes = await openai.embeddings.create({
    model: 'text-embedding-3-small',
    input: chunks,
  })

  // Upsert all chunks into pgvector
  const rows = chunks.map((chunk, i) => ({
    document_id: documentId,
    chunk_index: i,
    content: chunk,
    embedding: embeddingRes.data[i].embedding,
    updated_at: new Date().toISOString(),
  }))

  const { error } = await supabase
    .from('document_chunks')
    .upsert(rows, { onConflict: 'document_id,chunk_index' })

  if (error) {
    console.error('Error indexing document chunks:', error)
    throw error
  }

  // Remove any stale chunks beyond the new count
  await supabase
    .from('document_chunks')
    .delete()
    .eq('document_id', documentId)
    .gte('chunk_index', chunks.length)
}
