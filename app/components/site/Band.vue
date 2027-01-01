<script setup lang="ts">
// A full-width part of the homepage, with its heading and a link to the rest.
defineProps<{ title: string, text?: string, more?: string, to?: string, alt?: boolean }>()
</script>

<template>
  <section class="border-default border-t" :class="{ 'bg-muted [&_article]:bg-default': alt }">
    <div class="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-16">
      <div class="mb-6 flex flex-wrap items-baseline justify-between gap-x-5 gap-y-1">
        <h2 class="text-highlighted text-3xl font-extrabold tracking-[-0.03em] lg:text-4xl">
          {{ title }}
        </h2>
        <p v-if="text" class="text-muted max-sm:order-last max-sm:w-full sm:grow">
          {{ text }}
        </p>
        <NuxtLink v-if="more" :to="to" class="text-(--accent-text) py-2 font-bold hover:underline">
          {{ more }}
        </NuxtLink>
      </div>
      <slot />
    </div>
  </section>
</template>
