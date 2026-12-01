// src/app/api/ai/changelog/route.ts
import { NextResponse } from 'next/server'
import { generateText } from 'ai'
import { openai } from '@ai-sdk/openai'

export async function POST(req: Request) {
  try {
    const { currentContent, previousContent, versionTag } = await req.json()

    if (!currentContent) {
      return NextResponse.json({ error: 'Content required' }, { status: 400 })
    }

    const prompt = `You are an expert technical product manager and release engineer.
Generate a structured, professional release changelog formatted in GitHub Flavored Markdown based on the changes between the previous version and the current version of the document.

Version Tag: ${versionTag || 'v1.0.0'}

Previous Version Content:
${previousContent || '(Initial document version)'}

Current Version Content:
${currentContent}

Format output with:
### 🚀 Release Notes - [Version Tag]
#### 🌟 New Features & Enhancements
- Bullet points
#### 🛠 Bug Fixes & Refactoring
- Bullet points
#### ⚠️ Breaking Changes & Deprecations (if any)
- Bullet points
#### 📝 Summary
Brief 2-sentence executive summary.

Do not wrap in extra markdown fences like \`\`\`markdown, return standard clean markdown.`

    const { text } = await generateText({
      model: openai('gpt-4o-mini'),
      prompt,
      maxOutputTokens: 1200,
      temperature: 0.3,
    })

    return NextResponse.json({ changelog: text })
  } catch (error: any) {
    console.error('AI Changelog error:', error)
    return NextResponse.json({ error: error.message || 'Failed to generate changelog' }, { status: 500 })
  }
}
