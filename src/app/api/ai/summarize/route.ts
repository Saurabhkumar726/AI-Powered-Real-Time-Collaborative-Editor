// src/app/api/ai/summarize/route.ts
import { openai } from '@ai-sdk/openai'
import { generateText } from 'ai'

export const maxDuration = 30

export async function POST(req: Request) {
  try {
    const { text } = await req.json()

    if (!text || !text.trim()) {
      return new Response('Missing document text', { status: 400 })
    }

    const { text: summary } = await generateText({
      model: openai('gpt-4o-mini'),
      system: `You are an executive document summarizer.
Produce a clean, crisp "TL;DR & Executive Summary" formatted as:
> **💡 TL;DR**: One-sentence core summary.
> 
> **Key Takeaways:**
> - Point 1
> - Point 2
> - Point 3
> 
> **Next Steps / Decisions:**
> - Action 1

Rules:
1. Keep it concise, punchy, and formatted with blockquotes.
2. Return ONLY the markdown blockquote block.`,
      prompt: text,
    })

    return Response.json({ summary: summary.trim() })
  } catch (error) {
    console.error('Summary error:', error)
    return new Response('Summary failed', { status: 500 })
  }
}
