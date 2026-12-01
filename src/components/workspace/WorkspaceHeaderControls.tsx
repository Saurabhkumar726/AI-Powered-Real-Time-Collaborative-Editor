// src/components/workspace/WorkspaceHeaderControls.tsx
'use client'

import React, { useState } from 'react'
import { Network, ShieldAlert } from 'lucide-react'
import KnowledgeGraphModal from './KnowledgeGraphModal'
import AuditLogsModal from './AuditLogsModal'

interface Props {
  workspaceId: string
  isOwner: boolean
}

export default function WorkspaceHeaderControls({ workspaceId, isOwner }: Props) {
  const [isGraphOpen, setIsGraphOpen] = useState(false)
  const [isAuditOpen, setIsAuditOpen] = useState(false)

  return (
    <>
      <button
        onClick={() => setIsGraphOpen(true)}
        type="button"
        className="flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 hover:text-gray-900 transition shadow-xs"
        title="Bi-Directional Knowledge Graph Explorer"
      >
        <Network className="w-4 h-4 text-violet-600" />
        <span className="hidden sm:inline">Graph</span>
      </button>

      {isOwner && (
        <button
          onClick={() => setIsAuditOpen(true)}
          type="button"
          className="flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 hover:text-gray-900 transition shadow-xs"
          title="Security & Compliance Audit Logs"
        >
          <ShieldAlert className="w-4 h-4 text-amber-600" />
          <span className="hidden sm:inline">Audit Logs</span>
        </button>
      )}

      <KnowledgeGraphModal
        workspaceId={workspaceId}
        isOpen={isGraphOpen}
        onClose={() => setIsGraphOpen(false)}
      />

      <AuditLogsModal
        workspaceId={workspaceId}
        isOpen={isAuditOpen}
        onClose={() => setIsAuditOpen(false)}
      />
    </>
  )
}
