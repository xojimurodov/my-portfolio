/**
 * The hero centrepiece: an extruded, glossy "</>" floating over a glass plinth.
 * Pure SVG. Depth is a stack of offset copies painted once; only the wrapper's
 * transform animates, so the float runs on the compositor.
 */
const GLYPHS = ['M196 152 L104 240 L196 328', 'M338 112 L262 368', 'M404 152 L496 240 L404 328']
const DEPTH = 24

const mix = (a: number[], b: number[], t: number) =>
  `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(' ')})`

const strokes = (paint: string, width: number) => (
  <g fill="none" stroke={paint} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round">
    {GLYPHS.map((d) => <path key={d} d={d} />)}
  </g>
)

export function CodeSculpture() {
  return (
    <div className="relative mx-auto aspect-[600/580] w-full max-w-[600px]" role="img" aria-label="Floating three-dimensional blue code symbol">
      <svg viewBox="0 0 600 580" className="absolute inset-0 size-full" aria-hidden="true">
        <defs>
          <linearGradient id="plinth-side" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#c3d0e6" stopOpacity="0.75" />
            <stop offset="0.18" stopColor="#ffffff" />
            <stop offset="0.5" stopColor="#dbe4f3" stopOpacity="0.8" />
            <stop offset="0.82" stopColor="#ffffff" />
            <stop offset="1" stopColor="#b7c6df" stopOpacity="0.8" />
          </linearGradient>
          <radialGradient id="plinth-glow">
            <stop offset="0" stopColor="#5f7fb5" stopOpacity="0.4" />
            <stop offset="1" stopColor="#5f7fb5" stopOpacity="0" />
          </radialGradient>
        </defs>
        <ellipse cx="300" cy="538" rx="270" ry="38" fill="url(#plinth-glow)" />
        <path d="M80 472 V510 C80 533 178 551 300 551 S520 533 520 510 V472 Z" fill="url(#plinth-side)" stroke="#bccbe4" />
        <ellipse cx="300" cy="472" rx="220" ry="40" fill="#f7faff" stroke="#c3d1e8" />
        <ellipse cx="300" cy="472" rx="182" ry="30" fill="#edf3fd" stroke="#fff" strokeWidth="3" />
        <ellipse className="float-shadow" style={{ transformOrigin: '300px 472px' }} cx="300" cy="472" rx="140" ry="19" fill="url(#plinth-glow)" />
      </svg>

      <div className="float absolute inset-0">
        <svg viewBox="0 0 600 580" className="size-full" aria-hidden="true">
          <defs>
            <linearGradient id="face" gradientUnits="userSpaceOnUse" x1="120" y1="100" x2="460" y2="390">
              <stop offset="0" stopColor="#82c9ff" />
              <stop offset="0.38" stopColor="#2c9bff" />
              <stop offset="0.72" stopColor="#1178ee" />
              <stop offset="1" stopColor="#075ac4" />
            </linearGradient>
            <linearGradient id="gloss" gradientUnits="userSpaceOnUse" x1="130" y1="110" x2="400" y2="350">
              <stop offset="0" stopColor="#fff" stopOpacity="0.8" />
              <stop offset="0.5" stopColor="#fff" stopOpacity="0.12" />
              <stop offset="1" stopColor="#bfe0ff" stopOpacity="0.35" />
            </linearGradient>
            <linearGradient id="ring" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#a9c3ee" stopOpacity="0.3" />
              <stop offset="0.5" stopColor="#ffffff" stopOpacity="0.95" />
              <stop offset="1" stopColor="#4f86d9" stopOpacity="0.65" />
            </linearGradient>
          </defs>

          <g fill="none" stroke="url(#ring)">
            <path d="M42 288 A262 108 -14 0 1 558 196" strokeWidth="2" />
            <path d="M60 238 A248 126 9 0 1 548 300" strokeWidth="1.2" />
          </g>

          <g transform="translate(296 244) skewY(-6) scale(0.9 1) translate(-300 -240)">
            {Array.from({ length: DEPTH }, (_, i) => {
              const t = i / (DEPTH - 1) // 0 = back, 1 = nearest the face
              return (
                <g key={i} transform={`translate(${(DEPTH - i) * 1.3} ${(DEPTH - i) * -0.75})`}>
                  {strokes(mix([5, 38, 92], [10, 96, 196], t), 56)}
                </g>
              )
            })}
            <g transform="translate(0.9 -0.5)">{strokes('#8fd0ff', 56)}</g>
            {strokes('url(#face)', 52)}
            <g transform="translate(-6 -9)" opacity="0.75">{strokes('url(#gloss)', 11)}</g>
          </g>

          <g fill="none" stroke="url(#ring)">
            <path d="M558 196 A262 108 -14 0 1 42 288" strokeWidth="3" />
            <path d="M548 300 A248 126 9 0 1 60 238" strokeWidth="1.6" />
          </g>
        </svg>
      </div>
    </div>
  )
}
