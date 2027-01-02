// The operator's shortcuts to sites used during development. Served only
// by /api/admin/shortcuts, so the links never reach anyone else's browser.
export type ShortcutLogo = 'trello' | 'cloudflare' | 'claude' | 'youtube' | 'tiktok' | 'canva' | 'comfyui' | 'github'

export interface Shortcut {
  label: string
  description: string
  url: string
  logo: ShortcutLogo
}
