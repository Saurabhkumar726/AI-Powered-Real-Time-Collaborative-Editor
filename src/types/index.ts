// src/types/index.ts

export interface Profile {
  id: string
  display_name: string
  avatar_url: string | null
  created_at: string
}

export interface Workspace {
  id: string
  name: string
  slug: string
  owner_id: string
  created_at: string
}

export interface WorkspaceMember {
  workspace_id: string
  user_id: string
  role: 'owner' | 'editor' | 'viewer'
  joined_at: string
  profiles?: Profile
}

export interface Document {
  id: string
  workspace_id: string
  title: string
  content: string
  yjs_state: string | null
  created_by: string
  updated_at: string
  created_at: string
}

export interface DocumentVersion {
  id: string
  document_id: string
  content: string
  version_number: number
  saved_by: string
  created_at: string
  profiles?: Profile
}

export interface DocumentChunk {
  id: string
  document_id: string
  chunk_index: number
  content: string
  embedding: number[] | null
  updated_at: string
}

export interface OnlineUser {
  userId: string
  name: string
  color: string
  avatarUrl?: string
}

export type WorkspaceRole = 'owner' | 'editor' | 'viewer'
