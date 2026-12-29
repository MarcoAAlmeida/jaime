<script setup lang="ts">
// The operator's link to the callouts page, for people without an account:
// to copy, or as a QR code. One link at a time.
const open = ref(false)
const key = ref<string | null>()
const working = ref(false)
const problem = ref('')
const picture = ref('')
const { copied, canShare, share, copyLink } = useShareLink()
const url = computed(() => key.value ? `${location.origin}/callouts/${key.value}` : '')

async function ask(method: 'GET' | 'POST' | 'DELETE') {
  working.value = true
  problem.value = ''
  try {
    key.value = (await $fetch<{ key: string | null }>('/api/voxscope/callouts/link', { method })).key
    picture.value = key.value ? `data:image/svg+xml,${encodeURIComponent((await import('uqr')).renderSVG(url.value, { border: 3 }))}` : ''
  }
  catch {
    problem.value = 'That didn\'t work. Try again.'
  }
  working.value = false
}
watch(open, on => on && ask('GET'))
</script>

<template>
  <UModal v-model:open="open" title="Share this page" description="Anyone with the link can listen, record and replace takes, without an account.">
    <UButton label="Share" icon="i-lucide-qr-code" color="neutral" variant="outline" data-testid="callouts-share" />
    <template #body>
      <div class="flex flex-col items-center gap-4">
        <template v-if="key">
          <img :src="picture" alt="QR code of the link" class="w-64 rounded-lg" data-testid="callouts-qr">
          <UInput :model-value="url" readonly class="w-full" aria-label="Link" data-testid="callouts-link" @focus="(e: FocusEvent) => (e.target as HTMLInputElement).select()" />
          <div class="flex flex-wrap justify-center gap-2">
            <UButton :label="copied ? 'Copied' : 'Copy the link'" :icon="copied ? 'i-lucide-check' : 'i-lucide-copy'" @click="copyLink(url)" />
            <UButton v-if="canShare" label="Send" icon="i-lucide-share-2" color="neutral" variant="outline" @click="share(url, 'Callouts')" />
          </div>
          <div class="border-default flex w-full flex-wrap justify-center gap-2 border-t pt-4">
            <UButton label="Replace with a new link" color="neutral" variant="ghost" size="sm" :disabled="working" @click="ask('POST')" />
            <UButton label="Turn it off" color="error" variant="ghost" size="sm" :disabled="working" @click="ask('DELETE')" />
          </div>
          <p class="text-muted text-center text-xs">
            Either one stops the current link, also for those who already opened it. Their takes stay.
          </p>
        </template>
        <UButton v-else-if="key === null" label="Make a link" icon="i-lucide-link" size="lg" :loading="working" @click="ask('POST')" />
        <p v-if="problem" class="text-error text-sm" role="alert">
          {{ problem }}
        </p>
      </div>
    </template>
  </UModal>
</template>
