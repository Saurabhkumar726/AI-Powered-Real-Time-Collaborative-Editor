// src/app/api/ai/action-items/route.ts
import { NextResponse } from 'next/server'
import { generateText } from 'ai'
import { openai } from '@ai-sdk/openai'

export async function POST(req: Request) {
  try {
    const { content } = await req.json()

    if (!content) {
      return NextResponse.json({ error: 'Content required' }, { status: 400 })
    }

    const prompt = `You are an executive project manager.
Analyze the following document/notes and extract all actionable tasks, action items, assignees, and deadlines.
Format them as a clean Markdown checklist using \`- [ ]\` checkboxes, with optional bold tags like **[Owner]** or **(Due: Date)**.

Document Content:
${content}

If no clear action items exist, synthesize the logical next engineering steps based on what is discussed.
Return only the markdown list without code block fences.`

    const { text } = await generateText({
      model: openai('gpt-4o-mini'),
      prompt,
      maxOutputTokens: 1000,
      temperature: 0.2,
    })

    return NextResponse.json({ actionItems: text })
  } catch (error: any) {
    console.error('AI Action Items error:', error)
    return NextResponse.json({ error: error.message || 'Failed to extract action items' }, { status: 500 })
  }
}
