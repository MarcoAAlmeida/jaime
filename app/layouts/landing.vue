<script setup lang="ts">
import { SECTIONS } from '#shared/items'
import { isOperator } from '#shared/operator'

// Public shell (homepage, sections, notes, tags, signup): the logo, the four
// sections, search and language above; theme, account and credits below.
const { user } = useAuth()
const { portuguese, t } = useLanguage()
const searching = ref(false)

const links = computed(() => [
  { label: t(SECTIONS.play.title), to: '/play' },
  { label: t(SECTIONS.watch.title), to: '/watch' },
  { label: t(SECTIONS.listen.title), to: '/listen' },
  { label: t(SECTIONS.read.title), to: '/notes' },
  // Marco's own pages, so only Marco sees them in the menu.
  ...(isOperator(user.value)
    ? [{ label: 'Studio', to: '/studio' }, { label: 'Voxscope', to: '/voxscope' }, { label: 'Shortcuts', to: '/shortcuts' }]
    : [])
])

useHead({ htmlAttrs: { lang: () => portuguese.value ? 'pt-BR' : 'en' } })
defineShortcuts({ '/': () => { searching.value = true } })
</script>

<template>
  <div class="flex min-h-screen flex-col max-lg:[--ui-header-height:6.75rem]">
    <header class="bg-default border-default sticky top-0 z-50 border-b">
      <div class="mx-auto flex max-w-7xl flex-wrap items-center gap-x-2 px-4 py-2 sm:gap-x-5 sm:px-6 lg:h-(--ui-header-height) lg:flex-nowrap lg:px-8 lg:py-0">
        <NuxtLink to="/" class="mr-auto lg:mr-0" aria-label="jaime.stream">
          <Logo wordmark class="max-sm:[&>span]:text-lg" />
        </NuxtLink>
        <nav :aria-label="t('Sections')" class="order-last w-full overflow-x-auto lg:order-none lg:mr-auto lg:w-auto">
          <ul class="flex justify-between gap-0.5 lg:justify-start">
            <li v-for="link in links" :key="link.to">
              <NuxtLink
                :to="link.to"
                class="text-highlighted hover:bg-accented flex min-h-11 items-center rounded-lg px-3 font-bold"
                active-class="bg-accented"
              >
                {{ link.label }}
              </NuxtLink>
            </li>
          </ul>
        </nav>
        <UButton
          icon="i-lucide-search"
          color="neutral"
          variant="outline"
          class="text-muted min-h-11 rounded-full px-3.5"
          :aria-label="t('Search')"
          data-testid="open-search"
          @click="searching = true"
        >
          <span class="max-sm:hidden">{{ t('Search') }}</span>
        </UButton>
        <SiteLanguage />
      </div>
    </header>

    <UMain class="flex-1">
      <slot />
    </UMain>

    <footer class="border-default text-muted border-t">
      <div class="mx-auto flex max-w-7xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-6 text-sm sm:px-6 lg:px-8">
        <p>{{ t('A studio by Marco Almeida. jah is the house lion.') }} © {{ new Date().getFullYear() }}</p>
        <NuxtLink to="/copyright" class="py-2 underline">
          {{ t('Copyright') }}
        </NuxtLink>
        <div class="flex items-center gap-1 sm:ml-auto">
          <UColorModeButton />
          <AuthLink />
        </div>
      </div>
    </footer>

    <SiteSearch v-model:open="searching" />
  </div>
</template>
