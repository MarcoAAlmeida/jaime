// Nitro's cloudflare-durable preset calls this once per Durable Object
// construction (hibernation wake or cold start). It is the only way to
// reach the storage handle given how this preset is wired, and this
// capture must stay synchronous (no await before it).
export default defineNitroPlugin((nitroApp) => {
  nitroApp.hooks.hook('cloudflare:durable:init', (_durable, { state, env }) => {
    setDurableStorage(state.storage)
    setDurableEnv(env as Env)
  })
})
