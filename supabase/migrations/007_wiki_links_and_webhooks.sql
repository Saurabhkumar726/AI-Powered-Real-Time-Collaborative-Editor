-- ============================================================
-- DEVCOLLAB: 007_wiki_links_and_webhooks.sql
-- Run this in Supabase SQL Editor
-- ============================================================

-- 1. Bi-directional Document Wiki Links & Backlinks
CREATE TABLE IF NOT EXISTS public.document_links (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  source_document_id  UUID NOT NULL REFERENCES public.documents(id) ON DELETE CASCADE,
  target_document_id  UUID NOT NULL REFERENCES public.documents(id) ON DELETE CASCADE,
  created_at          TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (source_document_id, target_document_id)
);

CREATE INDEX IF NOT EXISTS idx_doc_links_source ON public.document_links(source_document_id);
CREATE INDEX IF NOT EXISTS idx_doc_links_target ON public.document_links(target_document_id);

ALTER TABLE public.document_links ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Document links viewable by members" ON public.document_links;
CREATE POLICY "Document links viewable by members" ON public.document_links
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.documents d
      WHERE (d.id = source_document_id OR d.id = target_document_id)
        AND (public.is_workspace_member(d.workspace_id, auth.uid()) OR public.is_workspace_owner(d.workspace_id, auth.uid()))
    )
  );

DROP POLICY IF EXISTS "Document links insertable by members" ON public.document_links;
CREATE POLICY "Document links insertable by members" ON public.document_links
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.documents d
      WHERE d.id = source_document_id
        AND (public.is_workspace_member(d.workspace_id, auth.uid()) OR public.is_workspace_owner(d.workspace_id, auth.uid()))
    )
  );

-- 2. Outbound Webhooks for Slack, Discord, Zapier
CREATE TABLE IF NOT EXISTS public.workspace_webhooks (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id  UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  name          VARCHAR(100) NOT NULL,
  url           TEXT NOT NULL,
  events        TEXT[] NOT NULL DEFAULT '{"document.created", "document.signed"}',
  is_active     BOOLEAN DEFAULT true,
  created_at    TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_webhooks_ws ON public.workspace_webhooks(workspace_id);

ALTER TABLE public.workspace_webhooks ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Webhooks manageable by workspace owner" ON public.workspace_webhooks;
CREATE POLICY "Webhooks manageable by workspace owner" ON public.workspace_webhooks
  FOR ALL USING (
    public.is_workspace_owner(workspace_id, auth.uid())
  );

-- 3. Add tags and starred columns to documents
ALTER TABLE public.documents
ADD COLUMN IF NOT EXISTS tags TEXT[] DEFAULT '{}',
ADD COLUMN IF NOT EXISTS is_starred BOOLEAN DEFAULT false;
