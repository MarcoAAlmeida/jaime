// The chat rooms are switched off (shared/rooms.ts). Their tests run
// only when NUXT_PUBLIC_ROOMS_ENABLED=true, for the build under test too.
export const ROOMS_ENABLED = process.env.NUXT_PUBLIC_ROOMS_ENABLED === 'true'

// Specs that only exercise the rooms or @jah inside them.
export const ROOM_SPECS = [
  'ascii-panel.spec.ts',
  'chat-interface.spec.ts',
  'composition.spec.ts',
  'jah-cards.spec.ts',
  'jah-chat.spec.ts',
  'jam-audio.spec.ts',
  'mobile-rooms.spec.ts',
  'multi-client.spec.ts',
  'pattern-loading.spec.ts',
  'strudel-parity.spec.ts',
]
