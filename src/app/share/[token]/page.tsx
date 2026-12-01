// src/app/share/[token]/page.tsx
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@supabase/supabase-js'
import { Clock, AlertTriangle, ArrowRight } from 'lucide-react'
import PublicDocViewer from './PublicDocViewer'

interface Props {
  params: Promise<{ token: string }>
}

export default async function PublicSharedDocumentPage({ params }: Props) {
  const { token } = await params

  // Use anon public client
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )

  const { data: document } = await supabase
    .from('documents')
    .select('*, profiles(display_name, avatar_url)')
    .eq('share_token', token)
    .eq('is_public', true)
    .single()

  if (!document) notFound()

  // Check Expiration
  if (document.share_expires_at && new Date(document.share_expires_at) < new Date()) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-8 text-center border border-gray-100">
          <div className="w-14 h-14 bg-amber-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <AlertTriangle className="w-7 h-7 text-amber-500" />
          </div>
          <h1 className="text-xl font-bold text-gray-900 mb-2">Share Link Expired</h1>
          <p className="text-sm text-gray-500 mb-6">
            The public link for this document has expired. Please contact the author for access.
          </p>
          <Link
            href="/"
            className="inline-flex items-center gap-2 bg-violet-600 text-white px-5 py-2.5 rounded-xl font-medium text-sm hover:bg-violet-700 transition"
          >
            <span>Go to DevCollab</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    )
  }

  return <PublicDocViewer document={document} />
}
