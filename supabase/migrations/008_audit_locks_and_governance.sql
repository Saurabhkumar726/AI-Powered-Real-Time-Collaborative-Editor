-- supabase/migrations/008_audit_locks_and_governance.sql
-- Migration 008: Workspace Audit Logs, Document Locks & Watermarking

-- 1. Add lock & watermark preferences to documents
ALTER TABLE documents
ADD COLUMN IF NOT EXISTS is_locked BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS locked_by UUID REFERENCES profiles(id) ON DELETE SET NULL,
ADD COLUMN IF NOT EXISTS locked_at TIMESTAMPTZ,
ADD COLUMN IF NOT EXISTS watermark_text TEXT,
ADD COLUMN IF NOT EXISTS is_archived BOOLEAN DEFAULT FALSE;

-- 2. Workspace Audit Log Table
CREATE TABLE IF NOT EXISTS workspace_audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  user_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  action TEXT NOT NULL, -- 'document.created', 'document.locked', 'document.exported', 'member.invited', etc.
  details JSONB DEFAULT '{}'::jsonb,
  ip_address TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_audit_logs_workspace_id ON workspace_audit_logs(workspace_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_created_at ON workspace_audit_logs(created_at DESC);

ALTER TABLE workspace_audit_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Workspace members can view audit logs"
  ON workspace_audit_logs FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM workspace_members wm
      WHERE wm.workspace_id = workspace_audit_logs.workspace_id
      AND wm.user_id = auth.uid()
    )
  );

CREATE POLICY "Workspace members can create audit logs"
  ON workspace_audit_logs FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM workspace_members wm
      WHERE wm.workspace_id = workspace_audit_logs.workspace_id
      AND wm.user_id = auth.uid()
    )
  );
