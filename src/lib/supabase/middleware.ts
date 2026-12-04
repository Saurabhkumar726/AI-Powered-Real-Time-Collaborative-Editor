// src/lib/supabase/middleware.ts
import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request })

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  const url = request.nextUrl.clone()
  const isAuthPage = url.pathname.startsWith('/login') || url.pathname.startsWith('/register')

  // If Supabase is not yet configured, allow viewing auth pages without crash
  if (!supabaseUrl || !supabaseKey || supabaseUrl.includes('xxxx.supabase.co')) {
    if (!isAuthPage) {
      url.pathname = '/login'
      return NextResponse.redirect(url)
    }
    return supabaseResponse
  }

  try {
    const supabase = createServerClient(
      supabaseUrl,
      supabaseKey,
      {
        cookies: {
          getAll() {
            return request.cookies.getAll()
          },
          setAll(cookiesToSet) {
            cookiesToSet.forEach(({ name, value }) =>
              request.cookies.set(name, value)
            )
            supabaseResponse = NextResponse.next({ request })
            cookiesToSet.forEach(({ name, value, options }) =>
              supabaseResponse.cookies.set(name, value, options)
            )
          },
        },
      }
    )

    // Refresh session if it exists
    const { data: { user } } = await supabase.auth.getUser()

    // Allow public access to landing page (/), marketing/docs/legal/dev pages, share links, and auth pages
    const publicPrefixes = [
      '/about',
      '/features',
      '/pricing',
      '/docs',
      '/help',
      '/contact',
      '/changelog',
      '/status',
      '/privacy',
      '/terms',
      '/security',
      '/cookies',
      '/ai',
      '/integrations',
      '/api',
      '/roadmap',
      '/developers',
      '/api-reference',
      '/github',
      '/community',
      '/share',
      '/join',
      '/auth/callback',
    ]

    const isPublicPage =
      url.pathname === '/' ||
      isAuthPage ||
      publicPrefixes.some((prefix) => url.pathname === prefix || url.pathname.startsWith(`${prefix}/`))

    if (!user && !isPublicPage) {
      url.pathname = '/login'
      return NextResponse.redirect(url)
    }

    if (user && isAuthPage) {
      url.pathname = '/dashboard'
      return NextResponse.redirect(url)
    }
  } catch (err) {
    console.error('Middleware session refresh error:', err)
  }

  return supabaseResponse
}
