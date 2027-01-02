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
    label: 'YouTube Studio',
    description: 'The Pulp Fighter channel',
    url: 'https://studio.youtube.com/channel/UC8ecDcclI4kh3llwykyqTMA/videos/upload?filter=%5B%5D&sort=%7B%22columnType%22%3A%22date%22%2C%22sortOrder%22%3A%22DESCENDING%22%7D',
    logo: 'youtube',
  },
  {
    label: 'TikTok app',
    description: 'The uploader, in Sandbox mode',
    url: 'https://developers.tiktok.com/app/7725593023555373063/sandbox/7725569244125005842#app-details',
    logo: 'tiktok',
  },
  {
    label: 'Canva',
    description: 'The Pulp Fight folder',
    url: 'https://www.canva.com/folder/FAHfKcoHsqk',
    logo: 'canva',
  },
  // Runs on Marco's laptop, so the link works only there, while ComfyUI is open.
  {
    label: 'ComfyUI',
    description: 'On this laptop, port 8199',
    url: 'http://127.0.0.1:8199',
    logo: 'comfyui',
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
