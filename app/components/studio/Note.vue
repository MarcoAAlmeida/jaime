<script setup lang="ts">
// A note that saves when the field loses focus, and also when it disappears
// with half-written text in it.
const props = defineProps<{ item: string, value: string, label: string, placeholder: string }>()
const emit = defineEmits<{ save: [item: string, note: string] }>()

const text = ref(props.value)
let sent = props.value
function save() {
  if (text.value === sent) return
  sent = text.value
  emit('save', props.item, text.value)
}
watch(() => props.value, (v) => {
  if (text.value === sent) text.value = v
  sent = v
})
onBeforeUnmount(save)
</script>

<template>
  <UTextarea v-model="text" :rows="1" autoresize :maxlength="4000" :placeholder="placeholder" :aria-label="label" class="w-full" @blur="save" />
</template>
