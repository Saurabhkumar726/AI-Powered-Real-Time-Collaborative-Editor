// src/app/api/ai/diagram/route.ts
import { openai } from '@ai-sdk/openai'
import { generateText } from 'ai'

export const maxDuration = 30

export async function POST(req: Request) {
  try {
    const { prompt } = await req.json()

    if (!prompt) {
      return new Response('Missing diagram prompt', { status: 400 })
    }

    const { text } = await generateText({
      model: openai('gpt-4o-mini'),
      system: `You are an expert technical diagram architect.
Given the user's description, generate a clean, valid Mermaid.js diagram definition.
Rules:
1. Output ONLY the raw Mermaid diagram code (e.g. starting with "flowchart TD", "sequenceDiagram", "classDiagram", "erDiagram", etc.).
2. Do NOT wrap the output in markdown backticks or fences (NO \`\`\`mermaid or \`\`\`).
3. Ensure syntax is 100% valid Mermaid with properly quoted labels containing special characters, e.g. id["Label (Details)"].
4. Keep the diagram concise, visually clear, and well structured.`,
      prompt: `Create a Mermaid diagram for: ${prompt}`,
    })

    // Clean any stray fences just in case
    const cleanedCode = text
      .replace(/^```(mermaid)?/gm, '')
      .replace(/```$/gm, '')
      .trim()

    return Response.json({ diagram: cleanedCode })
  } catch (error) {
    console.error('Diagram generation error:', error)
    return new Response('Failed to generate diagram', { status: 500 })
  }
}
