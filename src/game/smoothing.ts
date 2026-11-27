// One Euro filter: heavy smoothing when the finger is still (removes jitter),
// light smoothing when it moves fast (keeps control responsive).
export function createOneEuro(minCutoff = 1.4, beta = 6, dCutoff = 1) {
  let value: number | null = null
  let speed = 0
  let last = 0
  const alpha = (cutoff: number, dt: number) => 1 / (1 + 1 / (2 * Math.PI * cutoff * dt))

  return {
    filter(x: number, timeMs: number) {
      if (value === null) {
        value = x
        last = timeMs
        return x
      }
      const dt = Math.max((timeMs - last) / 1000, 0.001)
      last = timeMs
      speed += alpha(dCutoff, dt) * ((x - value) / dt - speed)
      value += alpha(minCutoff + beta * Math.abs(speed), dt) * (x - value)
      return value
    },
    reset() {
      value = null
      speed = 0
    },
  }
}

// Only the central part of the camera frame is used, so the player can reach
// every edge of the arena without the hand leaving the picture.
const MARGIN_X = 0.16
const MARGIN_Y = 0.18
const unit = (v: number, margin: number) => Math.min(1, Math.max(0, (v - margin) / (1 - margin * 2)))

/** Camera coordinates (0..1, unmirrored) to arena coordinates (0..1, mirrored). */
export function cameraToArena(x: number, y: number) {
  return { x: unit(1 - x, MARGIN_X), y: unit(y, MARGIN_Y) }
}
