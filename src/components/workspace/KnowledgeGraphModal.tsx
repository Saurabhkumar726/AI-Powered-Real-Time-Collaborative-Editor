// src/components/workspace/KnowledgeGraphModal.tsx
'use client'

import React, { useState, useEffect } from 'react'
import {
  Network,
  X,
  Loader2,
  FileText,
  ExternalLink,
  ZoomIn,
  ZoomOut,
} from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import Link from 'next/link'

interface Props {
  workspaceId: string
  isOpen: boolean
  onClose: () => void
}

interface GraphNode {
  id: string
  title: string
  x: number
  y: number
}

interface GraphLink {
  source: string
  target: string
}

export default function KnowledgeGraphModal({
  workspaceId,
  isOpen,
  onClose,
}: Props) {
  const [nodes, setNodes] = useState<GraphNode[]>([])
  const [links, setLinks] = useState<GraphLink[]>([])
  const [loading, setLoading] = useState(false)
  const [selectedNode, setSelectedNode] = useState<GraphNode | null>(null)
  const supabase = createClient()

  useEffect(() => {
    if (!isOpen) return
    const fetchGraph = async () => {
      setLoading(true)
      try {
        const { data: docs } = await supabase
          .from('documents')
          .select('id, title')
          .eq('workspace_id', workspaceId)

        const { data: rawLinks } = await supabase
          .from('document_links')
          .select('source_document_id, target_document_id')

        if (docs && docs.length > 0) {
          // Circular layout calculation for SVG rendering
          const centerX = 300
          const centerY = 200
          const radius = Math.min(centerX, centerY) - 60

          const calculatedNodes: GraphNode[] = docs.map((doc, idx) => {
            const angle = (idx / docs.length) * 2 * Math.PI
            return {
              id: doc.id,
              title: doc.title || 'Untitled',
              x: centerX + radius * Math.cos(angle),
              y: centerY + radius * Math.sin(angle),
            }
          })
          setNodes(calculatedNodes)

          if (rawLinks) {
            setLinks(
              rawLinks.map((l) => ({
                source: l.source_document_id,
                target: l.target_document_id,
              }))
            )
          }
        }
      } catch (err) {
        console.error('Error fetching knowledge graph:', err)
      } finally {
        setLoading(false)
      }
    }
    fetchGraph()
  }, [isOpen, workspaceId])

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
      <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl shadow-2xl w-full max-w-4xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 dark:border-gray-800">
          <div className="flex items-center gap-2 text-violet-600 dark:text-violet-400">
            <Network className="w-5 h-5" />
            <h2 className="text-base font-semibold text-gray-900 dark:text-gray-100">
              Workspace Bi-Directional Knowledge Graph
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Graph Canvas */}
        <div className="p-6 flex-1 flex flex-col items-center justify-center relative min-h-[420px] bg-gray-50/50 dark:bg-gray-950/50 overflow-hidden">
          {loading ? (
            <div className="flex flex-col items-center gap-2 text-gray-400">
              <Loader2 className="w-6 h-6 animate-spin text-violet-600" />
              <span className="text-xs">Computing topological document connections...</span>
            </div>
          ) : nodes.length === 0 ? (
            <p className="text-xs text-gray-400">No documents found in workspace.</p>
          ) : (
            <svg viewBox="0 0 600 400" className="w-full h-full max-h-[460px] select-none">
              {/* Edges */}
              {links.map((link, idx) => {
                const sNode = nodes.find((n) => n.id === link.source)
                const tNode = nodes.find((n) => n.id === link.target)
                if (!sNode || !tNode) return null
                return (
                  <line
                    key={idx}
                    x1={sNode.x}
                    y1={sNode.y}
                    x2={tNode.x}
                    y2={tNode.y}
                    stroke="#a78bfa"
                    strokeWidth="1.5"
                    strokeDasharray="4 2"
                    className="opacity-70"
                  />
                )
              })}

              {/* Nodes */}
              {nodes.map((node) => {
                const isSelected = selectedNode?.id === node.id
                return (
                  <g
                    key={node.id}
                    onClick={() => setSelectedNode(node)}
                    className="cursor-pointer group"
                  >
                    <circle
                      cx={node.x}
                      cy={node.y}
                      r={isSelected ? 16 : 12}
                      className={`transition-all duration-200 ${
                        isSelected
                          ? 'fill-violet-600 stroke-4 stroke-violet-200'
                          : 'fill-white dark:fill-gray-800 stroke-2 stroke-violet-500 group-hover:fill-violet-50'
                      }`}
                    />
                    <text
                      x={node.x}
                      y={node.y + 24}
                      textAnchor="middle"
                      className="text-[10px] font-medium fill-gray-700 dark:fill-gray-300 pointer-events-none"
                    >
                      {node.title.length > 14 ? `${node.title.slice(0, 12)}…` : node.title}
                    </text>
                  </g>
                )
              })}
            </svg>
          )}

          {/* Active node detail panel */}
          {selectedNode && (
            <div className="absolute bottom-4 left-4 right-4 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-3 shadow-lg flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-violet-600" />
                <span className="text-xs font-semibold text-gray-900 dark:text-gray-100">
                  {selectedNode.title}
                </span>
              </div>
              <Link
                href={`/workspace/${workspaceId}/document/${selectedNode.id}`}
                className="flex items-center gap-1 text-xs font-semibold text-violet-600 dark:text-violet-400 hover:underline"
              >
                <span>Open Document</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </Link>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-6 py-3 border-t border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 text-xs text-gray-500">
          <span>{nodes.length} nodes · {links.length} relational wiki links</span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 text-xs font-medium text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  )
}
