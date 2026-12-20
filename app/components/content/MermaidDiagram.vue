<script setup lang="ts">
// A ```mermaid block in a research note ends up here (see toNote in
// scripts/lib/research-notes.ts). GitHub draws the same block itself.
// The library is large, so only pages with a diagram load it.
const props = defineProps<{ code: string }>()

const svg = ref('')
const failed = ref(false)
const colorMode = useColorMode()
const id = `mermaid-${useId().replace(/[^\w-]/g, '')}`

async function draw() {
  try {
    const { default: mermaid } = await import('mermaid')
    await nextTick() // the theme's colours are on <html> by now
    const css = getComputedStyle(document.documentElement)
    const color = (name: string) => css.getPropertyValue(name).trim()
    await document.fonts.ready
    mermaid.initialize({
      startOnLoad: false,
      securityLevel: 'strict',
      theme: 'base',
      flowchart: { wrappingWidth: 260, rankSpacing: 32, nodeSpacing: 32 },
      themeVariables: {
        darkMode: colorMode.value === 'dark',
        fontSize: '16px',
        background: color('--bg'),
        primaryColor: color('--surface-raised'),
        primaryTextColor: color('--ink'),
        primaryBorderColor: color('--mint-text'),
        lineColor: color('--accent-text'),
        textColor: color('--ink'),
        edgeLabelBackground: color('--surface'),
      },
    })
    svg.value = (await mermaid.render(id, props.code)).svg
  }
  catch (error) {
    console.error(error)
    failed.value = true
  }
}

onMounted(draw)
watch(() => colorMode.value, draw)
</script>

<template>
  <figure class="sticker bg-elevated not-prose my-8 overflow-x-auto rounded-2xl p-4 sm:p-6" data-testid="mermaid">
    <!-- Drawn by mermaid from our own markdown, in its strict mode. -->
    <!-- eslint-disable-next-line vue/no-v-html -->
    <div v-if="svg" class="flex justify-center [&_svg]:h-auto [&_svg]:max-w-full" v-html="svg" />
    <pre v-else class="text-sm" :class="failed ? '' : 'opacity-50'">{{ code }}</pre>
  </figure>
</template>
