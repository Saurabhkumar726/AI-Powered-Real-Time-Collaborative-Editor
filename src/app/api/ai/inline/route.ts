// src/app/api/ai/inline/route.ts
import { openai } from '@ai-sdk/openai'
import { streamText } from 'ai'
import { checkAndIncrementAiUsage } from '@/lib/ai/usage'

export const maxDuration = 30

export async function POST(req: Request) {
  try {
    const usage = await checkAndIncrementAiUsage()
    if (!usage.allowed) {
      return Response.json(
        { error: usage.errorMessage, code: 'AI_LIMIT_REACHED', upgradeUrl: '/pricing' },
        { status: usage.statusCode || 429 }
      )
    }

    const { action, text, customPrompt } = await req.json()

    let prompt = ''
    switch (action) {
      case 'continue':
        prompt = `Continue writing smoothly and naturally from where this text leaves off. Provide 2-3 paragraphs of high-quality continuation:\n\n"${text}"`
        break
      case 'summarize':
        prompt = `Summarize the following text into concise, high-impact bullet points:\n\n"${text}"`
        break
      case 'fix-grammar':
        prompt = `Fix all spelling, punctuation, and grammatical mistakes in the following text while preserving its tone and meaning. Output ONLY the corrected text:\n\n"${text}"`
        break
      case 'improve-writing':
        prompt = `Rewrite and polish the following text to make it more compelling, clear, and professional:\n\n"${text}"`
        break
      case 'make-shorter':
        prompt = `Condense and tighten the following text without losing key information:\n\n"${text}"`
        break
      case 'custom':
        prompt = `${customPrompt}:\n\n"${text}"`
        break
      default:
        prompt = customPrompt || `Improve this text:\n\n"${text}"`
    }

    const result = streamText({
      model: openai('gpt-4o-mini'),
      system: `You are an elite Notion-style inline AI writing copilot embedded in DevCollab editor.
Output clean text directly suitable for inserting into a rich-text document without conversational filler or introductory preamble.`,
      prompt,
    })

    return result.toTextStreamResponse()
  } catch (error) {
    console.error('Inline AI route error:', error)
    return new Response('Failed to generate inline AI response', { status: 500 })
  }
}
