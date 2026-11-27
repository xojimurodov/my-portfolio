// Pure game logic: no DOM, no React. The shorter arena side is always about 600
// world units, so speeds and sizes feel the same on phones and desktops.

export type Vec = { x: number; y: number }
export type Orb = Vec & { age: number; phase: number }
export type Cube = Vec & { vx: number; vy: number; size: number; angle: number; spin: number }
export type Spark = Vec & { vx: number; vy: number; life: number }
export type Popup = Vec & { text: string; life: number }

export type Game = {
  w: number
  h: number
  player: Vec
  target: Vec
  trail: Vec[]
  orbs: Orb[]
  cubes: Cube[]
  sparks: Spark[]
  popups: Popup[]
  score: number
  lives: number
  streak: number
  streakLeft: number
  invulnerable: number
  time: number
  nextCube: number
  nextOrb: number
  over: boolean
}

export type GameEvent = 'collect' | 'hit' | 'over'

export const PLAYER_R = 17
export const ORB_R = 13
export const ORB_LIFE = 7
export const START_LIVES = 3
const MAX_ORBS = 3
const MAX_CUBES = 12
const STREAK_WINDOW = 2.8
const GRACE = 1.6

export function worldSize(cssWidth: number, cssHeight: number) {
  const scale = Math.max(Math.min(cssWidth, cssHeight), 1) / 600
  return { w: cssWidth / scale, h: cssHeight / scale, scale }
}

export function createGame(w: number, h: number): Game {
  return {
    w, h,
    player: { x: w / 2, y: h / 2 },
    target: { x: w / 2, y: h / 2 },
    trail: [], orbs: [], cubes: [], sparks: [], popups: [],
    score: 0, lives: START_LIVES, streak: 0, streakLeft: 0,
    invulnerable: 0, time: 0, nextCube: GRACE, nextOrb: 0.3, over: false,
  }
}

export const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v))

export function setTarget(g: Game, x: number, y: number) {
  g.target.x = clamp(x, PLAYER_R, g.w - PLAYER_R)
  g.target.y = clamp(y, PLAYER_R, g.h - PLAYER_R)
}

/** Keeps everything in place proportionally when the arena changes shape. */
export function resizeGame(g: Game, w: number, h: number) {
  const sx = w / g.w
  const sy = h / g.h
  for (const p of [g.player, g.target, ...g.orbs, ...g.cubes, ...g.sparks, ...g.popups]) {
    p.x *= sx
    p.y *= sy
  }
  g.trail = []
  g.w = w
  g.h = h
}

function spawnOrb(g: Game, random: () => number) {
  const margin = 50
  let x = 0
  let y = 0
  // A few attempts to avoid placing an orb right under the player.
  for (let i = 0; i < 8; i++) {
    x = margin + random() * (g.w - margin * 2)
    y = margin + random() * (g.h - margin * 2)
    if (Math.hypot(x - g.player.x, y - g.player.y) > 150) break
  }
  g.orbs.push({ x, y, age: 0, phase: random() * Math.PI * 2 })
}

/** Cubes always start outside the arena, so they never appear on the player. */
function spawnCube(g: Game, random: () => number) {
  const size = 30 + random() * 28
  const side = Math.floor(random() * 4)
  const along = random()
  const x = side === 0 ? -size : side === 1 ? g.w + size : along * g.w
  const y = side === 2 ? -size : side === 3 ? g.h + size : along * g.h
  // Aim near the player, with some scatter so it can be read and dodged.
  const aimX = g.player.x + (random() - 0.5) * 260
  const aimY = g.player.y + (random() - 0.5) * 260
  const length = Math.hypot(aimX - x, aimY - y) || 1
  const speed = Math.min(105 + g.time * 2.2, 260) * (0.85 + random() * 0.3)
  g.cubes.push({
    x, y, size,
    vx: ((aimX - x) / length) * speed,
    vy: ((aimY - y) / length) * speed,
    angle: random() * Math.PI,
    spin: (random() - 0.5) * 2.4,
  })
}

function burst(g: Game, at: Vec, count: number, random: () => number) {
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2 + random() * 0.4
    const speed = 90 + random() * 150
    g.sparks.push({ x: at.x, y: at.y, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed, life: 1 })
  }
}

/** Advances effects only; used so the final burst can finish after game over. */
export function stepEffects(g: Game, dt: number) {
  for (const s of g.sparks) {
    s.x += s.vx * dt
    s.y += s.vy * dt
    s.vx *= 1 - 3 * dt
    s.vy *= 1 - 3 * dt
    s.life -= dt * 1.8
  }
  for (const p of g.popups) {
    p.y -= 45 * dt
    p.life -= dt * 1.2
  }
  g.sparks = g.sparks.filter((s) => s.life > 0)
  g.popups = g.popups.filter((p) => p.life > 0)
}

export function step(g: Game, dt: number, random: () => number = Math.random): GameEvent[] {
  const events: GameEvent[] = []
  if (g.over) {
    stepEffects(g, dt)
    return events
  }
  g.time += dt
  g.invulnerable = Math.max(0, g.invulnerable - dt)
  g.streakLeft = Math.max(0, g.streakLeft - dt)
  if (g.streakLeft === 0) g.streak = 0

  // Frame-rate independent easing toward the finger or pointer.
  const ease = 1 - Math.exp(-18 * dt)
  g.player.x += (g.target.x - g.player.x) * ease
  g.player.y += (g.target.y - g.player.y) * ease
  g.trail.push({ x: g.player.x, y: g.player.y })
  if (g.trail.length > 14) g.trail.shift()

  g.nextOrb -= dt
  if (g.nextOrb <= 0 && g.orbs.length < MAX_ORBS) {
    spawnOrb(g, random)
    g.nextOrb = 0.9
  }
  g.nextCube -= dt
  if (g.nextCube <= 0 && g.cubes.length < MAX_CUBES) {
    spawnCube(g, random)
    g.nextCube = Math.max(0.55, 1.5 - g.time * 0.015)
  }

  g.orbs = g.orbs.filter((orb) => {
    orb.age += dt
    if (Math.hypot(orb.x - g.player.x, orb.y - g.player.y) < PLAYER_R + ORB_R + 4) {
      g.streak = Math.min(g.streak + 1, 5)
      g.streakLeft = STREAK_WINDOW
      const points = 10 * g.streak
      g.score += points
      g.popups.push({ x: orb.x, y: orb.y, text: `+${points}`, life: 1 })
      burst(g, orb, 12, random)
      events.push('collect')
      return false
    }
    return orb.age < ORB_LIFE
  })

  for (const c of g.cubes) {
    c.x += c.vx * dt
    c.y += c.vy * dt
    c.angle += c.spin * dt
    // Slightly forgiving circular hitbox.
    if (!g.over && g.invulnerable === 0 && Math.hypot(c.x - g.player.x, c.y - g.player.y) < PLAYER_R * 0.8 + c.size * 0.5) {
      g.lives -= 1
      g.invulnerable = 1.5
      g.streak = 0
      g.streakLeft = 0
      burst(g, g.player, 18, random)
      events.push('hit')
      if (g.lives === 0) {
        g.over = true
        events.push('over')
      }
    }
  }
  g.cubes = g.cubes.filter((c) => c.x > -140 && c.x < g.w + 140 && c.y > -140 && c.y < g.h + 140)

  stepEffects(g, dt)
  return events
}
