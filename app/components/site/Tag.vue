<script setup lang="ts">
import { TAGS, type TagName } from '#shared/tags'

// One colour for each of the three groups, everywhere.
const props = defineProps<{ tag: TagName, count?: number }>()
const { tagName } = useLanguage()
const COLORS = {
  subject: 'text-(--mint-text) bg-(--mint-text)/13 hover:bg-(--mint-text)/26',
  world: 'text-(--accent-text) bg-(--accent-text)/13 hover:bg-(--accent-text)/26',
  craft: 'text-(--denim-text) bg-(--denim-text)/13 hover:bg-(--denim-text)/26'
}
const color = computed(() => COLORS[TAGS[props.tag].group])
</script>

<template>
  <NuxtLink
    :to="`/tags/${tag}`"
    class="inline-flex items-center gap-1.5 rounded-lg font-bold"
    :class="[color, count === undefined ? 'min-h-8 px-2.5 text-sm' : 'min-h-11 px-3.5']"
    data-testid="tag"
  >
    {{ tagName(tag) }}<span v-if="count !== undefined" class="font-normal">{{ count }}</span>
  </NuxtLink>
</template>
