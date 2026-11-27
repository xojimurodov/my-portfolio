import type { HandLandmarker } from '@mediapipe/tasks-vision'
import { Camera, CameraOff, Hand, MousePointer2, Pause, Play, RotateCcw, ShieldCheck, X } from 'lucide-react'
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react'
import { clamp, createGame, resizeGame, setTarget, START_LIVES, step, worldSize, type Game } from './engine'
import { CameraError, createTracker, drawHand, INDEX_TIP, openCamera, stopStream, type CameraProblem } from './handTracking'
import { createRenderer } from './render'
import { cameraToArena, createOneEuro } from './smoothing'

type Screen = 'intro' | 'loading' | 'ready' | 'playing' | 'paused' | 'over' | 'error'
type Mode = 'camera' | 'pointer'

const BEST_KEY = 'gesture-best'
const LOAD_TIMEOUT = 45_000
const HAND_LOST_MS = 1200

const readBest = () => {
  try {
    return Number(localStorage.getItem(BEST_KEY)) || 0
  } catch {
    return 0
  }
}
const saveBest = (value: number) => {
  try {
    localStorage.setItem(BEST_KEY, String(value))
  } catch {
    /* private mode: the best score lasts for this visit only */
  }
}

const PROBLEMS: Record<CameraProblem, { title: string; text: string }> = {
  denied: { title: 'Camera access is blocked', text: 'Allow camera access for this site in your browser’s address bar or settings, then try again.' },
  missing: { title: 'No camera found', text: 'Connect a webcam and try again, or play with your mouse or finger.' },
  busy: { title: 'The camera couldn’t start', text: 'Another app may be using it. Close that app and try again.' },
  unsupported: { title: 'Camera not available here', text: 'This needs a modern browser on an HTTPS address (or localhost). In-app browsers often block cameras.' },
  tracker: { title: 'Hand tracking didn’t load', text: 'Check your connection and try again. You can still play with your mouse or finger.' },
  disconnected: { title: 'The camera disconnected', text: 'Reconnect it and try again, or play with your mouse or finger.' },
}

const STATUS: Record<Screen, string> = {
  intro: 'Not started', loading: 'Loading', ready: 'Waiting for hand', playing: 'Playing',
  paused: 'Paused', over: 'Game over', error: 'Camera problem',
}

function Overlay({ title, children, solid = false }: { title: string; children: ReactNode; solid?: boolean }) {
  return (
    <div className={`absolute inset-0 z-10 flex overflow-y-auto p-4 ${solid ? '' : 'bg-white/45'}`}>
      <div className="m-auto w-full max-w-md text-center">
        <div className={solid ? 'p-2' : 'glass rounded-3xl !bg-white/92 p-6'}>
          <h4 className="text-2xl font-bold tracking-tight sm:text-3xl">{title}</h4>
          {children}
        </div>
      </div>
    </div>
  )
}

export default function GestureGame({ onClose }: { onClose: () => void }) {
  const [screen, setScreen] = useState<Screen>('intro')
  const [mode, setMode] = useState<Mode>('pointer')
  const [problem, setProblem] = useState<CameraProblem>('denied')
  const [loadingText, setLoadingText] = useState('')
  const [pauseReason, setPauseReason] = useState<'user' | 'hand' | 'away'>('user')
  const [best, setBest] = useState(readBest)
  const [final, setFinal] = useState({ score: 0, record: false })
  const [handSeen, setHandSeen] = useState(false)
  const [cameraOn, setCameraOn] = useState(false)

  const rootRef = useRef<HTMLDivElement>(null)
  const arenaRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const handCanvasRef = useRef<HTMLCanvasElement>(null)
  const scoreRef = useRef<HTMLSpanElement>(null)
  const livesRef = useRef<HTMLSpanElement>(null)
  const streakRef = useRef<HTMLSpanElement>(null)

  // Everything the frame loop touches lives in refs, to avoid per-frame renders.
  const game = useRef<Game | null>(null)
  const view = useRef({ width: 1, height: 1, scale: 1, dpr: 1 })
  const screenRef = useRef<Screen>('intro')
  const modeRef = useRef<Mode>('pointer')
  const pauseRef = useRef<'user' | 'hand' | 'away'>('user')
  const stream = useRef<MediaStream | null>(null)
  const tracker = useRef<HandLandmarker | null>(null)
  const session = useRef(0) // bumps whenever pending camera work becomes stale
  const tracking = useRef({ videoTime: -1, lastSeen: 0, seenSince: 0, filterX: createOneEuro(), filterY: createOneEuro() })
  const bestRef = useRef(best)

  const go = (next: Screen) => {
    screenRef.current = next
    setScreen(next)
  }
  const pause = (reason: 'user' | 'hand' | 'away') => {
    if (screenRef.current !== 'playing') return
    pauseRef.current = reason
    setPauseReason(reason)
    go('paused')
  }
  const resume = () => {
    if (screenRef.current !== 'paused') return
    tracking.current.lastSeen = performance.now()
    go('playing')
    arenaRef.current?.focus({ preventScroll: true })
  }

  const updateHud = () => {
    const g = game.current
    const set = (el: HTMLElement | null, text: string) => {
      if (el && el.textContent !== text) el.textContent = text
    }
    set(scoreRef.current, String(g?.score ?? 0))
    const lives = g?.lives ?? START_LIVES
    set(livesRef.current, '●'.repeat(lives) + '○'.repeat(START_LIVES - lives))
    livesRef.current?.setAttribute('aria-label', `${lives} of ${START_LIVES}`)
    set(streakRef.current, g && g.streak > 1 ? `×${g.streak}` : '×1')
  }

  const startRound = () => {
    const { width, height } = view.current
    const world = worldSize(width, height)
    game.current = createGame(world.w, world.h)
    tracking.current.lastSeen = performance.now()
    updateHud()
    go('playing')
    arenaRef.current?.focus({ preventScroll: true })
  }

  const releaseCamera = () => {
    session.current += 1
    stopStream(stream.current)
    stream.current = null
    if (videoRef.current) videoRef.current.srcObject = null
    tracker.current?.close()
    tracker.current = null
    setCameraOn(false)
    setHandSeen(false)
  }

  const fail = (kind: CameraProblem) => {
    releaseCamera()
    setProblem(kind)
    go('error')
  }

  const startCamera = async () => {
    releaseCamera()
    const id = session.current
    const stale = () => id !== session.current
    modeRef.current = 'camera'
    setMode('camera')
    game.current = null
    updateHud()
    setLoadingText('Waiting for camera permission…')
    go('loading')
    let timer = 0
    try {
      const media = await openCamera()
      if (stale()) return stopStream(media)
      stream.current = media
      setCameraOn(true)
      media.getVideoTracks()[0].addEventListener('ended', () => !stale() && fail('disconnected'))
      const video = videoRef.current!
      video.srcObject = media
      await video.play()
      if (stale()) return

      setLoadingText('Loading hand tracking. The first time can take a few seconds…')
      const pending = createTracker()
      // If this attempt is abandoned, close the tracker whenever it arrives.
      pending.then((t) => stale() && t.close(), () => {})
      const loaded = await Promise.race([
        pending,
        new Promise<never>((_, reject) => {
          timer = window.setTimeout(() => reject(new CameraError('tracker')), LOAD_TIMEOUT)
        }),
      ])
      if (stale()) return
      tracker.current = loaded
      Object.assign(tracking.current, { videoTime: -1, lastSeen: 0, seenSince: 0 })
      go('ready')
    } catch (error) {
      if (!stale()) fail(error instanceof CameraError ? error.kind : 'tracker')
    } finally {
      window.clearTimeout(timer)
    }
  }

  const startPointer = () => {
    releaseCamera()
    modeRef.current = 'pointer'
    setMode('pointer')
    startRound()
  }

  const stopGame = () => {
    releaseCamera()
    game.current = null
    updateHud()
    go('intro')
  }

  const restart = () => {
    if (modeRef.current === 'camera' && !tracker.current) void startCamera()
    else startRound()
  }

  /** Reads the newest video frame and steers toward the index fingertip. */
  const track = (now: number) => {
    const video = videoRef.current
    const model = tracker.current
    const t = tracking.current
    if (!model || !video || video.readyState < 2 || video.currentTime === t.videoTime) return
    t.videoTime = video.currentTime
    let hand
    try {
      hand = model.detectForVideo(video, now).landmarks[0]
    } catch {
      fail('tracker')
      return
    }
    const overlay = handCanvasRef.current
    if (overlay) {
      if (overlay.width !== video.videoWidth) {
        overlay.width = video.videoWidth
        overlay.height = video.videoHeight
      }
      drawHand(overlay.getContext('2d')!, hand)
    }
    setHandSeen(Boolean(hand)) // React skips the render when unchanged
    if (!hand) {
      t.seenSince = 0
      return
    }
    if (now - t.lastSeen > 300) {
      t.filterX.reset()
      t.filterY.reset()
    }
    t.lastSeen = now
    t.seenSince ||= now
    const point = cameraToArena(hand[INDEX_TIP].x, hand[INDEX_TIP].y)
    const x = t.filterX.filter(point.x, now)
    const y = t.filterY.filter(point.y, now)
    const g = game.current
    if (g && screenRef.current === 'playing') setTarget(g, x * g.w, y * g.h)

    // Start or resume once the hand has been steady in view for a moment.
    const steady = now - t.seenSince > 700
    if (steady && screenRef.current === 'ready') startRound()
    else if (steady && screenRef.current === 'paused' && pauseRef.current === 'hand') resume()
  }

  const frame = useRef<(now: number, dt: number) => void>(() => {})
  const render = useRef<ReturnType<typeof createRenderer> | null>(null)
  frame.current = (now, dt) => {
    const current = screenRef.current
    const waitingForHand = current === 'paused' && pauseRef.current === 'hand'
    if (modeRef.current === 'camera' && (current === 'ready' || current === 'playing' || waitingForHand)) track(now)

    const g = game.current
    if (g && (screenRef.current === 'playing' || screenRef.current === 'over')) {
      const events = step(g, dt)
      updateHud()
      if (events.includes('hit')) navigator.vibrate?.(60)
      if (g.score > bestRef.current) {
        bestRef.current = g.score
        setBest(g.score)
      }
      if (events.includes('over')) {
        const record = g.score > 0 && g.score > readBest()
        if (record) saveBest(g.score)
        setFinal({ score: g.score, record })
        go('over')
      } else if (screenRef.current === 'playing' && modeRef.current === 'camera' && now - tracking.current.lastSeen > HAND_LOST_MS) {
        pause('hand')
      }
    }
    const v = view.current
    render.current?.(g, v.width, v.height, v.scale, v.dpr)
  }

  // Canvas sizing, the single animation loop, and all teardown.
  useEffect(() => {
    const canvas = canvasRef.current!
    const arena = arenaRef.current!
    render.current = createRenderer(canvas.getContext('2d')!)

    const resize = new ResizeObserver(() => {
      const width = arena.clientWidth
      const height = arena.clientHeight
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      const world = worldSize(width, height)
      view.current = { width, height, scale: world.scale, dpr }
      if (game.current) resizeGame(game.current, world.w, world.h)
      render.current?.(game.current, width, height, world.scale, dpr)
    })
    resize.observe(arena)

    let raf = 0
    let last = performance.now()
    const loop = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05)
      last = now
      frame.current(now, dt)
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)

    const hidden = () => document.hidden && pause('away')
    document.addEventListener('visibilitychange', hidden)
    const offscreen = new IntersectionObserver(([e]) => e.intersectionRatio < 0.25 && pause('away'), { threshold: [0, 0.25] })
    offscreen.observe(arena)
    const leaving = () => {
      stopGame()
    }
    window.addEventListener('pagehide', leaving)
    rootRef.current?.focus({ preventScroll: true })

    return () => {
      cancelAnimationFrame(raf)
      resize.disconnect()
      offscreen.disconnect()
      document.removeEventListener('visibilitychange', hidden)
      window.removeEventListener('pagehide', leaving)
      session.current += 1
      stopStream(stream.current)
      stream.current = null
      tracker.current?.close()
      tracker.current = null
    }
    // The helpers used here only read refs and stable state setters.
  }, [])

  const point = (e: PointerEvent<HTMLDivElement>) => {
    const g = game.current
    if (modeRef.current !== 'pointer' || !g || screenRef.current !== 'playing') return
    const rect = e.currentTarget.getBoundingClientRect()
    // On touch, hold the orb above the fingertip so it stays visible.
    const lift = e.pointerType === 'touch' ? 56 : 0
    setTarget(g, (e.clientX - rect.left) / view.current.scale, (e.clientY - rect.top - lift) / view.current.scale)
  }

  const keys = (e: KeyboardEvent) => {
    const key = e.key.toLowerCase()
    const onControl = (e.target as HTMLElement).closest('button, a')
    if (key === 'escape' || key === 'p' || (key === ' ' && !onControl)) {
      if (screenRef.current === 'playing') {
        e.preventDefault()
        pause('user')
      } else if (screenRef.current === 'paused') {
        e.preventDefault()
        resume()
      }
      return
    }
    const move: Record<string, [number, number]> = {
      arrowleft: [-1, 0], a: [-1, 0], arrowright: [1, 0], d: [1, 0],
      arrowup: [0, -1], w: [0, -1], arrowdown: [0, 1], s: [0, 1],
    }
    const g = game.current
    if (!move[key] || !g || modeRef.current !== 'pointer' || screenRef.current !== 'playing') return
    e.preventDefault()
    const [dx, dy] = move[key]
    setTarget(g, clamp(g.target.x + dx * 48, 0, g.w), clamp(g.target.y + dy * 48, 0, g.h))
  }

  const inRound = screen === 'playing' || screen === 'paused'
  const showPreview = mode === 'camera' && cameraOn
  const pointerButton = (label: string) => (
    <button type="button" className="btn btn-light" onClick={startPointer}>
      <MousePointer2 className="size-4.5" aria-hidden="true" /> {label}
    </button>
  )

  return (
    <div ref={rootRef} tabIndex={-1} onKeyDown={keys} role="region" aria-labelledby="game-title" className="glass panel p-3 outline-none sm:p-6">
      <div className="flex items-start justify-between gap-4 px-2 pt-1">
        <div>
          <h3 id="game-title" className="text-2xl font-extrabold tracking-tight sm:text-3xl">GESTURE</h3>
          <p className="text-sm text-muted sm:text-base">Control the game with your hands.</p>
        </div>
        <button type="button" onClick={onClose} className="btn btn-light !size-11 !min-h-0 flex-none !p-0" aria-label="Close game">
          <X className="size-5" aria-hidden="true" />
        </button>
      </div>

      <dl className="mt-4 grid grid-cols-4 gap-2">
        {[
          ['Score', <span ref={scoreRef}>0</span>],
          ['Best', best],
          ['Lives', <span ref={livesRef} role="img" aria-label="3 of 3" className="text-accent">●●●</span>],
          ['Streak', <span ref={streakRef}>×1</span>],
        ].map(([label, value]) => (
          <div key={label as string} className="rounded-2xl border border-line bg-white/75 px-2 py-2 text-center">
            <dt className="text-xs font-medium text-muted">{label}</dt>
            <dd className="text-lg font-bold tabular-nums sm:text-2xl">{value}</dd>
          </div>
        ))}
      </dl>

      <div
        ref={arenaRef}
        tabIndex={0}
        aria-label="Game arena. Collect the glowing orbs and avoid the navy cubes."
        onPointerMove={point}
        onPointerDown={(e) => {
          if (screenRef.current === 'playing') e.currentTarget.setPointerCapture(e.pointerId)
          point(e)
        }}
        className={`relative mt-3 h-[clamp(420px,calc(100svh_-_390px),600px)] overflow-hidden rounded-3xl border border-line bg-gradient-to-br from-white via-[#f4f8ff] to-[#e6eefb] select-none landscape:max-lg:h-[max(340px,78svh)] ${screen === 'playing' ? 'touch-none' : ''} ${screen === 'playing' && mode === 'pointer' ? 'cursor-none' : ''}`}
      >
        <canvas ref={canvasRef} className="absolute inset-0 size-full" aria-hidden="true" />

        {/* Mirrored so it behaves like a mirror. Kept mounted for the video ref. */}
        <div className={`pointer-events-none absolute z-20 overflow-hidden rounded-2xl border-2 border-white bg-navy-deep shadow-lg ${showPreview ? '' : 'invisible'} ${screen === 'ready' ? 'bottom-3 left-1/2 w-[min(70%,320px)] -translate-x-1/2' : 'right-3 bottom-3 w-28 sm:w-48'} ${screen === 'loading' || screen === 'over' ? 'opacity-0' : ''}`}>
          <div className="relative -scale-x-100">
            <video ref={videoRef} muted playsInline className="block w-full" aria-label="Live camera preview" />
            <canvas ref={handCanvasRef} className="absolute inset-0 size-full" aria-hidden="true" />
          </div>
          <p className="flex items-center justify-center gap-1.5 py-1 text-[0.7rem] font-semibold text-white sm:text-xs">
            <span className={`size-2 rounded-full ${handSeen ? 'bg-emerald-400' : 'bg-amber-400'}`} />
            {handSeen ? 'Hand detected' : 'No hand in view'}
          </p>
        </div>

        {screen === 'intro' && (
          <Overlay title="Play with your fingertip" solid>
            <p className="mt-3 text-muted">Move your index finger to steer the blue orb. Collect the glowing orbs and dodge the navy cubes. Quick pickups build a streak worth up to 5× points. You have three lives.</p>
            <p className="mt-4 flex items-start gap-2.5 rounded-2xl border border-line bg-white/80 p-3 text-left text-sm">
              <ShieldCheck className="mt-0.5 size-5 flex-none text-accent-ink" aria-hidden="true" />
              <span>The camera version needs a webcam. Video is processed in your browser and is never uploaded or saved.</span>
            </p>
            <div className="mt-5 flex flex-col justify-center gap-3">
              <button type="button" className="btn btn-dark" onClick={() => void startCamera()}>
                <Camera className="size-4.5" aria-hidden="true" /> Start Game
              </button>
              {pointerButton('Play with mouse or touch')}
            </div>
          </Overlay>
        )}

        {screen === 'loading' && (
          <Overlay title="Getting ready" solid>
            <span className="mx-auto mt-5 block size-10 animate-spin rounded-full border-3 border-navy/15 border-t-accent" aria-hidden="true" />
            <p className="mt-4 text-muted">{loadingText}</p>
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              <button type="button" className="btn btn-light" onClick={stopGame}>Cancel</button>
              {pointerButton('Play without camera')}
            </div>
          </Overlay>
        )}

        {screen === 'ready' && (
          <div className="absolute inset-x-0 top-0 z-10 p-4 text-center">
            <Hand className="mx-auto size-8 text-accent-ink" aria-hidden="true" />
            <h4 className="mt-2 text-xl font-bold">Raise one hand to start</h4>
            <p className="text-sm text-muted">Keep your index finger in view. Good lighting helps.</p>
            <button type="button" className="btn btn-light mt-3 !min-h-10 !text-sm" onClick={stopGame}>Cancel</button>
          </div>
        )}

        {screen === 'paused' && (
          <Overlay title={pauseReason === 'hand' ? 'Hand out of view' : 'Paused'}>
            <p className="mt-2 text-muted">
              {pauseReason === 'hand' ? 'Show your hand to the camera and the game will continue.' : 'Take your time. Your score is safe.'}
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              {pauseReason !== 'hand' && (
                <button type="button" className="btn btn-dark" onClick={resume}>
                  <Play className="size-4.5" aria-hidden="true" /> Resume
                </button>
              )}
              <button type="button" className="btn btn-light" onClick={restart}>
                <RotateCcw className="size-4.5" aria-hidden="true" /> Restart
              </button>
            </div>
          </Overlay>
        )}

        {screen === 'over' && (
          <Overlay title="Game over">
            <p className="mt-3 text-5xl font-extrabold tabular-nums">{final.score}</p>
            <p className="mt-1 text-muted">{final.record ? 'New best score' : `Best score: ${best}`}</p>
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              <button type="button" className="btn btn-dark" onClick={restart} autoFocus>
                <RotateCcw className="size-4.5" aria-hidden="true" /> Play again
              </button>
              <button type="button" className="btn btn-light" onClick={stopGame}>Change controls</button>
            </div>
          </Overlay>
        )}

        {screen === 'error' && (
          <Overlay title={PROBLEMS[problem].title} solid>
            <CameraOff className="mx-auto mt-4 size-9 text-muted" aria-hidden="true" />
            <p role="alert" className="mt-3 text-muted">{PROBLEMS[problem].text}</p>
            <div className="mt-5 flex flex-col justify-center gap-3">
              <button type="button" className="btn btn-dark" onClick={() => void startCamera()}>Try camera again</button>
              {pointerButton('Play with mouse or touch')}
            </div>
          </Overlay>
        )}
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-3 px-1">
        <p className="text-sm text-muted">
          <span role="status" className="font-semibold text-ink">{STATUS[screen]}</span>
          {inRound && (mode === 'camera' ? '. Steer with your index finger.' : '. Move your mouse, drag a finger, or use the arrow keys.')}
        </p>
        <div className="flex flex-wrap gap-2">
          {inRound && (
            <>
              <button type="button" className="btn btn-light !min-h-11 !px-4 !text-sm" onClick={screen === 'playing' ? () => pause('user') : resume} disabled={screen === 'paused' && pauseReason === 'hand'}>
                {screen === 'playing' ? <Pause className="size-4" aria-hidden="true" /> : <Play className="size-4" aria-hidden="true" />}
                {screen === 'playing' ? 'Pause' : 'Resume'}
              </button>
              <button type="button" className="btn btn-light !min-h-11 !px-4 !text-sm" onClick={restart}>
                <RotateCcw className="size-4" aria-hidden="true" /> Restart
              </button>
            </>
          )}
          {(inRound || screen === 'over') && (
            <button type="button" className="btn btn-dark !min-h-11 !px-4 !text-sm" onClick={stopGame}>
              {cameraOn && <CameraOff className="size-4" aria-hidden="true" />}
              {cameraOn ? 'Stop game and camera' : 'Stop game'}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
