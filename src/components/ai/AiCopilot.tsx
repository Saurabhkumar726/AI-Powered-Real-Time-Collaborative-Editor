// src/components/ai/AiCopilot.tsx
'use client'

import React, { useRef, useEffect, useState } from 'react'
import { Bot, X, Send, Sparkles, AlertCircle, RefreshCw } from 'lucide-react'
import { useEditorStore } from '@/stores/editor.store'
import AiStreamingText from './AiStreamingText'
import { SkeletonText } from '@/components/ui/Skeleton'

interface Message {
  id: string
  role: 'user' | 'assistant' | 'system'
  content: string
}

interface Props {
  documentId: string
  onInsertText?: (text: string) => void
}

export default function AiCopilot({ documentId, onInsertText }: Props) {
  const { isAiPanelOpen, setAiPanelOpen } = useEditorStore()
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const abortControllerRef = useRef<AbortController | null>(null)

  // Auto-scroll on new message
  useEffect(() => {
    if (isAiPanelOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }
  }, [messages, isAiPanelOpen])

  if (!isAiPanelOpen) return null

  const promptSuggestions = [
    'Summarize this document in 3 bullet points.',
    'What are the key action items?',
    'Improve clarity and fix any grammatical issues.',
  ]

  const sendMessage = async (userText: string) => {
    if (!userText.trim() || isLoading) return

    setError(null)
    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: userText,
    }

    const newMessages = [...messages, userMsg]
    setMessages(newMessages)
    setInput('')
    setIsLoading(true)

    // Abort controller for Stop button
    const controller = new AbortController()
    abortControllerRef.current = controller

    try {
      const res = await fetch('/api/ai/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: newMessages,
          documentId,
        }),
        signal: controller.signal,
      })

      if (!res.ok) {
        throw new Error(`Server returned ${res.status}: ${res.statusText}`)
      }

      const reader = res.body?.getReader()
      if (!reader) throw new Error('No readable stream received')

      const decoder = new TextDecoder()
      let assistantText = ''
      const assistantId = (Date.now() + 1).toString()

      // Initial assistant message placeholder
      setMessages((prev) => [
        ...prev,
        { id: assistantId, role: 'assistant', content: '' },
      ])

      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        const chunk = decoder.decode(value, { stream: true })
        assistantText += chunk

        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantId ? { ...m, content: assistantText } : m
          )
        )
      }
    } catch (err: any) {
      if (err.name !== 'AbortError') {
        console.error('Chat error:', err)
        setError(err.message || 'Something went wrong. Please check your setup.')
      }
    } finally {
      setIsLoading(false)
      abortControllerRef.current = null
    }
  }

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    sendMessage(input)
  }

  const stopGeneration = () => {
    abortControllerRef.current?.abort()
    setIsLoading(false)
  }

  return (
    <div className="fixed inset-y-0 right-0 w-96 bg-white border-l border-gray-200 shadow-2xl flex flex-col z-30 animate-in slide-in-from-right duration-200">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-100 bg-violet-50/70">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-violet-600 flex items-center justify-center text-white">
            <Bot className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-semibold text-gray-800 text-sm">AI Copilot</h3>
            <p className="text-[10px] text-violet-600 font-medium">Grounded RAG (pgvector)</p>
          </div>
        </div>
        <button
          onClick={() => setAiPanelOpen(false)}
          className="text-gray-400 hover:text-gray-600 p-1 rounded-md transition"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 ? (
          <div className="text-center py-8">
            <div className="w-12 h-12 bg-violet-100 rounded-2xl flex items-center justify-center mx-auto mb-3 text-violet-600">
              <Sparkles className="w-6 h-6" />
            </div>
            <h4 className="font-semibold text-gray-800 text-sm mb-1">
              Ask about your document
            </h4>
            <p className="text-xs text-gray-400 mb-4 px-2">
              The AI answers questions grounded exclusively in your document&apos;s indexed content.
            </p>

            <div className="space-y-1.5 text-left">
              <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider px-1">
                Suggested questions:
              </p>
              {promptSuggestions.map((suggestion, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => sendMessage(suggestion)}
                  className="w-full text-left p-2.5 rounded-lg border border-gray-100 bg-gray-50/60 hover:bg-violet-50/60 hover:border-violet-200 text-xs text-gray-700 transition"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((m, index) => {
            const isUser = m.role === 'user'
            const isLastMessage = index === messages.length - 1

            return (
              <div
                key={m.id}
                className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm ${
                    isUser
                      ? 'bg-violet-600 text-white rounded-br-xs shadow-xs'
                      : 'bg-gray-100 text-gray-800 rounded-bl-xs border border-gray-100'
                  }`}
                >
                  {isUser ? (
                    <p className="whitespace-pre-wrap">{m.content}</p>
                  ) : (
                    <>
                      <AiStreamingText
                        content={m.content}
                        isStreaming={isLoading && isLastMessage}
                      />
                      {onInsertText && m.content && !isLoading && (
                        <button
                          type="button"
                          onClick={() => onInsertText(m.content)}
                          className="mt-2 text-[11px] font-medium text-violet-600 hover:text-violet-700 hover:underline flex items-center gap-1"
                        >
                          Insert into document
                        </button>
                      )}
                    </>
                  )}
                </div>
              </div>
            )
          })
        )}

        {isLoading && messages[messages.length - 1]?.role === 'user' && (
          <div className="flex justify-start" role="status" aria-live="polite">
            <div className="w-[82%] bg-gray-100 dark:bg-gray-800 rounded-2xl px-4 py-3 text-xs text-gray-500 dark:text-gray-400 rounded-bl-xs space-y-2">
              <div className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 bg-violet-600 rounded-full animate-bounce" />
                <span className="w-1.5 h-1.5 bg-violet-600 rounded-full animate-bounce [animation-delay:0.2s]" />
                <span className="w-1.5 h-1.5 bg-violet-600 rounded-full animate-bounce [animation-delay:0.4s]" />
                <span>AI is thinking...</span>
              </div>
              <SkeletonText className="w-full h-2.5" />
              <SkeletonText className="w-4/5 h-2.5" />
            </div>
          </div>
        )}

        {error && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-600 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="font-semibold">Failed to get response</p>
              <p className="mt-0.5 text-red-500">{error}</p>
              <button
                type="button"
                onClick={() => {
                  const lastUser = [...messages].reverse().find((m) => m.role === 'user')
                  if (lastUser) sendMessage(lastUser.content)
                }}
                className="mt-2 inline-flex items-center gap-1 text-[11px] text-red-700 font-medium hover:underline"
              >
                <RefreshCw className="w-3 h-3" /> Retry
              </button>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <form onSubmit={handleFormSubmit} className="p-3 border-t border-gray-100 bg-white">
        <div className="flex items-center gap-2 border border-gray-200 rounded-xl p-1.5 focus-within:ring-2 focus-within:ring-violet-500/20 focus-within:border-violet-500 transition">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about this document..."
            disabled={isLoading}
            className="flex-1 bg-transparent px-2 py-1 text-xs focus:outline-hidden disabled:opacity-50"
          />
          {isLoading ? (
            <button
              type="button"
              onClick={stopGeneration}
              className="p-1.5 bg-gray-200 hover:bg-gray-300 text-gray-700 rounded-lg text-xs font-medium transition"
              title="Stop generation"
            >
              Stop
            </button>
          ) : (
            <button
              type="submit"
              disabled={!input.trim()}
              className="p-1.5 bg-violet-600 hover:bg-violet-700 text-white rounded-lg transition disabled:opacity-40 disabled:hover:bg-violet-600 shadow-xs"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </form>
    </div>
  )
}
