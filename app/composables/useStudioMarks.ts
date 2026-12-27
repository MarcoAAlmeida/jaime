import type { StudioMark } from '#shared/studio'

/** Marco's marks on a run: shown at once, saved in the background, one at a time per item. */
export function useStudioMarks(id: string, saved: StudioMark[]) {
  const marks = reactive<Record<string, StudioMark>>(Object.fromEntries(saved.map(m => [m.item, { ...m }])))
  const failed = ref(new Set<string>())
  const saving = ref(0)
  const queue = new Map<string, Promise<void>>()
  const markOf = (item: string): StudioMark => marks[item] ?? { item, verdict: null, pick: null, note: '' }

  function setMark(item: string, change: Partial<StudioMark>) {
    marks[item] = { ...markOf(item), ...change }
    const next = (queue.get(item) ?? Promise.resolve()).then(async () => {
      saving.value++
      try {
        await $fetch(`/api/studio/runs/${id}/marks`, { method: 'PUT', body: marks[item] })
        failed.value.delete(item)
      }
      catch { failed.value.add(item) }
      finally { saving.value-- }
    })
    queue.set(item, next)
  }
  const retry = () => [...failed.value].forEach(item => setMark(item, {}))
  const toggle = (item: string, verdict: 'accept' | 'reject', pick: string | null = null) => {
    const now = markOf(item)
    const same = now.verdict === verdict && now.pick === pick
    setMark(item, same ? { verdict: null, pick: null } : { verdict, pick })
  }

  return { markOf, setMark, toggle, failed, saving, retry }
}

export type StudioMarks = ReturnType<typeof useStudioMarks>
