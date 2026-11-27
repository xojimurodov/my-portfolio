import { useEffect, useRef, type ReactNode } from 'react'

/**
 * Fades content up the first time it scrolls into view. Content is visible by
 * default; it is only hidden if JS is running and it starts below the fold.
 */
export function Reveal({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el || !('IntersectionObserver' in window)) return
    if (el.getBoundingClientRect().top < window.innerHeight) return
    el.classList.add('reveal-hidden')
    const observer = new IntersectionObserver(
      ([entry]) => {
        // Also reveal anything the visitor has already jumped past.
        if (!entry.isIntersecting && entry.boundingClientRect.top > 0) return
        el.classList.remove('reveal-hidden')
        observer.disconnect()
      },
      { rootMargin: '0px 0px -8% 0px' },
    )
    observer.observe(el)
    return () => {
      observer.disconnect()
      el.classList.remove('reveal-hidden')
    }
  }, [])

  return <div ref={ref} className="reveal">{children}</div>
}
