<script setup lang="ts">
import { SECTION_NAMES, SECTIONS, searchItems, searchTags, type SiteItem } from '#shared/items'
import { TAGS, type TagName } from '#shared/tags'

// Search over everything on the site, in both languages. The list is fetched
// when the box first opens.
const open = defineModel<boolean>('open', { default: false })
const { t, titleOf, textOf } = useLanguage()
const query = ref('')
const items = ref<SiteItem[]>([])
const failed = ref(false)
const SHOWN = 6
const START: TagName[] = ['pulp-fight', 'jah', 'two-player', 'voices', 'video', 'lora', 'rhythm']

watch(open, async (isOpen) => {
  if (!isOpen || items.value.length) return
  failed.value = false
  items.value = await $fetch('/api/items').catch(() => {
    failed.value = true
    return []
  })
})
const route = useRoute()
watch(() => route.fullPath, () => { open.value = false })

const used = computed(() => (Object.keys(TAGS) as TagName[]).filter(tag => items.value.some(i => i.tags.includes(tag))))
const tags = computed(() => query.value.trim() ? searchTags(used.value, query.value) : START)
const found = computed(() => searchItems(items.value, query.value))
const groups = computed(() => SECTION_NAMES
  .map(name => ({ name, items: found.value.filter(i => i.section === name) }))
  .filter(group => group.items.length))
</script>

<template>
  <UModal
    v-model:open="open"
    :title="t('Search')"
    :description="t('Search')"
    :ui="{ content: 'top-[7vh] max-h-[82vh] max-w-2xl translate-y-0 divide-y-0' }"
  >
    <template #content>
      <div class="flex min-h-0 flex-col" data-testid="search">
        <div class="border-default flex gap-2 border-b p-3">
          <UInput
            v-model="query"
            autofocus
            size="xl"
            variant="none"
            icon="i-lucide-search"
            class="grow"
            :placeholder="t('Try dalva, tempo or two-player')"
            :aria-label="t('Search')"
            autocomplete="off"
          />
          <UButton :label="t('Close')" color="neutral" variant="soft" class="min-h-11" @click="open = false" />
        </div>
        <div class="flex flex-col gap-5 overflow-y-auto p-4">
          <div v-if="tags.length">
            <h3 v-if="!query.trim()" class="text-highlighted mb-2 text-lg font-bold">
              {{ t('Or start with a tag') }}
            </h3>
            <div class="flex flex-wrap gap-2">
              <SiteTag v-for="tag in tags" :key="tag" :tag="tag" @click="open = false" />
            </div>
          </div>
          <section v-for="group in groups" :key="group.name">
            <h3 class="text-highlighted text-lg font-bold">
              {{ t(SECTIONS[group.name].title) }}
            </h3>
            <NuxtLink
              v-for="item in group.items.slice(0, SHOWN)"
              :key="item.id"
              :to="item.film?.vertical ? '/watch' : item.to"
              class="group border-default block border-b py-2"
              data-testid="search-result"
              @click="open = false"
            >
              <span class="text-highlighted block font-bold group-hover:underline">{{ titleOf(item) }}</span>
              <span v-if="item.text" class="text-muted line-clamp-2 text-sm">{{ textOf(item) }}</span>
            </NuxtLink>
            <p v-if="group.items.length > SHOWN" class="text-muted mt-2 text-sm">
              {{ t('And {n} more', group.items.length - SHOWN) }}
            </p>
          </section>
          <p v-if="failed" role="alert">
            {{ t('The search couldn\'t be loaded just now. Close it and try again.') }}
          </p>
          <p v-else-if="query.trim() && items.length && !groups.length">
            {{ t('Nothing found. Try a shorter word, or a tag.') }}
          </p>
        </div>
      </div>
    </template>
  </UModal>
</template>
