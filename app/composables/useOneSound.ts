// Only one of the studio's sounds plays at a time: starting one stops the other.
let stopCurrent: (() => void) | undefined

export function useOneSound() {
  return {
    claim(stop: () => void) {
      if (stopCurrent !== stop) stopCurrent?.()
      stopCurrent = stop
    },
    release(stop: () => void) {
      if (stopCurrent === stop) stopCurrent = undefined
    },
  }
}
