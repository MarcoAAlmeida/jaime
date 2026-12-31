<script setup lang="ts">
import type { StudioClearing, StudioRunEntry } from '#shared/studio'
import type { StudioClearingAction } from '~/utils/studioFilter'

// Asks before removing pictures or whole sessions, with what each would lose.
const props = defineProps<{ runs: StudioRunEntry[], action: StudioClearingAction }>()
const emit = defineEmits<{ done: [] }>()
const open = defineModel<boolean>('open', { required: true })

interface Plan { run: string, title: string, clearing: StudioClearing }
const plans = ref<Plan[]>([])
const problem = ref('')
const loading = ref(false)
const working = ref(false)
const anyway = ref(false)
const whole = computed(() => props.action === 'all')

async function load() {
  loading.value = true
  anyway.value = false
  try {
    plans.value = await Promise.all(props.runs.map(async r => ({ run: r.run, title: r.title, clearing: await $fetch<StudioClearing>(`/api/studio/runs/${r.run}/clearing`) })))
  }
  catch {
    plans.value = []
    problem.value = 'Couldn\'t read what is stored. Close this and try again.'
  }
  finally { loading.value = false }
}
watch(open, (now) => {
  if (!now) return
  problem.value = ''
  load()
})

const TEXTS: Record<StudioClearingAction, { title: string, about: string }> = {
  rejected: { title: 'Clear rejected files?', about: 'This removes the pictures, films and sounds you rejected from the studio for good. Accepted and unmarked ones, marks and notes stay, and so does anything marked for the bible.' },
  unchosen: { title: 'Clear unchosen tries?', about: 'Where you accepted one try of a fighter\'s drawing, this removes its other tries from the studio for good. The accepted try, marks and notes stay, and so does every drawing without an accepted try, and anything marked for the bible.' },
  all: { title: '', about: 'This removes their files, marks and notes from the studio for good. The R2 archive and the files on your computer stay.' },
}
/** A session with pictures for the bible is never deleted. */
const isKept = (p: Plan) => whole.value && p.clearing.bible > 0
const going = computed(() => plans.value.filter(p => !isKept(p)))
const amountOf = (p: Plan) => p.clearing[props.action]
const total = computed(() => going.value.reduce((t, p) => ({ files: t.files + amountOf(p).files, bytes: t.bytes + amountOf(p).bytes }), { files: 0, bytes: 0 }))
const unarchived = computed(() => whole.value ? going.value.reduce((n, p) => n + p.clearing.unarchived.length, 0) : 0)
const count = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`
const nothing = computed(() => whole.value && plans.value.length > 0 && !going.value.length)
const title = computed(() => nothing.value ? 'Nothing to delete' : whole.value ? `Delete ${count(plans.value.length ? going.value.length : props.runs.length, 'session')}?` : TEXTS[props.action].title)
const ready = computed(() => !loading.value && going.value.length > 0 && (whole.value || total.value.files > 0) && (!unarchived.value || anyway.value))

async function confirm() {
  working.value = true
  problem.value = ''
  try {
    for (const p of going.value) {
      if (whole.value) await $fetch(`/api/studio/runs/${p.run}`, { method: 'DELETE', query: { files: p.clearing.all.files, unarchived: p.clearing.unarchived.length } })
      else if (amountOf(p).files) await $fetch(`/api/studio/runs/${p.run}/${props.action}`, { method: 'DELETE', query: { files: amountOf(p).files } })
    }
    open.value = false
  }
  catch (e) {
    problem.value = (e as { statusCode?: number }).statusCode === 409
      ? 'A session has changed since you opened this. Close it and look again.'
      : 'Something went wrong, and part of it may already be removed. Close this and look at the list.'
    plans.value = []
  }
  finally {
    working.value = false
    emit('done')
  }
}
</script>

<template>
  <UModal v-model:open="open" :title="title" :dismissible="!working" :close="!working">
    <template #body>
      <div class="flex flex-col gap-4" data-testid="studio-clearing">
        <p v-if="!nothing">
          {{ TEXTS[action].about }}
        </p>
        <p v-if="plans.some(isKept)">
          A session with pictures for the bible stays whole. To delete it, turn off their Canva icon first.
        </p>
        <p v-if="loading" class="text-muted">
          Counting…
        </p>
        <ul v-else class="divide-default max-h-60 divide-y overflow-y-auto">
          <li v-for="p in plans" :key="p.run" class="flex justify-between gap-4 py-2">
            <span class="text-highlighted">{{ p.title }}</span>
            <span v-if="isKept(p)" class="shrink-0" data-testid="studio-kept">Stays: {{ p.clearing.bible }} for the bible</span>
            <span v-else class="text-muted shrink-0">{{ count(amountOf(p).files, 'file') }}, {{ fileSize(amountOf(p).bytes) }}</span>
          </li>
        </ul>
        <UAlert
          v-if="unarchived"
          color="warning"
          variant="subtle"
          icon="i-lucide-triangle-alert"
          :title="`${count(unarchived, 'accepted file')} not known to be in the R2 archive`"
          description="Archive them first with studio-run.py archive, or make sure you have them somewhere else."
        />
        <UCheckbox v-if="unarchived" v-model="anyway" label="Delete them anyway" />
        <UAlert v-if="problem" color="error" variant="subtle" :title="problem" />
      </div>
    </template>
    <template #footer>
      <div class="flex w-full justify-end gap-2">
        <UButton label="Cancel" color="neutral" variant="soft" :disabled="working" @click="() => { open = false }" />
        <UButton
          :label="nothing ? 'Nothing to delete' : whole ? `Delete ${fileSize(total.bytes)}` : total.files ? `Clear ${count(total.files, 'file')}, ${fileSize(total.bytes)}` : 'Nothing to clear'"
          color="error"
          icon="i-lucide-trash-2"
          :disabled="!ready"
          :loading="working"
          @click="confirm"
        />
      </div>
    </template>
  </UModal>
</template>
