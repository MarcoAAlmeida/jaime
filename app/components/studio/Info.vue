<script setup lang="ts">
import type { StudioInfo } from '#shared/studio'
import { isSound, pictureLink } from '#shared/studio'

// How one file was made, laid out like Civitai's "Generation data": models,
// then the prompt, then the settings as labels.
const props = defineProps<{ run: string, file: string, label: string }>()
const open = defineModel<boolean>('open', { required: true })

const { data: info, error, status } = useFetch<StudioInfo | null>(`/api/studio/runs/${props.run}/info/${props.file}`, { server: false, lazy: true, key: `studio-info-${props.run}-${props.file}` })
const url = (file: string) => `/api/studio/runs/${props.run}/files/${file}`

const full = reactive(new Set<string>())
const isLong = (s: string) => s.length > 220 || s.split('\n').length > 4
const texts = computed(() => [
  { id: 'prompt', title: 'Prompt', text: info.value?.prompt, tag: info.value?.workflow, code: false },
  { id: 'negative', title: 'Negative prompt', text: info.value?.negative, tag: undefined, code: false },
  { id: 'source', title: 'Source script', text: info.value?.source?.text, tag: info.value?.source?.path, code: true },
].filter(t => t.text || (t.id === 'source' && t.tag)))

const everything = computed(() => {
  const i = info.value
  if (!i) return ''
  return [
    i.prompt,
    i.negative && `Negative prompt: ${i.negative}`,
    i.resources?.length && `Resources: ${i.resources.map(r => [r.name, r.version, r.strength].filter(x => x !== undefined).join(' ')).join(', ')}`,
    i.refs?.length && `References: ${i.refs.map(r => r.label).join(', ')}`,
    i.meta?.length && i.meta.map(m => `${m.label}: ${m.value}`).join(', '),
    i.parts?.length && `Made of:\n${i.parts.map(p => `- ${[p.label, p.note].filter(Boolean).join(', ')}${p.run && p.file ? ` ${location.origin}${pictureLink(p.run, p.file)}` : ''}`).join('\n')}`,
    i.source && `Source script: ${i.source.path}${i.source.commit ? ` (${i.source.commit})` : ''}`,
    `Link: ${location.origin}${pictureLink(props.run, props.file)}`,
  ].filter(Boolean).join('\n\n')
})

const copied = ref('')
async function copy(id: string, text: string) {
  try {
    await navigator.clipboard.writeText(text)
    copied.value = id
  }
  catch { copied.value = '' }
}
</script>

<template>
  <UModal v-model:open="open" :title="label" description="Generation data" :ui="{ content: 'sm:max-w-xl', body: 'flex flex-col gap-5' }">
    <template #body>
      <p v-if="error" class="text-error">
        This couldn't be loaded.
      </p>
      <p v-else-if="status !== 'success'" class="text-muted">
        Loading…
      </p>
      <p v-else-if="!info" class="text-muted" data-testid="studio-info-none">
        Not recorded for this one.
      </p>
      <template v-else>
        <section v-if="info.resources?.length">
          <h3 class="mb-2 font-bold">
            Resources used
          </h3>
          <ul class="flex flex-col gap-2">
            <li v-for="(r, i) in info.resources" :key="i" class="flex items-start justify-between gap-3">
              <span class="min-w-0 break-words">{{ r.name }}<span v-if="r.version" class="text-muted block text-sm">{{ r.version }}</span></span>
              <span class="flex shrink-0 gap-1">
                <UBadge :label="r.type" color="neutral" variant="soft" size="sm" class="uppercase" />
                <UBadge v-if="r.strength !== undefined" :label="String(r.strength)" color="neutral" variant="soft" size="sm" />
              </span>
            </li>
          </ul>
        </section>

        <section v-if="info.refs?.length">
          <h3 class="mb-2 font-bold">
            References
          </h3>
          <ul class="flex flex-wrap gap-3">
            <li v-for="(r, i) in info.refs" :key="i" class="w-24 text-sm">
              <a v-if="r.file && !isSound(r.file)" :href="url(r.file)" target="_blank" :aria-label="`Open ${r.label}`">
                <img :src="url(r.file)" :alt="r.label" class="mb-1 h-24 w-full rounded object-cover">
              </a>
              <span class="text-muted break-words">{{ r.label }}</span>
            </li>
          </ul>
        </section>

        <section v-if="info.parts?.length">
          <h3 class="mb-2 font-bold">
            Made of
          </h3>
          <ol class="flex list-inside list-decimal flex-col gap-1" data-testid="studio-parts">
            <li v-for="(p, i) in info.parts" :key="i">
              <NuxtLink v-if="p.run && p.file" :to="pictureLink(p.run, p.file)" class="text-primary underline">
                {{ p.label }}
              </NuxtLink>
              <template v-else>
                {{ p.label }}
              </template>
              <span v-if="p.note" class="text-muted ml-2 text-sm">{{ p.note }}</span>
            </li>
          </ol>
        </section>

        <section v-for="t in texts" :key="t.id">
          <div class="mb-1 flex flex-wrap items-center gap-2">
            <h3 class="font-bold">
              {{ t.title }}
            </h3>
            <UBadge v-if="t.tag" :label="t.tag" color="neutral" variant="soft" size="sm" :class="{ uppercase: !t.code }" />
            <UButton v-if="t.text" :icon="copied === t.id ? 'i-lucide-check' : 'i-lucide-copy'" :aria-label="`Copy: ${t.title}`" size="xs" color="neutral" variant="ghost" class="ml-auto" @click="copy(t.id, t.text)" />
          </div>
          <template v-if="t.text">
            <pre v-if="t.code && full.has(t.id)" class="bg-elevated max-h-80 overflow-auto rounded p-2 text-xs">{{ t.text }}</pre>
            <p v-else-if="!t.code" class="text-muted text-sm break-words whitespace-pre-wrap" :class="{ 'line-clamp-3': isLong(t.text) && !full.has(t.id) }">
              {{ t.text }}
            </p>
            <UButton v-if="t.code || isLong(t.text)" :label="full.has(t.id) ? 'Show less' : t.code ? 'Show the script' : 'Show more'" size="xs" variant="link" class="px-0" @click="full.has(t.id) ? full.delete(t.id) : full.add(t.id)" />
          </template>
        </section>

        <section v-if="info.meta?.length || info.source?.commit">
          <h3 class="mb-2 font-bold">
            Other metadata
          </h3>
          <div class="flex flex-wrap gap-2">
            <UBadge v-for="m in info.meta" :key="m.label" :label="`${m.label}: ${m.value}`" color="neutral" variant="soft" size="sm" class="uppercase" />
            <UBadge v-if="info.source?.commit" :label="`Commit: ${info.source.commit}`" color="neutral" variant="soft" size="sm" class="uppercase" />
          </div>
        </section>
      </template>
    </template>
    <template v-if="info" #footer>
      <UButton :icon="copied === 'all' ? 'i-lucide-check' : 'i-lucide-copy'" :label="copied === 'all' ? 'Copied' : 'Copy all'" size="sm" color="neutral" variant="soft" @click="copy('all', everything)" />
    </template>
  </UModal>
</template>
