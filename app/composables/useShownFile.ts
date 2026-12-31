import { shownFile } from '#shared/studio'

/**
 * The file a link asks for (?show=…): `open` brings it on the page, and the
 * element with its name in data-file is scrolled to. Pictures above it that are
 * still loading would push it away, so it is held in place until he does something.
 */
export function useShownFile(open: (file: string) => void) {
  const route = useRoute()
  const shown = computed(() => shownFile(route.query.show))
  let release = () => {}

  function hold(file: string) {
    release()
    const find = () => [...document.querySelectorAll<HTMLElement>('[data-file]')].find(e => e.dataset.file === file)
    const center = () => find()?.scrollIntoView({ block: 'center' })
    const observer = new ResizeObserver(center)
    const events = ['wheel', 'touchstart', 'pointerdown', 'keydown']
    const timer = setTimeout(() => release(), 6000)
    release = () => {
      observer.disconnect()
      clearTimeout(timer)
      events.forEach(e => removeEventListener(e, release))
    }
    events.forEach(e => addEventListener(e, release, { passive: true }))
    observer.observe(document.body)
    center()
  }
  if (shown.value) open(shown.value)
  onMounted(() => shown.value && hold(shown.value))
  watch(shown, async (file) => {
    if (!file) return
    open(file)
    await nextTick()
    hold(file)
  })
  onBeforeUnmount(() => release())
  return shown
}
