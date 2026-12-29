// GET /callouts/:key — the link Marco shares. It leaves the key in a cookie,
// so the page, its sounds and pictures open without an account. A link that
// was replaced or turned off lands on the page too, which says so.
export default defineEventHandler(async (event) => {
  const key = getRouterParam(event, 'key') ?? ''
  if (await isCalloutKey(event, key))
    setCookie(event, CALLOUT_COOKIE, key, { httpOnly: true, secure: true, sameSite: 'lax', path: '/', maxAge: 60 * 60 * 24 * 180 })
  setResponseHeaders(event, { 'cache-control': 'no-store', 'referrer-policy': 'no-referrer' })
  return sendRedirect(event, '/voxscope/callouts', 302)
})
