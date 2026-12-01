// src/components/editor/DataTableModal.tsx
'use client'

import React, { useState } from 'react'
import type { Editor } from '@tiptap/react'
import {
  Table as TableIcon,
  X,
  FileSpreadsheet,
  Plus,
  Trash2,
} from 'lucide-react'

interface Props {
  editor: Editor | null
  isOpen: boolean
  onClose: () => void
}

export default function DataTableModal({ editor, isOpen, onClose }: Props) {
  const [rawCsv, setRawCsv] = useState(
    'Name,Role,Status,Latency\nAuth Gateway,Service,Operational,42ms\nSupabase PG,Database,Healthy,18ms\nVector Search,AI Cluster,Operational,120ms'
  )
  const [parsed, setParsed] = useState<string[][]>([])

  if (!isOpen) return null

  const handleParse = () => {
    const lines = rawCsv.trim().split('\n')
    const grid = lines.map((l) => l.split(',').map((c) => c.trim()))
    setParsed(grid)
  }

  const handleInsert = () => {
    if (!editor) return
    const lines = rawCsv.trim().split('\n')
    if (lines.length === 0) return

    // Convert CSV to Markdown Table
    const headers = lines[0].split(',').map((h) => h.trim())
    const separator = headers.map(() => '---').join(' | ')
    const rows = lines
      .slice(1)
      .map((line) => line.split(',').map((c) => c.trim()).join(' | '))

    const mdTable = `| ${headers.join(' | ')} |\n| ${separator} |\n` + rows.map((r) => `| ${r} |`).join('\n')

    editor.chain().focus().insertContent(`\n\n${mdTable}\n\n`).run()
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
      <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[85vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 dark:border-gray-800">
          <div className="flex items-center gap-2 text-violet-600 dark:text-violet-400">
            <FileSpreadsheet className="w-5 h-5" />
            <h2 className="text-base font-semibold text-gray-900 dark:text-gray-100">
              CSV & JSON Data Table Builder
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-4 overflow-y-auto flex-1 text-xs">
          <div>
            <label className="block font-semibold text-gray-700 dark:text-gray-200 mb-1">
              Paste Raw CSV or Comma-Separated Data:
            </label>
            <textarea
              rows={5}
              value={rawCsv}
              onChange={(e) => setRawCsv(e.target.value)}
              className="w-full p-3 font-mono border border-gray-200 dark:border-gray-700 rounded-xl bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:outline-hidden focus:ring-2 focus:ring-violet-500"
            />
          </div>

          <div className="flex justify-end">
            <button
              onClick={handleParse}
              className="px-3 py-1.5 font-semibold text-gray-700 dark:text-gray-200 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 rounded-lg transition"
            >
              Preview Table
            </button>
          </div>

          {parsed.length > 0 && (
            <div className="space-y-2 border-t border-gray-100 dark:border-gray-800 pt-3">
              <span className="font-semibold text-gray-700 dark:text-gray-200">
                Interactive Grid Preview ({parsed.length - 1} rows)
              </span>
              <div className="overflow-x-auto border border-gray-200 dark:border-gray-800 rounded-xl">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-gray-100 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
                      {parsed[0].map((h, i) => (
                        <th key={i} className="p-2.5 font-semibold text-gray-800 dark:text-gray-200">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {parsed.slice(1).map((row, rIdx) => (
                      <tr
                        key={rIdx}
                        className="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/40"
                      >
                        {row.map((c, cIdx) => (
                          <td key={cIdx} className="p-2.5 text-gray-700 dark:text-gray-300">
                            {c}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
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
            className="flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold text-white bg-violet-600 hover:bg-violet-700 rounded-lg shadow-xs transition"
          >
            <TableIcon className="w-3.5 h-3.5" />
            Insert Table into Document
          </button>
        </div>
      </div>
    </div>
  )
}
