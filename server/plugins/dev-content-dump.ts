// Clicking to a note makes the browser download the notes as an SQL dump.
// @nuxt/content serves it from the ASSETS binding when there is one, but in
// dev that points at the build output and answers with an empty 404, so
// every note is "not found" until a refresh. Without the binding it falls
// back to the dump it keeps in .nuxt. Dev only; the Worker keeps ASSETS.
export default defineNitroPlugin((nitroApp) => {
  if (!import.meta.dev) return
  nitroApp.hooks.hook('request', (event) => {
    const env = event.context.cloudflare?.env as Record<string, unknown> | undefined
    if (env) delete env.ASSETS
  })
})
