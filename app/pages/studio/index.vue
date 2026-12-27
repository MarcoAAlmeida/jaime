<script setup lang="ts">
import type { StudioRunSummary } from '#shared/studio'

// The studio's review tool. Not-found for anyone but Marco, like /admin.
definePageMeta({ layout: 'landing', middleware: 'operator' })
useSeoMeta({ title: 'Studio — jaime', robots: 'noindex' })

const { data: runs, error } = await useFetch<StudioRunSummary[]>('/api/studio/runs')
</script>

<template>
  <UContainer class="py-10">
    <h1 class="font-display text-highlighted mb-6 text-3xl font-bold">
      Studio
    </h1>
    <UAlert v-if="error" color="error" title="Couldn't load the runs" :description="error.message" />
    <p v-else-if="!runs?.length" class="text-muted">
      No runs yet.
    </p>
    <ul v-else class="divide-default divide-y">
      <li v-for="r in runs" :key="r.run">
        <NuxtLink :to="`/studio/${r.run}`" class="hover:bg-elevated flex justify-between gap-4 px-2 py-4" data-testid="studio-run">
          <span class="text-highlighted font-bold">{{ r.title }}</span>
          <span class="text-muted">{{ r.createdAt.slice(0, 10) }}</span>
        </NuxtLink>
      </li>
    </ul>
  </UContainer>
</template>
