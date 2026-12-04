// src/app/api/ai/translate/route.ts
import { NextResponse } from 'next/server'
import { openai } from '@ai-sdk/openai'
import { generateText } from 'ai'
import { checkAndIncrementAiUsage } from '@/lib/ai/usage'

export const maxDuration = 30

export async function POST(req: Request) {
  try {
    const usage = await checkAndIncrementAiUsage()
    if (!usage.allowed) {
      return NextResponse.json(
        { error: usage.errorMessage, code: 'AI_LIMIT_REACHED', upgradeUrl: '/pricing' },
        { status: usage.statusCode || 429 }
      )
    }

    const { text, targetLanguage } = await req.json()

    if (!text || !text.trim()) {
      return NextResponse.json({ error: 'No text provided to translate.' }, { status: 400 })
    }

    if (!targetLanguage || !targetLanguage.trim()) {
      return NextResponse.json({ error: 'Please select a target language.' }, { status: 400 })
    }

    // Truncate to safe token limit (approx 6000 words max per request)
    const textChunk = text.slice(0, 15000)

    const { text: translatedText } = await generateText({
      model: openai('gpt-4o-mini'),
      system: `You are a professional multilingual document and technical translator.
Translate the input text cleanly and accurately into ${targetLanguage}.
CRITICAL RULES:
1. Preserve all markdown structure: headers (#, ##), bullet points (-), numbered lists, bold (**), italic (*), and code blocks (\`\`\`).
2. Do not translate code identifiers, variable names, SQL queries, or technical keywords that should stay in English.
3. If the target language is English and the source is another language, translate to fluent natural English.
4. If the source is already in the target language, polish and clarify the phrasing.
5. Return ONLY the translated content with no intro, preamble, or commentary.`,
      prompt: textChunk,
      maxOutputTokens: 2500,
      temperature: 0.2,
    })

    return NextResponse.json({ translatedText: translatedText.trim() })
  } catch (error: any) {
    console.error('Translation error:', error)
    return NextResponse.json(
      { error: error?.message || 'Failed to communicate with translation service.' },
      { status: 500 }
    )
  }
}
