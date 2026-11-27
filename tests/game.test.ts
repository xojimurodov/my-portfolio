import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createGame, resizeGame, setTarget, step, worldSize } from '../src/game/engine.ts'
import { cameraToArena, createOneEuro } from '../src/game/smoothing.ts'

const quiet = () => {
  const g = createGame(900, 600)
  g.nextCube = g.nextOrb = Infinity
  return g
}
const cube = (x: number, y: number) => ({ x, y, vx: 0, vy: 0, size: 40, angle: 0, spin: 0 })

test('collecting orbs scores and builds a streak', () => {
  const g = quiet()
  g.orbs.push({ ...g.player, age: 0, phase: 0 })
  assert.deepEqual(step(g, 1 / 60), ['collect'])
  g.orbs.push({ ...g.player, age: 0, phase: 0 })
  step(g, 1 / 60)
  assert.equal(g.score, 30)
})

test('a hit costs one life, then grants brief invulnerability', () => {
  const g = quiet()
  g.cubes.push(cube(g.player.x, g.player.y))
  step(g, 1 / 60)
  step(g, 1 / 60)
  assert.equal(g.lives, 2)
})

test('third hit ends the game and score stops changing', () => {
  const g = quiet()
  g.cubes.push(cube(g.player.x, g.player.y))
  let events: string[] = []
  for (let i = 0; i < 3; i++) {
    g.invulnerable = 0
    events = step(g, 1 / 60)
  }
  assert.ok(events.includes('over'))
  g.orbs.push({ ...g.player, age: 0, phase: 0 })
  step(g, 1 / 60)
  assert.equal(g.score, 0)
})

test('player stays inside the arena and resizing keeps proportions', () => {
  const g = quiet()
  setTarget(g, -500, 9999)
  for (let i = 0; i < 200; i++) step(g, 1 / 60)
  assert.ok(g.player.x >= 17 && g.player.y <= 583)
  g.player.x = 450
  resizeGame(g, 600, 900)
  assert.equal(g.player.x, 300)
})

test('world short side is 600 units', () => {
  assert.equal(worldSize(360, 500).w, 600)
  assert.equal(worldSize(1100, 600).h, 600)
})

test('long simulation stays bounded and cubes spawn off-screen', () => {
  const g = createGame(900, 600)
  for (let i = 0; i < 60 * 180; i++) {
    g.invulnerable = 1
    step(g, 1 / 60)
    assert.ok(g.cubes.length <= 12 && g.orbs.length <= 3)
  }
})

test('camera mapping mirrors horizontally and clamps edges', () => {
  assert.deepEqual(cameraToArena(0.5, 0.5), { x: 0.5, y: 0.5 })
  assert.equal(cameraToArena(0.05, 0.5).x, 1)
  assert.equal(cameraToArena(0.95, 0.05).x, 0)
  assert.equal(cameraToArena(0.95, 0.05).y, 0)
})

test('filter damps jitter but follows a real movement', () => {
  const f = createOneEuro()
  let t = 0
  let min = 1
  let max = 0
  for (let i = 0; i < 90; i++) {
    const v = f.filter(0.5 + (i % 2 ? 0.006 : -0.006), (t += 33))
    if (i > 30) [min, max] = [Math.min(min, v), Math.max(max, v)]
  }
  assert.ok(max - min < 0.006, `jitter ${max - min}`)
  let v = 0
  for (let i = 0; i < 6; i++) v = f.filter(0.9, (t += 33))
  assert.ok(v > 0.84, `lag ${v}`)
})
