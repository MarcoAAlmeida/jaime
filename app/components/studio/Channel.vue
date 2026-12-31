<script setup lang="ts">
import type { StudioChannel } from '#shared/studio'

// Marco's marker: wanted on a channel, or in the art bible. It does nothing by itself.
const props = defineProps<{ channel: StudioChannel, on: boolean, label: string }>()
defineEmits<{ toggle: [] }>()

// Their own logos, from theSVG Color. TikTok's note is black or white, to suit the theme.
// `grey`: YouTube's red turns into a grey too dark to see on the dark theme.
const CHANNELS: Record<StudioChannel, { name: string, off: string, on: string, grey?: string, icons: [string] | [string, string] }> = {
  youtube: { name: 'YouTube', off: 'Want it on YouTube', on: 'Wanted on YouTube', grey: 'dark:[filter:grayscale(1)_brightness(2.2)]', icons: ['i-thesvg-color-youtube'] },
  tiktok: { name: 'TikTok', off: 'Want it on TikTok', on: 'Wanted on TikTok', icons: ['i-thesvg-color-tiktok-light', 'i-thesvg-color-tiktok-dark'] },
  bible: { name: 'For the bible', off: 'Mark for the bible', on: 'Marked for the bible', icons: ['i-thesvg-color-canva'] },
}
const about = computed(() => CHANNELS[props.channel])
</script>

<template>
  <UButton
    size="xs"
    color="neutral"
    :variant="on ? 'soft' : 'ghost'"
    :aria-label="`${about.name}: ${label}`"
    :aria-pressed="on"
    :title="on ? about.on : about.off"
    :data-testid="`studio-${channel}`"
    @click="$emit('toggle')"
  >
    <span class="inline-flex" :class="on ? '' : ['opacity-50 grayscale', about.grey]">
      <UIcon :name="about.icons[0]" class="size-4" :class="{ 'dark:hidden': about.icons[1] }" />
      <UIcon v-if="about.icons[1]" :name="about.icons[1]" class="hidden size-4 dark:block" />
    </span>
  </UButton>
</template>
