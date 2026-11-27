import { ArrowRight, Menu, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { NAV_LINKS } from '../data'
import { Logo } from './Logo'

export function Navbar() {
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState('')

  // Highlight the section crossing the upper-middle of the viewport.
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(e.target.id)
      },
      { rootMargin: '-40% 0px -55% 0px' },
    )
    for (const id of ['home', ...NAV_LINKS.map((l) => l.id)]) {
      const el = document.getElementById(id)
      if (el) observer.observe(el)
    }
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    const desktop = window.matchMedia('(min-width: 900px)')
    const onResize = () => desktop.matches && setOpen(false)
    window.addEventListener('keydown', onKey)
    desktop.addEventListener('change', onResize)
    return () => {
      window.removeEventListener('keydown', onKey)
      desktop.removeEventListener('change', onResize)
    }
  }, [open])

  return (
    <header className="sticky top-3 z-50 pt-0 sm:top-4">
      <div className="shell relative pt-3">
        <nav aria-label="Main" className="glass flex h-16 items-center justify-between gap-3 rounded-full pr-2.5 pl-4 sm:pl-6">
          <a href="#home" onClick={() => setOpen(false)} className="flex min-w-0 items-center gap-3 rounded-full text-[0.95rem] font-bold tracking-tight">
            <Logo className="size-8 flex-none" />
            <span className="truncate">Diyorbek Xojimurodov</span>
          </a>
          <ul className="hidden items-center gap-1 min-[900px]:flex lg:gap-3">
            {NAV_LINKS.map((link) => (
              <li key={link.id}>
                <a
                  href={`#${link.id}`}
                  aria-current={active === link.id ? 'location' : undefined}
                  className="block rounded-full px-2.5 py-2 text-sm font-medium whitespace-nowrap transition-colors hover:bg-navy/5 aria-[current]:bg-navy/[0.07] lg:px-3.5"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
          <a href="#contact" className="btn btn-dark !min-h-11 !px-5 !text-sm whitespace-nowrap max-[899px]:!hidden">
            Let’s Connect <ArrowRight className="nudge size-4" aria-hidden="true" />
          </a>
          <button
            type="button"
            className="grid size-11 flex-none cursor-pointer place-items-center rounded-full bg-ink text-white min-[900px]:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpen(!open)}
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </nav>
        <div id="mobile-menu" hidden={!open} className="glass absolute inset-x-0 top-[5.25rem] rounded-3xl !bg-white/95 p-3 min-[900px]:!hidden">
          <ul>
            {NAV_LINKS.map((link) => (
              <li key={link.id}>
                <a href={`#${link.id}`} onClick={() => setOpen(false)} className="block rounded-2xl px-4 py-3.5 text-lg font-semibold hover:bg-navy/5">
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
          <a href="#contact" onClick={() => setOpen(false)} className="btn btn-dark mt-2 w-full">
            Let’s Connect <ArrowRight className="size-4" aria-hidden="true" />
          </a>
        </div>
      </div>
    </header>
  )
}
