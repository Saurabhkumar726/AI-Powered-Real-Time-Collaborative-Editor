-- ============================================================
-- DEVCOLLAB: 005_invites_and_advanced_shares.sql
-- Run this in Supabase SQL Editor
-- ============================================================

-- 1. Workspace Invites table
CREATE TABLE IF NOT EXISTS public.workspace_invites (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id  UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  invite_code   TEXT UNIQUE NOT NULL,
  role          TEXT NOT NULL DEFAULT 'editor' CHECK (role IN ('editor', 'viewer')),
  expires_at    TIMESTAMPTZ DEFAULT (NOW() + INTERVAL '7 days'),
  created_by    UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at    TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_workspace_invites_code ON public.workspace_invites(invite_code);
CREATE INDEX IF NOT EXISTS idx_workspace_invites_ws ON public.workspace_invites(workspace_id);

-- Enable RLS on workspace_invites
ALTER TABLE public.workspace_invites ENABLE ROW LEVEL SECURITY;

-- Policy: Workspace members/owners can view invites
DROP POLICY IF EXISTS "Workspace members can view invites" ON public.workspace_invites;
CREATE POLICY "Workspace members can view invites" ON public.workspace_invites
  FOR SELECT USING (
    public.is_workspace_owner(workspace_id, auth.uid())
    OR
    public.is_workspace_member(workspace_id, auth.uid())
    OR
    (expires_at IS NULL OR expires_at > NOW()) -- Anyone authenticated can validate an active invite code
  );

-- Policy: Workspace owners can create invites
DROP POLICY IF EXISTS "Workspace owners can create invites" ON public.workspace_invites;
CREATE POLICY "Workspace owners can create invites" ON public.workspace_invites
  FOR INSERT WITH CHECK (
    public.is_workspace_owner(workspace_id, auth.uid())
  );

-- Policy: Workspace owners can delete invites
DROP POLICY IF EXISTS "Workspace owners can delete invites" ON public.workspace_invites;
CREATE POLICY "Workspace owners can delete invites" ON public.workspace_invites
  FOR DELETE USING (
    public.is_workspace_owner(workspace_id, auth.uid())
  );

-- 2. Add password and expiration columns to documents for protected share links
ALTER TABLE public.documents
ADD COLUMN IF NOT EXISTS share_password TEXT,
ADD COLUMN IF NOT EXISTS share_expires_at TIMESTAMPTZ;
