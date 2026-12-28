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
  {
    label: 'jaime',
    description: 'The site and the research notes',
    url: 'https://github.com/MarcoAAlmeida/jaime',
    logo: 'github',
  },
  {
    label: 'jaime-games',
    description: 'The games site',
    url: 'https://github.com/MarcoAAlmeida/jaime-games',
    logo: 'github',
  },
  {
    label: 'boterie',
    description: 'The art studio',
    url: 'https://github.com/MarcoAAlmeida/boterie',
    logo: 'github',
  },
  {
    label: 'pulp-fight',
    description: 'The fighting game, on IKEMEN GO',
    url: 'https://github.com/MarcoAAlmeida/pulp-fight',
    logo: 'github',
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
