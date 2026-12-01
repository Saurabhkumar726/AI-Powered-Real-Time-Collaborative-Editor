-- ============================================
-- DevCollab: Comments & Share Tokens Schema
-- ============================================

-- Add share token to documents
ALTER TABLE public.documents
ADD COLUMN IF NOT EXISTS share_token TEXT UNIQUE,
ADD COLUMN IF NOT EXISTS is_public BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMPTZ DEFAULT NULL;

-- Document comments table
CREATE TABLE IF NOT EXISTS public.document_comments (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  document_id   UUID NOT NULL REFERENCES public.documents(id) ON DELETE CASCADE,
  user_id       UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  author_name   VARCHAR(100) NOT NULL,
  author_avatar TEXT,
  content       TEXT NOT NULL,
  selected_text TEXT,
  resolved      BOOLEAN DEFAULT false,
  created_at    TIMESTAMPTZ DEFAULT NOW()
);

-- Index for fast comment lookup
CREATE INDEX IF NOT EXISTS idx_comments_document ON public.document_comments(document_id);

-- RLS for comments
ALTER TABLE public.document_comments ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Comments accessible by workspace members" ON public.document_comments;
CREATE POLICY "Comments accessible by workspace members" ON public.document_comments
  FOR ALL USING (
    document_id IN (
      SELECT id FROM public.documents WHERE workspace_id IN (SELECT public.get_user_workspace_ids(auth.uid()))
    )
  );

-- Policy to allow public read for shared documents
DROP POLICY IF EXISTS "Public shared documents viewable" ON public.documents;
CREATE POLICY "Public shared documents viewable" ON public.documents
  FOR SELECT USING (is_public = true AND share_token IS NOT NULL);
