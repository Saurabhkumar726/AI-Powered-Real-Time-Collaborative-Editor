// src/app/page.tsx
'use client'

import React, { useEffect, useState } from 'react'
import Link from 'next/link'
import {
  Sparkles,
  Bot,
  Zap,
  Users,
  ShieldCheck,
  Code2,
  FileText,
  ArrowRight,
  CheckCircle2,
  Lock,
  GitCommit,
  Globe,
  Terminal,
  Calculator,
  Languages,
  Moon,
  Sun,
  ChevronRight,
  Layers,
} from 'lucide-react'
import { useThemeStore } from '@/stores/theme.store'

export default function LandingPage() {
  const { isDark, toggleTheme } = useThemeStore()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  return (
    <div className="min-h-screen bg-white dark:bg-gray-950 text-gray-900 dark:text-gray-100 flex flex-col transition-colors duration-200">
      {/* 1. Header Navigation */}
      <header className="sticky top-0 z-50 w-full border-b border-gray-100 dark:border-gray-800 bg-white/80 dark:bg-gray-950/80 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          {/* Brand Logo */}
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="w-9 h-9 rounded-xl bg-violet-600 flex items-center justify-center shadow-md shadow-violet-500/20 group-hover:scale-105 transition-transform">
              <FileText className="w-5 h-5 text-white" />
            </div>
            <span className="font-extrabold text-xl tracking-tight bg-gradient-to-r from-violet-600 to-indigo-600 dark:from-violet-400 dark:to-indigo-300 bg-clip-text text-transparent">
              DevCollab
            </span>
          </Link>

          {/* Links */}
          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-gray-600 dark:text-gray-300">
            <a href="#features" className="hover:text-violet-600 dark:hover:text-violet-400 transition">
              Features
            </a>
            <a href="#collaborative" className="hover:text-violet-600 dark:hover:text-violet-400 transition">
              Real-Time CRDT
            </a>
            <a href="#security" className="hover:text-violet-600 dark:hover:text-violet-400 transition">
              Security
            </a>
          </nav>

          {/* Right Action Buttons */}
          <div className="flex items-center gap-3">
            {mounted && (
              <button
                onClick={toggleTheme}
                className="p-2 rounded-xl text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition"
                title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              >
                {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-gray-600" />}
              </button>
            )}

            <Link
              href="/login"
              className="px-4 py-2 text-sm font-semibold text-gray-700 dark:text-gray-200 hover:text-gray-900 dark:hover:text-white transition"
            >
              Sign In
            </Link>

            <Link
              href="/register"
              className="flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-violet-600 hover:bg-violet-700 rounded-xl shadow-md shadow-violet-500/20 hover:shadow-violet-500/30 transition transform hover:-translate-y-0.5"
            >
              <span>Get Started</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </header>

      {/* 2. Hero Section */}
      <section className="relative overflow-hidden pt-20 pb-28 md:pt-28 md:pb-36">
        {/* Glow Effects */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-gradient-to-tr from-violet-600/20 via-indigo-500/20 to-pink-500/10 blur-[130px] rounded-full pointer-events-none" />

        <div className="relative max-w-5xl mx-auto px-4 text-center">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-violet-50 dark:bg-violet-950/60 border border-violet-200/80 dark:border-violet-800/80 text-violet-700 dark:text-violet-300 text-xs font-semibold mb-8 animate-bounce">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Next-Gen AI & CRDT Collaborative Document Platform</span>
          </div>

          {/* Heading */}
          <h1 className="text-4xl sm:text-6xl md:text-7xl font-extrabold tracking-tight leading-[1.1] mb-6">
            Where Engineering Teams{' '}
            <span className="bg-gradient-to-r from-violet-600 via-indigo-600 to-purple-600 dark:from-violet-400 dark:via-indigo-300 dark:to-purple-300 bg-clip-text text-transparent">
              Think, Build & Ship
            </span>
          </h1>

          <p className="max-w-2xl mx-auto text-base sm:text-lg text-gray-600 dark:text-gray-400 mb-10 leading-relaxed">
            Google Docs simplicity meets Notion AI power. Real-time Yjs CRDT peer editing, pgvector semantic intelligence, live code runner, and bi-directional knowledge graphs.
          </p>

          {/* CTAs */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/register"
              className="w-full sm:w-auto flex items-center justify-center gap-2 px-8 py-3.5 text-base font-bold text-white bg-violet-600 hover:bg-violet-700 rounded-2xl shadow-xl shadow-violet-500/25 transition transform hover:-translate-y-0.5"
            >
              <span>Start Free with GitHub / Email</span>
              <ArrowRight className="w-4 h-4" />
            </Link>

            <Link
              href="/dashboard"
              className="w-full sm:w-auto flex items-center justify-center gap-2 px-8 py-3.5 text-base font-semibold text-gray-700 dark:text-gray-200 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-2xl transition"
            >
              <span>Explore Dashboard</span>
            </Link>
          </div>

          {/* Editor Showcase Graphic Preview */}
          <div className="mt-16 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-2xl overflow-hidden bg-white dark:bg-gray-900 text-left">
            {/* Window bar */}
            <div className="px-4 py-3 bg-gray-50 dark:bg-gray-800/80 border-b border-gray-200 dark:border-gray-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-red-400" />
                <span className="w-3 h-3 rounded-full bg-amber-400" />
                <span className="w-3 h-3 rounded-full bg-emerald-400" />
                <span className="ml-2 text-xs font-mono text-gray-400">RFC-042: Autonomous Real-Time Vector Engine.md</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-violet-100 dark:bg-violet-950 text-violet-600 dark:text-violet-300">
                  CRDT Connected · 3 Peers
                </span>
              </div>
            </div>
            {/* Fake Document Content */}
            <div className="p-8 sm:p-12 space-y-4">
              <div className="inline-block px-2.5 py-1 rounded-md bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 text-xs font-bold font-mono">
                #Architecture #AI-RAG
              </div>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                1. System Overview & Vector Search Pipeline
              </h2>
              <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                Documents are split dynamically into semantic token chunks and embedded into 1536-dimensional vectors using OpenAI embeddings stored in Supabase pgvector with IVFFlat indexing.
              </p>
              <div className="p-4 rounded-xl bg-gray-950 text-emerald-400 font-mono text-xs">
                {`// In-Document Sandboxed Execution Verified\nconst query = match_document_chunks(embedding, docId, 0.4, 6);\nconsole.log('Cosine Distance Latency:', 14, 'ms');`}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Core Features Grid */}
      <section id="features" className="py-20 border-t border-gray-100 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-900/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-3xl font-extrabold text-gray-900 dark:text-gray-100 tracking-tight sm:text-4xl">
              Engineered for Modern Engineering
            </h2>
            <p className="mt-3 text-base text-gray-500 dark:text-gray-400">
              Everything your team needs to write technical documentation, brainstorm architectures, and review specs.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {/* Feature 1 */}
            <div className="p-6 rounded-2xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 shadow-xs hover:border-violet-400 dark:hover:border-violet-600 transition group">
              <div className="w-10 h-10 rounded-xl bg-violet-100 dark:bg-violet-950/60 flex items-center justify-center text-violet-600 dark:text-violet-400 mb-4 group-hover:scale-110 transition-transform">
                <Users className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-gray-900 dark:text-gray-100 mb-2">
                Real-Time Yjs CRDT
              </h3>
              <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
                Conflict-free peer synchronization via Supabase Realtime broadcast channels with remote cursor tracking and live presence.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="p-6 rounded-2xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 shadow-xs hover:border-violet-400 dark:hover:border-violet-600 transition group">
              <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-950/60 flex items-center justify-center text-emerald-600 dark:text-emerald-400 mb-4 group-hover:scale-110 transition-transform">
                <Bot className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-gray-900 dark:text-gray-100 mb-2">
                pgvector RAG Copilot
              </h3>
              <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
                AI copilot powered by semantic vector search across your document or entire workspace knowledge base.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="p-6 rounded-2xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 shadow-xs hover:border-violet-400 dark:hover:border-violet-600 transition group">
              <div className="w-10 h-10 rounded-xl bg-indigo-100 dark:bg-indigo-950/60 flex items-center justify-center text-indigo-600 dark:text-indigo-400 mb-4 group-hover:scale-110 transition-transform">
                <Calculator className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-gray-900 dark:text-gray-100 mb-2">
                KaTeX LaTeX Formulas
              </h3>
              <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
                Insert complex scientific formulas, calculus expressions, and matrix equations with live KaTeX rendering.
              </p>
            </div>

            {/* Feature 4 */}
            <div className="p-6 rounded-2xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 shadow-xs hover:border-violet-400 dark:hover:border-violet-600 transition group">
              <div className="w-10 h-10 rounded-xl bg-blue-100 dark:bg-blue-950/60 flex items-center justify-center text-blue-600 dark:text-blue-400 mb-4 group-hover:scale-110 transition-transform">
                <Terminal className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-gray-900 dark:text-gray-100 mb-2">
                REST API & Code Runner
              </h3>
              <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
                Test outbound endpoints via interactive cURL runner and execute JavaScript/TypeScript sandboxes right inside docs.
              </p>
            </div>

            {/* Feature 5 */}
            <div className="p-6 rounded-2xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 shadow-xs hover:border-violet-400 dark:hover:border-violet-600 transition group">
              <div className="w-10 h-10 rounded-xl bg-amber-100 dark:bg-amber-950/60 flex items-center justify-center text-amber-600 dark:text-amber-400 mb-4 group-hover:scale-110 transition-transform">
                <Languages className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-gray-900 dark:text-gray-100 mb-2">
                29+ Language Translator
              </h3>
              <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
                Instant document and selection translation preserving technical keywords, code fences, and markdown formatting.
              </p>
            </div>

            {/* Feature 6 */}
            <div className="p-6 rounded-2xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 shadow-xs hover:border-violet-400 dark:hover:border-violet-600 transition group">
              <div className="w-10 h-10 rounded-xl bg-rose-100 dark:bg-rose-950/60 flex items-center justify-center text-rose-600 dark:text-rose-400 mb-4 group-hover:scale-110 transition-transform">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-gray-900 dark:text-gray-100 mb-2">
                Sign-Off & Audit Governance
              </h3>
              <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
                Cryptographic SHA-256 signatures, read-only freeze locks, and granular workspace audit logging.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Footer */}
      <footer className="mt-auto border-t border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 bg-violet-600 rounded-lg flex items-center justify-center">
              <FileText className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-gray-900 dark:text-gray-100">DevCollab</span>
            <span className="text-xs text-gray-400">© 2026 DevCollab, Inc. All rights reserved.</span>
          </div>

          <div className="flex items-center gap-6 text-xs text-gray-500 dark:text-gray-400">
            <Link href="/login" className="hover:text-violet-600 transition">
              Sign In
            </Link>
            <Link href="/register" className="hover:text-violet-600 transition">
              Register
            </Link>
            <Link href="/dashboard" className="hover:text-violet-600 transition">
              Workspaces
            </Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
