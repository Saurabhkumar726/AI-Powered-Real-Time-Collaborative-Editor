// src/components/editor/CodeRunnerModal.tsx
'use client'

import React, { useState } from 'react'
import type { Editor } from '@tiptap/react'
import {
  Terminal,
  X,
  Play,
  RotateCcw,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react'

interface Props {
  editor: Editor | null
  isOpen: boolean
  onClose: () => void
}

export default function CodeRunnerModal({ editor, isOpen, onClose }: Props) {
  const [code, setCode] = useState(
    `// Interactive JS/TS Sandbox
const items = ['Next.js 16', 'TipTap CRDT', 'Supabase Vector', 'Tailwind v4'];
const transformed = items.map((item, idx) => ({ id: idx + 1, name: item }));

console.log('Processed System Architecture:');
console.table(transformed);

const sum = [10, 25, 45, 120].reduce((a, b) => a + b, 0);
console.log('Telemetry Sum Total:', sum);`
  )
  const [output, setOutput] = useState<string[]>([])
  const [isRunning, setIsRunning] = useState(false)

  if (!isOpen) return null

  const handleRun = () => {
    setIsRunning(true)
    const logs: string[] = []

    const customConsole = {
      log: (...args: any[]) => {
        logs.push(args.map((a) => (typeof a === 'object' ? JSON.stringify(a, null, 2) : String(a))).join(' '))
      },
      table: (data: any) => {
        logs.push(`[TABLE]: ${JSON.stringify(data, null, 2)}`)
      },
      error: (...args: any[]) => {
        logs.push(`[ERROR]: ${args.join(' ')}`)
      },
      warn: (...args: any[]) => {
        logs.push(`[WARN]: ${args.join(' ')}`)
      },
    }

    try {
      // Sandboxed function execution with overridden console
      const runFn = new Function('console', code)
      runFn(customConsole)
      if (logs.length === 0) logs.push('(Code executed successfully with no console output)')
      setOutput(logs)
    } catch (err: any) {
      setOutput([`Runtime Error: ${err.message}`])
    } finally {
      setIsRunning(false)
    }
  }

  const handleInsert = () => {
    if (!editor || !code) return
    const block = `\`\`\`javascript\n${code}\n\`\`\`\n\n> **Output Logs:**\n\`\`\`\n${output.join('\n')}\n\`\`\``
    editor.chain().focus().insertContent(`\n\n${block}\n\n`).run()
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
      <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[85vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 dark:border-gray-800">
          <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400">
            <Terminal className="w-5 h-5" />
            <h2 className="text-base font-semibold text-gray-900 dark:text-gray-100">
              Interactive Code Runner Sandbox
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Editor Body */}
        <div className="p-6 space-y-4 overflow-y-auto flex-1 text-xs">
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="font-semibold text-gray-700 dark:text-gray-200">
                JavaScript / TypeScript Code:
              </label>
              <button
                onClick={handleRun}
                disabled={isRunning}
                className="flex items-center gap-1.5 px-3 py-1 font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg shadow-xs transition"
              >
                <Play className="w-3 h-3" />
                Run Code
              </button>
            </div>
            <textarea
              rows={8}
              value={code}
              onChange={(e) => setCode(e.target.value)}
              className="w-full p-3 font-mono border border-gray-200 dark:border-gray-700 rounded-xl bg-gray-950 text-emerald-400 focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          {/* Console Output */}
          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-gray-700 dark:text-gray-200">
                Console Output:
              </span>
              {output.length > 0 && (
                <button
                  onClick={() => setOutput([])}
                  className="text-[11px] text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
                >
                  Clear Logs
                </button>
              )}
            </div>
            <div className="p-3 bg-gray-950 border border-gray-800 rounded-xl font-mono text-[11px] text-gray-200 min-h-[90px] max-h-48 overflow-y-auto whitespace-pre-wrap">
              {output.length > 0 ? output.join('\n') : '(Click "Run Code" to execute snippet)'}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-2 px-6 py-3 border-t border-gray-100 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-800/50">
          <button
            onClick={onClose}
            className="px-4 py-1.5 text-xs font-medium text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg"
          >
            Cancel
          </button>
          <button
            onClick={handleInsert}
            className="px-4 py-1.5 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg shadow-xs transition"
          >
            Insert Code & Output into Document
          </button>
        </div>
      </div>
    </div>
  )
}
