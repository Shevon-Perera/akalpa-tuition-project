import { createAdminClient } from '@/lib/supabase/admin'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  const secret = request.nextUrl.searchParams.get('secret')

  if (secret !== process.env.KEEP_ALIVE_SECRET) {
    return NextResponse.json({ error: 'Unauthorised' }, { status: 401 })
  }

  const supabase = createAdminClient()
  const { error } = await supabase
    .from('profiles')
    .select('id')
    .limit(1)

  if (error) {
    return NextResponse.json({ alive: false, error: error.message }, { status: 500 })
  }

  return NextResponse.json({
    alive: true,
    timestamp: new Date().toISOString(),
  })
}