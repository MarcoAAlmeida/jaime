import { isRoomPath } from '#shared/rooms'

// Room pages and WebSockets answer 404 while the rooms are switched off.
export default defineEventHandler((event) => {
  if (!useRuntimeConfig(event).public.roomsEnabled && isRoomPath(event.path.split('?')[0]!))
    throw createError({ statusCode: 404, statusMessage: 'Page not found' })
})
