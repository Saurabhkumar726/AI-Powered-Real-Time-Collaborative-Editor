// src/app/api/ai/tone/route.ts
import { openai } from '@ai-sdk/openai'
import { generateText } from 'ai'

export const maxDuration = 30

const PERSONA_PROMPTS: Record<string, string> = {
  executive:
    'Rewrite this into a crisp Executive Briefing for C-suite leaders. Focus strictly on strategic value, financial impact, core metrics, and bottom-line decisions. Use bullet points and high-level clarity.',
  technical:
    'Rewrite this into a rigorous Engineering RFC / Architecture specification. Include design rationale, technical constraints, system tradeoffs, failure modes, and clear component contracts.',
  pitch:
    'Rewrite this into a compelling Investor Pitch. Emphasize product vision, market differentiation, customer value proposition, scalability, and defensibility.',
  casual:
    'Rewrite this into a warm, engaging, and clear Team Update suitable for Slack or quick standup digest. Keep it friendly, collaborative, and action-oriented.',
  academic:
    'Rewrite this into a formal Academic paper tone. Use objective third-person framing, analytical precision, methodological clarity, and elevated academic vocabulary.',
}

export async function POST(req: Request) {
  try {
    const { text, persona } = await req.json()

    if (!text || !persona) {
      return new Response('Missing text or persona', { status: 400 })
    }

    const personaInstruction = PERSONA_PROMPTS[persona] || PERSONA_PROMPTS.executive

    const { text: redraftedText } = await generateText({
      model: openai('gpt-4o-mini'),
      system: `You are an expert document editor and ghostwriter.
${personaInstruction}

RULES:
1. Maintain the underlying facts, numbers, and core intent of the source text.
2. Format cleanly with standard markdown (headers, bolding, bullet points).
3. Output ONLY the redrafted text without conversational filler.`,
      prompt: text,
    })

    return Response.json({ redraftedText: redraftedText.trim() })
  } catch (error) {
    console.error('Tone redraft error:', error)
    return new Response('Redrafting failed', { status: 500 })
  }
}
