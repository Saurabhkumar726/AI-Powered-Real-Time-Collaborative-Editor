-- ============================================
-- Supabase Storage Setup for DevCollab
-- ============================================

-- Create document-attachments bucket if it doesn't exist
INSERT INTO storage.buckets (id, name, public)
VALUES ('document-attachments', 'document-attachments', true)
ON CONFLICT (id) DO UPDATE SET public = true;

-- Policy to allow authenticated users to upload files
CREATE POLICY "Authenticated users can upload images"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'document-attachments');

-- Policy to allow public read access to images
CREATE POLICY "Public read access for document images"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'document-attachments');

-- Policy to allow owners to delete their uploads
CREATE POLICY "Users can delete own uploads"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'document-attachments' AND auth.uid() = owner);
