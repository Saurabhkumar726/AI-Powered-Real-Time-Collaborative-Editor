// src/components/editor/TranslationModal.tsx
'use client'

import React, { useState } from 'react'
import type { Editor } from '@tiptap/react'
import { Languages, X, Loader2, ArrowRight, Check, AlertCircle, Copy } from 'lucide-react'

interface Props {
  editor: Editor | null
  isOpen: boolean
  onClose: () => void
  currentContent?: string
}

export const LANGUAGES = [
  { code: 'en', name: 'English (US / UK)' },
  { code: 'hi', name: 'Hindi (हिन्दी)' },
  { code: 'es', name: 'Spanish (Español)' },
  { code: 'fr', name: 'French (Français)' },
  { code: 'de', name: 'German (Deutsch)' },
  { code: 'ja', name: 'Japanese (日本語)' },
  { code: 'zh', name: 'Chinese (Simplified - 简体中文)' },
  { code: 'zh-TW', name: 'Chinese (Traditional - 繁體中文)' },
  { code: 'pt', name: 'Portuguese (Português)' },
  { code: 'it', name: 'Italian (Italiano)' },
  { code: 'ar', name: 'Arabic (العربية)' },
  { code: 'ru', name: 'Russian (Русский)' },
  { code: 'ko', name: 'Korean (한국어)' },
  { code: 'bn', name: 'Bengali (বাংলা)' },
  { code: 'te', name: 'Telugu (తెలుగు)' },
  { code: 'mr', name: 'Marathi (मराठी)' },
  { code: 'ta', name: 'Tamil (தமிழ்)' },
  { code: 'gu', name: 'Gujarati (ગુજરાતી)' },
  { code: 'kn', name: 'Kannada (ಕನ್ನಡ)' },
  { code: 'ur', name: 'Urdu (اردو)' },
  { code: 'nl', name: 'Dutch (Nederlands)' },
  { code: 'tr', name: 'Turkish (Türkçe)' },
  { code: 'pl', name: 'Polish (Polski)' },
  { code: 'id', name: 'Indonesian (Bahasa Indonesia)' },
  { code: 'vi', name: 'Vietnamese (Tiếng Việt)' },
  { code: 'th', name: 'Thai (ไทย)' },
  { code: 'el', name: 'Greek (Ελληνικά)' },
  { code: 'he', name: 'Hebrew (עברית)' },
  { code: 'sv', name: 'Swedish (Svenska)' },
]

export default function TranslationModal({ editor, isOpen, onClose, currentContent = '' }: Props) {
  const [targetLanguage, setTargetLanguage] = useState(LANGUAGES[0].name)
  const [translatedText, setTranslatedText] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [applied, setApplied] = useState(false)
  const [copied, setCopied] = useState(false)

  if (!isOpen) return null

  // Resolve source text from selection or document body
  const getSourceText = () => {
    if (!editor) return currentContent || ''
    const { from, to } = editor.state.selection
    if (from !== to) {
      const selected = editor.state.doc.textBetween(from, to, ' ')
      if (selected.trim()) return selected.trim()
    }
    const fullText = editor.getText()
    return fullText.trim() || currentContent.trim()
  }

  const handleTranslate = async () => {
    setLoading(true)
    setError('')
    setApplied(false)

    const textToTranslate = getSourceText()

    if (!textToTranslate) {
      setError('Document is empty. Please enter or select text before translating.')
      setLoading(false)
      return
    }

    try {
      const res = await fetch('/api/ai/translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: textToTranslate,
          targetLanguage,
        }),
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.error || 'Translation request failed.')
      }

      if (data.translatedText) {
        setTranslatedText(data.translatedText)
      } else {
        throw new Error('No translated text returned.')
      }
    } catch (err: any) {
      console.error('Translation error:', err)
      setError(err.message || 'Translation failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleApply = () => {
    if (!editor || !translatedText) return

    const { from, to } = editor.state.selection
    if (from !== to) {
      editor.commands.insertContent(translatedText)
    } else {
      editor.commands.insertContent(`\n\n---\n### 🌐 Translated (${targetLanguage})\n${translatedText}\n\n`)
    }
    setApplied(true)
    setTimeout(() => {
      onClose()
    }, 1200)
  }

  const handleCopy = () => {
    if (!translatedText) return
    navigator.clipboard.writeText(translatedText)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl shadow-2xl w-full max-w-lg p-6 animate-in fade-in zoom-in-95 duration-150">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-violet-100 dark:bg-violet-950/60 flex items-center justify-center">
              <Languages className="w-4 h-4 text-violet-600 dark:text-violet-400" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-gray-900 dark:text-gray-100">
                AI Document Translator
              </h2>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Translate selection or entire document into 25+ languages
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800/60 text-xs text-red-600 dark:text-red-300 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
            <div className="flex-1">
              <span className="font-semibold block mb-0.5">Translation Notice</span>
              <span>{error}</span>
            </div>
          </div>
        )}

        <div className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
              Select Target Language ({LANGUAGES.length} supported):
            </label>
            <select
              value={targetLanguage}
              onChange={(e) => setTargetLanguage(e.target.value)}
              className="w-full text-xs border border-gray-200 dark:border-gray-700 rounded-xl px-3 py-2 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:outline-hidden focus:ring-2 focus:ring-violet-500"
            >
              {LANGUAGES.map((lang) => (
                <option key={lang.code} value={lang.name}>
                  {lang.name}
                </option>
              ))}
            </select>
          </div>

          <button
            onClick={handleTranslate}
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs font-semibold text-white bg-violet-600 hover:bg-violet-700 disabled:opacity-50 transition shadow-xs"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Translating document...</span>
              </>
            ) : (
              <>
                <Languages className="w-4 h-4" />
                <span>Translate Now</span>
              </>
            )}
          </button>

          {translatedText && (
            <div className="space-y-3 pt-3 border-t border-gray-100 dark:border-gray-800">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-gray-700 dark:text-gray-300">
                  Translation Preview ({targetLanguage}):
                </span>
                <button
                  onClick={handleCopy}
                  className="flex items-center gap-1 text-[11px] text-violet-600 dark:text-violet-400 hover:underline"
                >
                  {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'Copied' : 'Copy'}</span>
                </button>
              </div>

              <div className="p-3 bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 rounded-xl max-h-48 overflow-y-auto text-xs font-sans whitespace-pre-wrap text-gray-800 dark:text-gray-200">
                {translatedText}
              </div>

              <button
                onClick={handleApply}
                disabled={applied}
                className="w-full flex items-center justify-center gap-2 py-2 px-4 rounded-xl text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 transition shadow-xs"
              >
                {applied ? (
                  <>
                    <Check className="w-4 h-4" />
                    <span>Inserted into Document!</span>
                  </>
                ) : (
                  <>
                    <ArrowRight className="w-4 h-4" />
                    <span>Insert into Document</span>
                  </>
                )}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
