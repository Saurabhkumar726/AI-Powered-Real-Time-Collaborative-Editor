// src/app/api/ai/regex/route.ts
import { NextResponse } from 'next/server'
import { generateText } from 'ai'
import { openai } from '@ai-sdk/openai'

export async function POST(req: Request) {
  try {
    const { promptText } = await req.json()

    if (!promptText) {
      return NextResponse.json({ error: 'Prompt required' }, { status: 400 })
    }

    const prompt = `You are a regex and computer science compiler expert.
Create a regular expression based on this natural language request:
"${promptText}"

Respond ONLY with a valid JSON object matching this schema:
{
  "pattern": "the regex pattern string without slashes or flags",
  "flags": "flags e.g. 'g', 'i', 'm'",
  "explanation": "Clear 2-sentence explanation of how the pattern works",
  "examples": {
    "matching": ["valid example 1", "valid example 2"],
    "nonMatching": ["invalid example 1", "invalid example 2"]
  }
}
Return only raw JSON, no markdown formatting.`

    const { text } = await generateText({
      model: openai('gpt-4o-mini'),
      prompt,
      maxOutputTokens: 600,
      temperature: 0.1,
    })

    const parsed = JSON.parse(text.trim().replace(/^```json/, '').replace(/```$/, ''))
    return NextResponse.json(parsed)
  } catch (error: any) {
    console.error('AI Regex error:', error)
    return NextResponse.json({ error: error.message || 'Failed to generate regex' }, { status: 500 })
  }
}
