// src/components/ai/AiStreamingText.tsx
'use client'

import React from 'react'

interface Props {
  content: string
  isStreaming?: boolean
}

export default function AiStreamingText({ content, isStreaming = false }: Props) {
  // Simple rendering of text with code block highlighting and paragraphs
  const paragraphs = content.split('\n\n')

  return (
    <div className="space-y-2 text-sm leading-relaxed text-gray-800">
      {paragraphs.map((p, idx) => {
        if (p.startsWith('```') && p.endsWith('```')) {
          const lines = p.slice(3, -3).trim().split('\n')
          const lang = lines[0]?.match(/^[a-zA-Z0-9_-]+$/) ? lines[0] : ''
          const code = lang ? lines.slice(1).join('\n') : lines.join('\n')

          return (
            <div key={idx} className="my-2 rounded-lg bg-gray-900 text-gray-100 overflow-hidden font-mono text-xs">
              {lang && (
                <div className="bg-gray-800 px-3 py-1 text-[10px] text-gray-400 font-semibold uppercase tracking-wider">
                  {lang}
                </div>
              )}
              <pre className="p-3 overflow-x-auto">
                <code>{code}</code>
              </pre>
            </div>
          )
        }

        return (
          <p key={idx} className="whitespace-pre-wrap">
            {p}
          </p>
        )
      })}
      {isStreaming && (
        <span className="inline-block w-1.5 h-3.5 bg-violet-600 animate-pulse ml-0.5 align-middle" />
      )}
    </div>
  )
}
