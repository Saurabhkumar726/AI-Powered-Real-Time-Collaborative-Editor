// src/components/workspace/WebhookTriggerButton.tsx
'use client'

import React, { useState } from 'react'
import { Webhook } from 'lucide-react'
import WebhookSettingsModal from './WebhookSettingsModal'

interface Props {
  workspaceId: string
}

export default function WebhookTriggerButton({ workspaceId }: Props) {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        type="button"
        className="flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 hover:text-gray-900 transition shadow-xs"
        title="Slack / Discord Outbound Webhooks"
      >
        <Webhook className="w-4 h-4 text-violet-600" />
        <span className="hidden sm:inline">Webhooks</span>
      </button>

      <WebhookSettingsModal
        workspaceId={workspaceId}
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
      />
    </>
  )
}
