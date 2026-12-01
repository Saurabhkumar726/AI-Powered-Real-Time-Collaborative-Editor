// src/app/api/ai/code-to-doc/route.ts
import { openai } from '@ai-sdk/openai'
import { generateText } from 'ai'

export const maxDuration = 30

export async function POST(req: Request) {
  try {
    const { code, language } = await req.json()

    if (!code || !code.trim()) {
      return new Response('Missing code content', { status: 400 })
    }

    const { text: docText } = await generateText({
      model: openai('gpt-4o-mini'),
      system: `You are a Principal Staff Software Architect.
Your task is to analyze the provided code/schema (${language || 'auto-detect'}) and generate exhaustive, professional technical documentation.

Structure your markdown output as follows:
## 1. System Overview & Purpose
Concise summary of what this code does and its role in the architecture.

## 2. Key Interfaces & Data Flow
List the primary functions, types, schemas, or components and explain how data flows through them.

## 3. API Contract / Signatures
Document inputs, outputs, parameters, and return types in clean markdown tables.

## 4. Edge Cases & Failure Modes
Highlight critical boundaries, error scenarios, race conditions, or security considerations.

## 5. Algorithmic Complexity & Performance
Estimated time and space complexity with recommendations for scale.

Rules:
- Be clear, rigorous, and technical.
- Use clean Markdown headers and code blocks.
- Do not repeat the full code verbatim, explain and dissect it.`,
      prompt: `Analyze and document this code:\n\n\`\`\`\n${code}\n\`\`\``,
    })

    return Response.json({ docText: docText.trim() })
  } catch (error) {
    console.error('Code-to-doc error:', error)
    return new Response('Failed to generate technical docs', { status: 500 })
  }
}
