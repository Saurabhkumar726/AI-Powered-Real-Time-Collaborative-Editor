// src/components/workspace/QuickScratchpad.tsx
'use client'

import React, { useState, useEffect, useRef } from 'react'
import {
  StickyNote,
  X,
  Copy,
  Check,
  Trash2,
  Maximize2,
  Minimize2,
  GripHorizontal,
} from 'lucide-react'

export default function QuickScratchpad() {
  const [isOpen, setIsOpen] = useState(false)
  const [content, setContent] = useState('')
  const [copied, setCopied] = useState(false)
  const [isExpanded, setIsExpanded] = useState(false)

  // Floating coordinates for the opened window
  const [position, setPosition] = useState<{ x: number; y: number } | null>(null)
  const isDraggingWindowRef = useRef(false)
  const dragWindowOffsetRef = useRef({ x: 0, y: 0 })
  const windowRef = useRef<HTMLDivElement>(null)

  // Floating coordinates for the trigger button pill
  const [pillPos, setPillPos] = useState<{ x: number; y: number } | null>(null)
  const isDraggingPillRef = useRef(false)
  const pillOffsetRef = useRef({ x: 0, y: 0 })
  const pillRef = useRef<HTMLButtonElement>(null)
  const hasMovedPillRef = useRef(false)

  // Load from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('devcollab-quick-scratchpad')
    if (saved) setContent(saved)

    const savedPos = localStorage.getItem('devcollab-scratchpad-pos')
    if (savedPos) {
      try {
        const parsed = JSON.parse(savedPos)
        if (typeof parsed.x === 'number' && typeof parsed.y === 'number') {
          setPosition(parsed)
        }
      } catch {}
    }

    const savedPillPos = localStorage.getItem('devcollab-scratchpad-pill-pos')
    if (savedPillPos) {
      try {
        const parsed = JSON.parse(savedPillPos)
        if (typeof parsed.x === 'number' && typeof parsed.y === 'number') {
          setPillPos(parsed)
        }
      } catch {}
    }
  }, [])

  // Auto-save content
  const handleChange = (val: string) => {
    setContent(val)
    localStorage.setItem('devcollab-quick-scratchpad', val)
  }

  // Keyboard shortcut Alt+S
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.altKey && (e.key === 's' || e.key === 'S')) {
        e.preventDefault()
        setIsOpen((prev) => !prev)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  // Dragging event listeners for both window and button pill
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      // 1. Dragging window
      if (isDraggingWindowRef.current) {
        const newX = Math.max(10, Math.min(window.innerWidth - 340, e.clientX - dragWindowOffsetRef.current.x))
        const newY = Math.max(10, Math.min(window.innerHeight - 200, e.clientY - dragWindowOffsetRef.current.y))

        const newPos = { x: newX, y: newY }
        setPosition(newPos)
        localStorage.setItem('devcollab-scratchpad-pos', JSON.stringify(newPos))
      }

      // 2. Dragging pill button
      if (isDraggingPillRef.current) {
        hasMovedPillRef.current = true
        const newX = Math.max(10, Math.min(window.innerWidth - 140, e.clientX - pillOffsetRef.current.x))
        const newY = Math.max(10, Math.min(window.innerHeight - 50, e.clientY - pillOffsetRef.current.y))

        const newPill = { x: newX, y: newY }
        setPillPos(newPill)
        localStorage.setItem('devcollab-scratchpad-pill-pos', JSON.stringify(newPill))
      }
    }

    const handleMouseUp = () => {
      isDraggingWindowRef.current = false
      setTimeout(() => {
        isDraggingPillRef.current = false
      }, 50)
    }

    window.addEventListener('mousemove', handleMouseMove)
    window.addEventListener('mouseup', handleMouseUp)
    return () => {
      window.removeEventListener('mousemove', handleMouseMove)
      window.removeEventListener('mouseup', handleMouseUp)
    }
  }, [])

  const handleWindowMouseDown = (e: React.MouseEvent) => {
    if (!windowRef.current) return
    isDraggingWindowRef.current = true
    const rect = windowRef.current.getBoundingClientRect()
    dragWindowOffsetRef.current = {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    }
  }

  const handlePillMouseDown = (e: React.MouseEvent) => {
    if (!pillRef.current) return
    isDraggingPillRef.current = true
    hasMovedPillRef.current = false
    const rect = pillRef.current.getBoundingClientRect()
    pillOffsetRef.current = {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    }
  }

  const handlePillClick = () => {
    if (hasMovedPillRef.current) {
      hasMovedPillRef.current = false
      return
    }
    setIsOpen(!isOpen)
  }

  const handleCopy = () => {
    navigator.clipboard.writeText(content)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleClear = () => {
    if (confirm('Clear scratchpad notes?')) {
      setContent('')
      localStorage.removeItem('devcollab-quick-scratchpad')
    }
  }

  // Calculate position styles
  const positionStyles: React.CSSProperties = position
    ? {
        left: `${position.x}px`,
        top: `${position.y}px`,
        bottom: 'auto',
        right: 'auto',
      }
    : {
        bottom: isExpanded ? '24px' : '80px',
        right: '24px',
      }

  const pillStyles: React.CSSProperties = pillPos
    ? {
        left: `${pillPos.x}px`,
        top: `${pillPos.y}px`,
        bottom: 'auto',
        right: 'auto',
      }
    : {
        bottom: '24px',
        right: '24px',
      }

  return (
    <>
      {/* Freely Draggable Floating Trigger Pill */}
      <button
        ref={pillRef}
        style={pillStyles}
        onMouseDown={handlePillMouseDown}
        onClick={handlePillClick}
        title="Quick Scratchpad (Click to toggle, Drag to move)"
        className="no-print fixed z-40 flex items-center gap-2 bg-gray-900 dark:bg-gray-100 hover:bg-black dark:hover:bg-white text-white dark:text-gray-900 px-3.5 py-2.5 rounded-full shadow-lg hover:shadow-xl transition-shadow duration-150 border border-gray-700/50 dark:border-gray-200 cursor-grab active:cursor-grabbing select-none group"
      >
        <StickyNote className="w-4 h-4 text-amber-400 group-hover:rotate-12 transition-transform" />
        <span className="text-xs font-semibold">Scratchpad</span>
        <kbd className="hidden sm:inline text-[10px] bg-gray-800 dark:bg-gray-200 text-gray-300 dark:text-gray-700 px-1.5 py-0.5 rounded font-mono">
          Alt+S
        </kbd>
      </button>

      {/* Freely Draggable Floating Scratchpad Window */}
      {isOpen && (
        <div
          ref={windowRef}
          style={positionStyles}
          className={`no-print fixed z-50 bg-white dark:bg-gray-900 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-800 flex flex-col overflow-hidden animate-in fade-in duration-150 ${
            isExpanded
              ? 'w-[90vw] md:w-[600px] h-[550px]'
              : 'w-80 md:w-96 h-96'
          }`}
        >
          {/* Draggable Header */}
          <div
            onMouseDown={handleWindowMouseDown}
            className="flex items-center justify-between px-3.5 py-2.5 bg-amber-50/70 dark:bg-amber-950/30 border-b border-amber-100/80 dark:border-amber-900/50 cursor-grab active:cursor-grabbing select-none"
            title="Click and drag anywhere to move"
          >
            <div className="flex items-center gap-2">
              <GripHorizontal className="w-3.5 h-3.5 text-gray-400 dark:text-gray-500" />
              <StickyNote className="w-4 h-4 text-amber-500" />
              <span className="text-xs font-bold text-gray-800 dark:text-gray-200">Scratchpad</span>
              <span className="text-[10px] text-gray-400 hidden sm:inline">(Draggable)</span>
            </div>
            <div className="flex items-center gap-1" onMouseDown={(e) => e.stopPropagation()}>
              <button
                onClick={handleCopy}
                title="Copy all notes"
                className="p-1 rounded-md text-gray-500 hover:text-gray-800 dark:hover:text-gray-200 hover:bg-amber-100/50 dark:hover:bg-amber-900/40 transition"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
              <button
                onClick={handleClear}
                title="Clear notes"
                className="p-1 rounded-md text-gray-500 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 transition"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => setIsExpanded(!isExpanded)}
                title={isExpanded ? 'Minimize' : 'Expand'}
                className="p-1 rounded-md text-gray-500 hover:text-gray-800 dark:hover:text-gray-200 transition"
              >
                {isExpanded ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
              </button>
              <button
                onClick={() => setIsOpen(false)}
                className="p-1 rounded-md text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Notes Area */}
          <textarea
            value={content}
            onChange={(e) => handleChange(e.target.value)}
            placeholder="Jot down quick thoughts, ideas, temporary code snippets, or to-dos... (Saved locally across all docs)"
            className="flex-1 w-full p-4 text-xs font-mono text-gray-800 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 focus:outline-hidden resize-none leading-relaxed bg-amber-50/10 dark:bg-gray-950/40"
          />

          {/* Footer */}
          <div className="px-4 py-2 bg-gray-50 dark:bg-gray-900/90 border-t border-gray-100 dark:border-gray-800 flex items-center justify-between text-[10px] text-gray-400 select-none">
            <span>{content.length} characters</span>
            <span>Drag pill or header to move anywhere · Alt+S</span>
          </div>
        </div>
      )}
    </>
  )
}
