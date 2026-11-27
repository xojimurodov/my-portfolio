import { ORB_LIFE, ORB_R, PLAYER_R, type Cube, type Game } from './engine'

const TAU = Math.PI * 2

// Glows are pre-rendered once; canvas shadowBlur every frame is expensive.
function makeGlow(color: string) {
  const sprite = document.createElement('canvas')
  sprite.width = sprite.height = 128
  const ctx = sprite.getContext('2d')!
  const gradient = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
  gradient.addColorStop(0, `rgba(${color},0.55)`)
  gradient.addColorStop(0.4, `rgba(${color},0.18)`)
  gradient.addColorStop(1, `rgba(${color},0)`)
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, 128, 128)
  return sprite
}

export function createRenderer(ctx: CanvasRenderingContext2D) {
  const playerGlow = makeGlow('22,133,248')
  const orbGlow = makeGlow('40,190,230')

  const circle = (x: number, y: number, r: number) => {
    ctx.beginPath()
    ctx.arc(x, y, r, 0, TAU)
    ctx.fill()
  }
  const face = (points: number[], fill: string) => {
    ctx.fillStyle = fill
    ctx.beginPath()
    ctx.moveTo(points[0], points[1])
    for (let i = 2; i < points.length; i += 2) ctx.lineTo(points[i], points[i + 1])
    ctx.closePath()
    ctx.fill()
    ctx.stroke()
  }
  const cube = (c: Cube) => {
    const s = c.size / 2
    ctx.save()
    ctx.translate(c.x, c.y)
    ctx.rotate(c.angle)
    ctx.strokeStyle = 'rgba(130,165,220,0.55)'
    ctx.lineWidth = 1.2
    face([0, -s * 1.15, s, -s * 0.6, 0, -s * 0.05, -s, -s * 0.6], '#35598f')
    face([-s, -s * 0.6, 0, -s * 0.05, 0, s * 1.15, -s, s * 0.6], '#06152f')
    face([s, -s * 0.6, 0, -s * 0.05, 0, s * 1.15, s, s * 0.6], '#143262')
    ctx.restore()
  }

  return function render(g: Game | null, width: number, height: number, scale: number, dpr: number) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, width, height)
    ctx.fillStyle = 'rgba(7,27,61,0.09)'
    for (let x = 18; x < width; x += 32) for (let y = 18; y < height; y += 32) ctx.fillRect(x, y, 2, 2)
    if (!g) return
    ctx.setTransform(dpr * scale, 0, 0, dpr * scale, 0, 0)

    for (const orb of g.orbs) {
      const pulse = 1 + Math.sin(orb.age * 4 + orb.phase) * 0.07
      const r = ORB_R * pulse * Math.min(1, orb.age * 5)
      ctx.globalAlpha = Math.min(1, (ORB_LIFE - orb.age) / 1.5)
      ctx.drawImage(orbGlow, orb.x - r * 3.2, orb.y - r * 3.2, r * 6.4, r * 6.4)
      ctx.fillStyle = '#18b4dc'
      circle(orb.x, orb.y, r)
      ctx.fillStyle = '#d9f8ff'
      circle(orb.x - r * 0.3, orb.y - r * 0.3, r * 0.38)
    }
    ctx.globalAlpha = 1

    g.cubes.forEach(cube)

    g.trail.forEach((p, i) => {
      ctx.fillStyle = `rgba(22,133,248,${(i / g.trail.length) * 0.2})`
      circle(p.x, p.y, PLAYER_R * (0.25 + (0.65 * i) / g.trail.length))
    })
    const { x, y } = g.player
    // Blink while briefly invulnerable after a hit.
    ctx.globalAlpha = g.invulnerable > 0 && Math.floor(g.invulnerable * 8) % 2 === 0 ? 0.35 : 1
    ctx.drawImage(playerGlow, x - 56, y - 56, 112, 112)
    ctx.fillStyle = '#1685f8'
    circle(x, y, PLAYER_R)
    ctx.fillStyle = '#fff'
    circle(x - 5, y - 6, 5.5)
    ctx.globalAlpha = 1

    for (const s of g.sparks) {
      ctx.fillStyle = `rgba(22,133,248,${s.life})`
      circle(s.x, s.y, 3.5 * s.life)
    }
    ctx.font = "700 22px 'Inter Variable', sans-serif"
    ctx.textAlign = 'center'
    for (const p of g.popups) {
      ctx.fillStyle = `rgba(7,27,61,${Math.min(1, p.life * 1.5)})`
      ctx.fillText(p.text, p.x, p.y - 18)
    }
  }
}
