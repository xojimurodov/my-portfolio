/** The 21 hand landmarks the game tracks, drawn as a wireframe. */
const P: [number, number][] = [
  [205, 330],
  [158, 300], [122, 262], [94, 232], [66, 212],
  [162, 205], [146, 145], [136, 105], [127, 67],
  [205, 195], [204, 125], [203, 80], [202, 38],
  [246, 203], [258, 140], [265, 100], [272, 62],
  [280, 226], [305, 182], [320, 154], [335, 124],
]
const CHAINS = [[0, 1, 2, 3, 4], [0, 5, 6, 7, 8], [9, 10, 11, 12], [13, 14, 15, 16], [0, 17, 18, 19, 20], [5, 9, 13, 17]]
const path = (chain: number[]) => 'M' + chain.map((i) => P[i].join(' ')).join(' L')

function Cube({ x, y, s, delay }: { x: number; y: number; s: number; delay: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <g className="drift" style={{ animationDelay: delay, transformBox: 'fill-box', transformOrigin: 'center' }}>
        <path d="M0 -36 34 -20 0 -4 -34 -20Z" fill="#2c4d84" />
        <path d="M-34 -20 0 -4 0 36 -34 18Z" fill="#071b3d" />
        <path d="M34 -20 0 -4 0 36 34 18Z" fill="#132f5e" />
        <path d="M-34 -20 0 -4 34 -20M0 -4V36" fill="none" stroke="#6f92cc" strokeOpacity="0.5" />
      </g>
    </g>
  )
}

export function HandArt() {
  return (
    <svg viewBox="0 0 560 380" className="size-full" role="img" aria-label="Illustration of a tracked hand inside a camera frame">
      <path d="M85 60V24h36M439 24h36v36M475 320v36h-36M121 356H85v-36" fill="none" stroke="#33415c" strokeWidth="3" strokeLinecap="round" />
      <g transform="translate(78 8)">
        <g stroke="#7f91b3" strokeWidth="38" strokeLinecap="round" strokeLinejoin="round" fill="none" opacity="0.22">
          {CHAINS.map((c) => <path key={c.join()} d={path(c)} />)}
          <path d={path([0, 5, 9, 13, 17, 0])} fill="#7f91b3" />
        </g>
        <g stroke="#25395f" strokeWidth="2.5" fill="none" strokeLinejoin="round">
          {CHAINS.map((c) => <path key={c.join()} d={path(c)} />)}
        </g>
        <path d={`${path([1, 5, 2])} ${path([0, 9, 1])} ${path([0, 13, 5])} ${path([9, 17, 0])}`} fill="none" stroke="#25395f" strokeOpacity="0.28" />
        {P.map(([x, y], i) => <circle key={i} cx={x} cy={y} r="5.5" fill="#fff" stroke="#071b3d" strokeWidth="2.5" />)}
        <circle cx={P[8][0]} cy={P[8][1]} r="20" fill="#1685f8" fillOpacity="0.16" />
        <circle cx={P[8][0]} cy={P[8][1]} r="9" fill="#1685f8" stroke="#fff" strokeWidth="3" />
      </g>
      <Cube x={62} y={175} s={1} delay="0s" />
      <Cube x={492} y={236} s={1.15} delay="-4s" />
    </svg>
  )
}
