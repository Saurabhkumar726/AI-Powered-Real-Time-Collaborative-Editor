-- ============================================================
-- DEVCOLLAB: FIX RLS INFINITE RECURSION MIGRATION
-- Run this in Supabase SQL Editor to eliminate policy recursion
-- ============================================================

-- 1. Helper functions (SECURITY DEFINER + LANGUAGE plpgsql prevents query inlining & recursion)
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

-- Safe version of get_user_workspace_ids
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

-- 2. Drop all old conflicting policies on workspaces and workspace_members
DROP POLICY IF EXISTS "Workspace members can view" ON public.workspaces;
DROP POLICY IF EXISTS "Workspaces viewable by members and owner" ON public.workspaces;
DROP POLICY IF EXISTS "Authenticated users can create workspaces" ON public.workspaces;
DROP POLICY IF EXISTS "Workspaces insertable by owner" ON public.workspaces;
DROP POLICY IF EXISTS "Workspace owners can manage" ON public.workspaces;
DROP POLICY IF EXISTS "Workspaces manageable by owner" ON public.workspaces;
DROP POLICY IF EXISTS "Workspaces viewable by owner or member" ON public.workspaces;
DROP POLICY IF EXISTS "Workspaces updatable by owner" ON public.workspaces;
DROP POLICY IF EXISTS "Workspaces deletable by owner" ON public.workspaces;

DROP POLICY IF EXISTS "Members can view workspace members" ON public.workspace_members;
DROP POLICY IF EXISTS "Workspace members viewable by fellow members" ON public.workspace_members;
DROP POLICY IF EXISTS "Members can join or be added" ON public.workspace_members;
DROP POLICY IF EXISTS "Workspace members insertable by owner or self" ON public.workspace_members;
DROP POLICY IF EXISTS "Owners can update or remove members" ON public.workspace_members;
DROP POLICY IF EXISTS "Workspace members manageable by owner" ON public.workspace_members;
DROP POLICY IF EXISTS "Workspace members viewable by self or fellow members" ON public.workspace_members;
DROP POLICY IF EXISTS "Workspace members insertable by self or workspace owner" ON public.workspace_members;
DROP POLICY IF EXISTS "Workspace members manageable by workspace owner" ON public.workspace_members;

-- 3. Recreate clean, non-recursive policies on public.workspaces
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

-- 4. Recreate clean, non-recursive policies on public.workspace_members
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

-- 5. Auto-add owner to workspace_members via trigger on workspace creation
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

-- 6. Documents policies using helper functions
DROP POLICY IF EXISTS "Document access for members" ON public.documents;
DROP POLICY IF EXISTS "Documents access for workspace members" ON public.documents;
DROP POLICY IF EXISTS "Documents manageable by workspace members" ON public.documents;

CREATE POLICY "Documents manageable by workspace members" ON public.documents
  FOR ALL USING (
    public.is_workspace_member(workspace_id, auth.uid())
    OR
    public.is_workspace_owner(workspace_id, auth.uid())
  );
