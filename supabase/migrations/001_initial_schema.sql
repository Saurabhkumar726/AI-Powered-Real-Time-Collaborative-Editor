-- ============================================
-- DevCollab Database Schema (No Recursion, High Performance)
-- ============================================

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS vector SCHEMA extensions;
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- PROFILES (extends Supabase auth.users)
-- ============================================
CREATE TABLE IF NOT EXISTS public.profiles (
  id          UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name VARCHAR(100) NOT NULL DEFAULT 'Collaborator',
  avatar_url   TEXT,
  created_at   TIMESTAMPTZ DEFAULT NOW()
);

-- Auto-create profile on new user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, display_name, avatar_url)
  VALUES (
    NEW.id,
    COALESCE(
      NULLIF(NEW.raw_user_meta_data->>'name', ''),
      NULLIF(split_part(NEW.email, '@', 1), ''),
      'Collaborator'
    ),
    NEW.raw_user_meta_data->>'avatar_url'
  )
  ON CONFLICT (id) DO UPDATE SET
    display_name = EXCLUDED.display_name,
    avatar_url = COALESCE(EXCLUDED.avatar_url, profiles.avatar_url);
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ============================================
-- WORKSPACES
-- ============================================
CREATE TABLE IF NOT EXISTS public.workspaces (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name       VARCHAR(100) NOT NULL,
  slug       VARCHAR(100) NOT NULL,
  owner_id   UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- WORKSPACE MEMBERS (RBAC)
-- ============================================
CREATE TABLE IF NOT EXISTS public.workspace_members (
  workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  user_id      UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  role         TEXT NOT NULL DEFAULT 'viewer'
                CHECK (role IN ('owner', 'editor', 'viewer')),
  joined_at    TIMESTAMPTZ DEFAULT NOW(),
  PRIMARY KEY  (workspace_id, user_id)
);

-- ============================================
-- SECURITY DEFINER HELPERS (Prevents RLS Recursion)
-- ============================================
CREATE OR REPLACE FUNCTION public.is_workspace_member(ws_id UUID, u_id UUID)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.workspace_members
    WHERE workspace_id = ws_id AND user_id = u_id
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.is_workspace_owner(ws_id UUID, u_id UUID)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.workspaces
    WHERE id = ws_id AND owner_id = u_id
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.get_user_workspace_ids(p_user_id UUID)
RETURNS SETOF UUID
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN QUERY
    SELECT workspace_id FROM public.workspace_members WHERE user_id = p_user_id
    UNION
    SELECT id FROM public.workspaces WHERE owner_id = p_user_id;
END;
$$;

-- ============================================
-- DOCUMENTS
-- ============================================
CREATE TABLE IF NOT EXISTS public.documents (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  title        VARCHAR(255) NOT NULL DEFAULT 'Untitled Document',
  content      TEXT DEFAULT '',
  yjs_state    BYTEA,
  created_by   UUID NOT NULL REFERENCES public.profiles(id),
  updated_at   TIMESTAMPTZ DEFAULT NOW(),
  created_at   TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- DOCUMENT CHUNKS (for RAG / AI search)
-- ============================================
CREATE TABLE IF NOT EXISTS public.document_chunks (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  document_id UUID NOT NULL REFERENCES public.documents(id) ON DELETE CASCADE,
  chunk_index INT NOT NULL,
  content     TEXT NOT NULL,
  embedding   VECTOR(1536),
  updated_at  TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE      (document_id, chunk_index)
);

CREATE INDEX IF NOT EXISTS idx_chunks_embedding
  ON public.document_chunks
  USING hnsw (embedding vector_cosine_ops);

-- ============================================
-- DOCUMENT VERSION HISTORY
-- ============================================
CREATE TABLE IF NOT EXISTS public.document_versions (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  document_id    UUID NOT NULL REFERENCES public.documents(id) ON DELETE CASCADE,
  content        TEXT NOT NULL,
  version_number INT NOT NULL,
  saved_by       UUID NOT NULL REFERENCES public.profiles(id),
  created_at     TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- YJS REALTIME PERSISTENCE (y-supabase)
-- ============================================
CREATE TABLE IF NOT EXISTS public.yjs_documents (
  room    TEXT PRIMARY KEY,
  state   TEXT NOT NULL
);

-- ============================================
-- RAG SEARCH FUNCTION
-- ============================================
CREATE OR REPLACE FUNCTION match_document_chunks(
  query_embedding VECTOR(1536),
  match_document_id UUID,
  match_threshold FLOAT DEFAULT 0.4,
  match_count INT DEFAULT 6
)
RETURNS TABLE (
  id UUID, content TEXT, similarity FLOAT
)
LANGUAGE SQL STABLE AS $$
  SELECT
    dc.id,
    dc.content,
    1 - (dc.embedding <=> query_embedding) AS similarity
  FROM public.document_chunks dc
  WHERE dc.document_id = match_document_id
    AND 1 - (dc.embedding <=> query_embedding) > match_threshold
  ORDER BY dc.embedding <=> query_embedding
  LIMIT match_count;
$$;

-- ============================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================
ALTER TABLE public.profiles          ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workspaces        ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workspace_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.documents         ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.document_chunks   ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.document_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.yjs_documents     ENABLE ROW LEVEL SECURITY;

-- 1. Profiles
DROP POLICY IF EXISTS "Profiles are viewable by everyone" ON public.profiles;
CREATE POLICY "Profiles are viewable by everyone" ON public.profiles
  FOR SELECT USING (true);

DROP POLICY IF EXISTS "Users can insert own profile" ON public.profiles;
CREATE POLICY "Users can insert own profile" ON public.profiles
  FOR INSERT WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
CREATE POLICY "Users can update own profile" ON public.profiles
  FOR UPDATE USING (auth.uid() = id);

-- 2. Workspaces (Uses SECURITY DEFINER helper, NO recursion)
DROP POLICY IF EXISTS "Workspace members can view" ON public.workspaces;
DROP POLICY IF EXISTS "Workspaces viewable by members and owner" ON public.workspaces;
DROP POLICY IF EXISTS "Authenticated users can create workspaces" ON public.workspaces;
DROP POLICY IF EXISTS "Workspaces insertable by owner" ON public.workspaces;
DROP POLICY IF EXISTS "Workspace owners can manage" ON public.workspaces;
DROP POLICY IF EXISTS "Workspaces manageable by owner" ON public.workspaces;
DROP POLICY IF EXISTS "Workspaces viewable by owner or member" ON public.workspaces;
DROP POLICY IF EXISTS "Workspaces updatable by owner" ON public.workspaces;
DROP POLICY IF EXISTS "Workspaces deletable by owner" ON public.workspaces;

CREATE POLICY "Workspaces viewable by owner or member" ON public.workspaces
  FOR SELECT USING (
    owner_id = auth.uid()
    OR
    public.is_workspace_member(id, auth.uid())
  );

CREATE POLICY "Workspaces insertable by owner" ON public.workspaces
  FOR INSERT WITH CHECK (
    owner_id = auth.uid()
  );

CREATE POLICY "Workspaces updatable by owner" ON public.workspaces
  FOR UPDATE USING (
    owner_id = auth.uid()
  );

CREATE POLICY "Workspaces deletable by owner" ON public.workspaces
  FOR DELETE USING (
    owner_id = auth.uid()
  );

-- 3. Workspace members
DROP POLICY IF EXISTS "Members can view workspace members" ON public.workspace_members;
DROP POLICY IF EXISTS "Workspace members viewable by fellow members" ON public.workspace_members;
DROP POLICY IF EXISTS "Members can join or be added" ON public.workspace_members;
DROP POLICY IF EXISTS "Workspace members insertable by owner or self" ON public.workspace_members;
DROP POLICY IF EXISTS "Owners can update or remove members" ON public.workspace_members;
DROP POLICY IF EXISTS "Workspace members manageable by owner" ON public.workspace_members;
DROP POLICY IF EXISTS "Workspace members viewable by self or fellow members" ON public.workspace_members;
DROP POLICY IF EXISTS "Workspace members insertable by self or workspace owner" ON public.workspace_members;
DROP POLICY IF EXISTS "Workspace members manageable by workspace owner" ON public.workspace_members;

CREATE POLICY "Workspace members viewable by self or fellow members" ON public.workspace_members
  FOR SELECT USING (
    user_id = auth.uid()
    OR
    public.is_workspace_member(workspace_id, auth.uid())
    OR
    public.is_workspace_owner(workspace_id, auth.uid())
  );

CREATE POLICY "Workspace members insertable by self or workspace owner" ON public.workspace_members
  FOR INSERT WITH CHECK (
    user_id = auth.uid()
    OR
    public.is_workspace_owner(workspace_id, auth.uid())
  );

CREATE POLICY "Workspace members manageable by workspace owner" ON public.workspace_members
  FOR ALL USING (
    public.is_workspace_owner(workspace_id, auth.uid())
  );

-- Auto-add owner to workspace_members via trigger on workspace creation
CREATE OR REPLACE FUNCTION public.handle_new_workspace()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.workspace_members (workspace_id, user_id, role)
  VALUES (NEW.id, NEW.owner_id, 'owner')
  ON CONFLICT (workspace_id, user_id) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_workspace_created ON public.workspaces;
CREATE TRIGGER on_workspace_created
  AFTER INSERT ON public.workspaces
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_workspace();

-- 4. Documents
DROP POLICY IF EXISTS "Document access for members" ON public.documents;
DROP POLICY IF EXISTS "Documents access for workspace members" ON public.documents;
DROP POLICY IF EXISTS "Documents manageable by workspace members" ON public.documents;
CREATE POLICY "Documents manageable by workspace members" ON public.documents
  FOR ALL USING (
    public.is_workspace_member(workspace_id, auth.uid())
    OR
    public.is_workspace_owner(workspace_id, auth.uid())
  );

-- 5. Document chunks
DROP POLICY IF EXISTS "Chunks readable by workspace members" ON public.document_chunks;
CREATE POLICY "Chunks readable by workspace members" ON public.document_chunks
  FOR ALL USING (
    document_id IN (
      SELECT id FROM public.documents WHERE workspace_id IN (SELECT public.get_user_workspace_ids(auth.uid()))
    )
  );

-- 6. Document versions
DROP POLICY IF EXISTS "Versions readable by workspace members" ON public.document_versions;
CREATE POLICY "Versions readable by workspace members" ON public.document_versions
  FOR ALL USING (
    document_id IN (
      SELECT id FROM public.documents WHERE workspace_id IN (SELECT public.get_user_workspace_ids(auth.uid()))
    )
  );

-- 7. Yjs persistence
DROP POLICY IF EXISTS "Yjs documents open to authenticated users" ON public.yjs_documents;
CREATE POLICY "Yjs documents open to authenticated users" ON public.yjs_documents
  FOR ALL USING (auth.role() = 'authenticated');

-- Indexes
CREATE INDEX IF NOT EXISTS idx_documents_workspace ON public.documents(workspace_id);
CREATE INDEX IF NOT EXISTS idx_workspace_members_user ON public.workspace_members(user_id);
CREATE INDEX IF NOT EXISTS idx_doc_versions_doc ON public.document_versions(document_id);
CREATE INDEX IF NOT EXISTS idx_chunks_document ON public.document_chunks(document_id);
