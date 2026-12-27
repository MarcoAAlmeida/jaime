<script setup lang="ts">
import type { StudioPicture } from '#shared/studio'

// One picture on a canvas, placed by its axis so that every frame of a move
// stands on the same point. `box` is in finished-sprite pixels.
export interface StudioBox { left: number, top: number, width: number, height: number }
const props = defineProps<{
  picture: StudioPicture | null
  image: HTMLImageElement | undefined
  box: StudioBox
  zoom: number
  x?: number
  y?: number
  flip?: boolean
}>()

const canvas = ref<HTMLCanvasElement>()

function draw() {
  const c = canvas.value
  const g = c?.getContext('2d')
  if (!c || !g) return
  g.setTransform(1, 0, 0, 1, 0, 0)
  g.fillStyle = '#c8c8c8'
  g.fillRect(0, 0, c.width, c.height)
  const { picture: p, image, box, zoom } = props
  if (!p || !image?.naturalWidth) return
  g.setTransform(zoom, 0, 0, zoom, (-box.left + (props.x ?? 0)) * zoom, (-box.top + (props.y ?? 0)) * zoom)
  if (props.flip) g.scale(-1, 1)
  g.imageSmoothingQuality = 'high'
  g.drawImage(image, -p.axis[0] / p.scale, -p.axis[1] / p.scale, image.naturalWidth / p.scale, image.naturalHeight / p.scale)
}
onMounted(draw)
watch(() => [props.picture, props.image, props.box, props.zoom, props.x, props.y, props.flip], draw, { flush: 'post' })
</script>

<template>
  <canvas
    ref="canvas"
    :width="Math.round(box.width * zoom)"
    :height="Math.round(box.height * zoom)"
    class="block max-w-full rounded"
  />
</template>
