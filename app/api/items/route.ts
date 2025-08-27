// app/api/items/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { getSupabaseForToken } from '@/lib/supabaseAdmin'

type Item = { id: string; user_id: string; content?: string | null; video_url?: string | null; created_at: string }

// Lightweight per-instance cache
const cache: Map<string, { expires: number; data: Item[] }> = new Map()
const TTL_MS = 60_000

export async function GET(req: NextRequest) {
  try {
    const auth = req.headers.get('authorization') || ''
    const token = auth.startsWith('Bearer ') ? auth.substring(7) : undefined
    const supabase = getSupabaseForToken(token)

    const { data: { user } } = await supabase.auth.getUser()
    const uid = user?.id
    if (!uid) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { data: roleRow, error: roleErr } = await supabase
      .from('profiles_view')
      .select('role')
      .eq('id', uid)
      .maybeSingle()
    if (roleErr) return NextResponse.json({ error: roleErr.message }, { status: 400 })

    const role = (roleRow as any)?.role ?? 'user'
    const cacheKey = role === 'admin' ? 'items:all' : `items:${uid}`

    const now = Date.now()
    const hit = cache.get(cacheKey)
    if (hit && hit.expires > now) return NextResponse.json({ items: hit.data, cached: true })

    const query = role === 'admin'
      ? supabase.from('items').select('*').order('created_at', { ascending: false })
      : supabase.from('items').select('*').eq('user_id', uid).order('created_at', { ascending: false })

    const { data, error } = await query
    if (error) return NextResponse.json({ error: error.message }, { status: 400 })

    cache.set(cacheKey, { expires: now + TTL_MS, data: data as Item[] })
    return NextResponse.json({ items: data, cached: false })
  } catch (e: any) {
    return NextResponse.json({ error: e?.message ?? 'Server error' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const auth = req.headers.get('authorization') || ''
    const token = auth.startsWith('Bearer ') ? auth.substring(7) : undefined
    if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    // Create Supabase client that forwards the user's JWT so auth.uid() works in RLS
    const supabase = getSupabaseForToken(token)

    // Get current user from the forwarded token
    const { data: userData, error: userErr } = await supabase.auth.getUser()
    if (userErr || !userData.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    const uid = userData.user.id

    const body = await req.json()
    const content = (body?.content ?? null) as string | null
    const video_url = (body?.video_url ?? null) as string | null

    if (!content && !video_url) return NextResponse.json({ error: 'Either content or video_url is required' }, { status: 400 })

    // IMPORTANT: set user_id from authenticated user (ignore any client-sent user_id)
    const insertObj: any = { user_id: uid }
    if (content) insertObj.content = content
    if (video_url) insertObj.video_url = video_url

    const { data, error } = await supabase.from('items').insert(insertObj).select('*').single()
    if (error) return NextResponse.json({ error: error.message }, { status: 400 })

    // invalidate caches
    cache.delete(`items:${uid}`)
    cache.delete('items:all')

    return NextResponse.json({ item: data })
  } catch (e: any) {
    return NextResponse.json({ error: e?.message ?? 'Server error' }, { status: 500 })
  }
}


