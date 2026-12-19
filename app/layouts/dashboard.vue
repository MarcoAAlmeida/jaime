<script setup lang="ts">
import type { NavigationMenuItem } from '@nuxt/ui'

// Tools shell — persistent collapsible/resizable sidebar. The chat rooms
// (Composition Room, JAM) still work at their own URLs but are out of the
// navigation until they are refactored.
const route = useRoute()

const items = computed<NavigationMenuItem[][]>(() => [
  [
    { label: 'Home', icon: 'i-lucide-house', to: '/' },
    {
      label: 'Patterns',
      icon: 'i-lucide-library',
      to: '/app/patterns',
      active: route.path === '/app/patterns'
    },
    { label: 'Articles', icon: 'i-lucide-newspaper', to: '/articles' },
    { label: 'Docs', icon: 'i-lucide-book-open', to: '/docs' }
  ],
  [
    {
      label: 'Community',
      icon: 'i-lucide-mail',
      to: '/signup'
    }
  ]
])
</script>

<template>
  <UDashboardGroup storage-key="jaime-shell">
    <UDashboardSidebar collapsible resizable>
      <template #header>
        <NuxtLink to="/" aria-label="jaime home">
          <Logo />
        </NuxtLink>
      </template>

      <template #default="{ collapsed }">
        <UNavigationMenu
          :collapsed="collapsed"
          :items="items"
          color="neutral"
          orientation="vertical"
        />
      </template>

      <template #footer="{ collapsed }">
        <AuthLink :block="!collapsed" />
        <UColorModeButton :class="collapsed ? '' : 'ml-auto'" />
      </template>
    </UDashboardSidebar>

    <slot />
  </UDashboardGroup>
</template>
