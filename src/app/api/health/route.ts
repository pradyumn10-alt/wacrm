import { NextResponse, connection } from 'next/server'
import { supabaseAdmin } from '@/lib/flows/admin-client'
import {
  DATABASE_PROBE_CACHE_MS,
  buildHealthReport,
  cacheProbe,
  probeDatabase,
} from '@/lib/health/report'
import { version } from '../../../../package.json'

const checkDatabase = cacheProbe(
  () => probeDatabase(supabaseAdmin),
  DATABASE_PROBE_CACHE_MS,
)

export async function GET() {
  await connection()
  const report = buildHealthReport(version, await checkDatabase())
  // HTTP 200 whenever the process can answer. Render treats any
  // non-2xx health check as a failed instance; a paused free-tier
  // Supabase project must not fail the deploy or restart-loop the
  // service. Dependency health stays in `status` / `checks.database`.
  return NextResponse.json(report, {
    status: 200,
    headers: { 'Cache-Control': 'no-store' },
  })
}
