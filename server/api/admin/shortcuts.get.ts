import type { Shortcut } from '#shared/shortcuts'
import { requireOperator } from '../../utils/adminAuth'

const SHORTCUTS: Shortcut[] = [
  {
    label: 'Trello',
    description: 'The jaime.stream board',
    url: 'https://trello.com/b/SaSDl0es/jaimestream',
    logo: 'trello',
  },
  {
    label: 'Cloudflare',
    description: 'Workers and Pages',
    url: 'https://dash.cloudflare.com/6adc5558f4a1a795f736e4a2388f7e79/workers-and-pages',
    logo: 'cloudflare',
  },
  {
    label: 'Claude Code',
    description: 'A session on the web',
    url: 'https://claude.ai/code/session_018b8TXsZi8fMifYER5B1zDv',
    logo: 'claude',
  },
]

// GET /api/admin/shortcuts — the operator's development links; 404 for
// anyone else.
export default defineEventHandler(async (event): Promise<Shortcut[]> => {
  const db = usePatternsDb(event)
  await assertPatternsMigrated(db)
  await requireOperator(event)
  return SHORTCUTS
})
