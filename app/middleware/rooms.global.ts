import { isRoomPath } from '#shared/rooms'

// Client-side navigation to a room while the rooms are switched off
// (see shared/rooms.ts) gets the same 404 the server gives.
export default defineNuxtRouteMiddleware((to) => {
  if (!useRuntimeConfig().public.roomsEnabled && isRoomPath(to.path))
    return abortNavigation(createError({ statusCode: 404, statusMessage: 'Page not found', fatal: true }))
})
