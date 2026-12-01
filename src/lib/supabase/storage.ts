// src/lib/supabase/storage.ts
import { createClient } from './client'

export async function uploadDocumentImage(
  documentId: string,
  file: File
): Promise<string> {
  const supabase = createClient()
  const fileExt = file.name.split('.').pop() || 'png'
  const fileName = `${documentId}/${Date.now()}-${Math.random().toString(36).substring(2, 9)}.${fileExt}`
  const bucketName = 'document-attachments'

  try {
    const { data, error } = await supabase.storage
      .from(bucketName)
      .upload(fileName, file, {
        cacheControl: '3600',
        upsert: false,
      })

    if (error) {
      console.warn('Storage upload error, falling back to base64 data URL:', error.message)
      return await fileToBase64(file)
    }

    const { data: publicUrlData } = supabase.storage
      .from(bucketName)
      .getPublicUrl(data.path)

    return publicUrlData.publicUrl
  } catch (err) {
    console.warn('Falling back to local base64 image data URL:', err)
    return await fileToBase64(file)
  }
}

export function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.readAsDataURL(file)
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = (error) => reject(error)
  })
}
