-- ============================================================
-- DEVCOLLAB: 006_signatures_and_governance.sql
-- Run this in Supabase SQL Editor for Document Approvals
-- ============================================================

CREATE TABLE IF NOT EXISTS public.document_signatures (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  document_id   UUID NOT NULL REFERENCES public.documents(id) ON DELETE CASCADE,
  user_id       UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  signer_name   VARCHAR(150) NOT NULL,
  signer_role   VARCHAR(50) NOT NULL DEFAULT 'reviewer',
  content_hash  TEXT NOT NULL,
  status        VARCHAR(50) NOT NULL DEFAULT 'approved' CHECK (status IN ('approved', 'rejected', 'pending')),
  notes         TEXT,
  signed_at     TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (document_id, user_id)
);

CREATE INDEX IF NOT EXISTS idx_signatures_doc ON public.document_signatures(document_id);
CREATE INDEX IF NOT EXISTS idx_signatures_user ON public.document_signatures(user_id);

ALTER TABLE public.document_signatures ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Signatures viewable by workspace members" ON public.document_signatures;
CREATE POLICY "Signatures viewable by workspace members" ON public.document_signatures
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.documents d
      WHERE d.id = document_id
        AND (public.is_workspace_member(d.workspace_id, auth.uid()) OR public.is_workspace_owner(d.workspace_id, auth.uid()))
    )
  );

DROP POLICY IF EXISTS "Users can insert own signature" ON public.document_signatures;
CREATE POLICY "Users can insert own signature" ON public.document_signatures
  FOR INSERT WITH CHECK (
    auth.uid() = user_id
    AND EXISTS (
      SELECT 1 FROM public.documents d
      WHERE d.id = document_id
        AND (public.is_workspace_member(d.workspace_id, auth.uid()) OR public.is_workspace_owner(d.workspace_id, auth.uid()))
    )
  );

DROP POLICY IF EXISTS "Users can update or withdraw own signature" ON public.document_signatures;
CREATE POLICY "Users can update or withdraw own signature" ON public.document_signatures
  FOR ALL USING (
    auth.uid() = user_id
  );
