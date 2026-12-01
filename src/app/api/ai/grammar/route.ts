// src/app/api/ai/grammar/route.ts
import { NextResponse } from 'next/server'
import { generateText } from 'ai'
import { openai } from '@ai-sdk/openai'

export async function POST(req: Request) {
  try {
    const { textToInspect } = await req.json()

    if (!textToInspect) {
      return NextResponse.json({ error: 'Text required' }, { status: 400 })
    }

    const prompt = `You are a professional editor and copyeditor.
Inspect the following text for spelling errors, grammar mistakes, phrasing ambiguities, or awkward tone.
Provide a list of detected issues with suggested corrections.

Text to inspect:
${textToInspect}

Return ONLY a JSON object in this format:
{
  "issues": [
    {
      "original": "exact word or phrase with issue",
      "suggestion": "corrected replacement",
      "type": "spelling" | "grammar" | "clarity" | "conciseness",
      "reason": "short explanation why"
    }
  ],
  "improvedText": "fully corrected version of the complete text"
}
Return raw JSON only, no markdown code block fences.`

    const { text } = await generateText({
      model: openai('gpt-4o-mini'),
      prompt,
      maxOutputTokens: 1400,
      temperature: 0.2,
    })

    const parsed = JSON.parse(text.trim().replace(/^```json/, '').replace(/```$/, ''))
    return NextResponse.json(parsed)
  } catch (error: any) {
    console.error('AI Grammar error:', error)
    return NextResponse.json({ error: error.message || 'Failed to inspect grammar' }, { status: 500 })
  }
}
