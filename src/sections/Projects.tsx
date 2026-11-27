import { ArrowRight, Gamepad2 } from 'lucide-react'
import { Component, lazy, Suspense, useRef, useState, type ReactNode } from 'react'
import { HandArt } from '../components/HandArt'
import { Reveal } from '../components/Reveal'

// The game (and, later, MediaPipe) is only downloaded when someone opens it.
const loadGame = () => import('../game/GestureGame')
const GestureGame = lazy(loadGame)

class LoadBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    if (!this.state.failed) return this.props.children
    return (
      <div role="alert" className="glass panel p-8 text-center">
        <p>The game didn’t load. Check your connection, then reload the page.</p>
        <button type="button" className="btn btn-dark mt-4" onClick={() => location.reload()}>Reload page</button>
      </div>
    )
  }
}

export function Projects() {
  const [open, setOpen] = useState(false)
  const slot = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)

  const openGame = () => {
    setOpen(true)
    requestAnimationFrame(() => slot.current?.scrollIntoView({ block: 'start' }))
  }
  const closeGame = () => {
    setOpen(false)
    requestAnimationFrame(() => trigger.current?.focus())
  }

  return (
    <section id="projects" aria-labelledby="projects-title" className="shell py-10 sm:py-16">
      <Reveal>
        <article className="glass panel grid items-center gap-8 overflow-hidden p-6 sm:p-10 lg:grid-cols-[0.92fr_1.08fr] lg:p-14">
          <div>
            <p className="section-label">Featured Project</p>
            <h2 id="projects-title" className="heading mt-4 !text-[clamp(2.6rem,6vw,4rem)]">GESTURE</h2>
            <p className="mt-3 max-w-sm text-xl leading-relaxed text-muted sm:text-2xl">A game with finger control through the camera.</p>
            <ul aria-label="Built with" className="mt-6 flex flex-wrap gap-2">
              {['React', 'TypeScript', 'Vite', 'Tailwind CSS', 'MediaPipe'].map((t) => (
                <li key={t} className="tile rounded-full px-3.5 py-1.5 text-sm font-semibold">{t}</li>
              ))}
            </ul>
            <button
              ref={trigger}
              type="button"
              className="btn btn-dark mt-8"
              onClick={openGame}
              onPointerEnter={() => void loadGame().catch(() => {})}
              aria-expanded={open}
              aria-controls="gesture-game"
            >
              Explore Project <ArrowRight className="nudge size-4.5" aria-hidden="true" />
            </button>
          </div>
          <div className="relative mx-auto aspect-[560/380] w-full max-w-[560px]">
            <HandArt />
            <span className="icon-chip drift absolute top-0 right-0 size-12 sm:size-16" aria-hidden="true">
              <Gamepad2 className="size-6 sm:size-8" />
            </span>
          </div>
        </article>
      </Reveal>
      <div id="gesture-game" ref={slot} className={open ? 'scroll-mt-24 pt-8' : ''}>
        {open && (
          <LoadBoundary>
            <Suspense fallback={<div role="status" className="glass panel grid min-h-[32rem] place-items-center text-muted">Loading GESTURE…</div>}>
              <GestureGame onClose={closeGame} />
            </Suspense>
          </LoadBoundary>
        )}
      </div>
    </section>
  )
}
