// The chat rooms (JAM, the Composition Room) and @jah, which lives in
// them, are switched off until they are refactored. Off unless
// NUXT_PUBLIC_ROOMS_ENABLED=true, which also brings their tests back
// (playwright.config.ts, vitest.config.ts).

// Room pages and the two WebSocket endpoints behind them.
export const ROOM_PATH = /^\/(?:app\/(?:composition|jam)|composition|room)(?:\/|$)/

export function isRoomPath(path: string): boolean {
  return ROOM_PATH.test(path)
}
