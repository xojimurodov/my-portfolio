import type { CSSProperties } from 'react'

const vars = (v: Record<string, string>) => v as CSSProperties

/** A deliberately small set of navy spheres, mostly off-canvas. */
export function Background() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      <div className="absolute inset-x-0 top-0 h-[900px] bg-[radial-gradient(60%_55%_at_75%_40%,rgb(214_229_252/0.55),transparent_70%)]" />
      <div className="orb -top-44 -right-36 max-md:-top-52 max-md:-right-44" style={vars({ '--size': '440px', '--lx': '28%', '--ly': '76%' })} />
      <div className="orb orb-soft top-[330px] left-[min(-300px,calc(50%_-_1044px))] max-md:-left-[340px]" style={vars({ '--size': '430px', '--shift': '-120px' })} />
      <div className="orb top-[25%] -right-[250px]" style={vars({ '--size': '370px', '--lx': '22%', '--ly': '40%', '--shift': '-90px' })} />
      <div className="orb orb-soft top-[68%] -left-[240px]" style={vars({ '--size': '420px', '--ly': '30%', '--shift': '-100px' })} />
      <div className="orb orb-soft -right-[190px] bottom-[2%]" style={vars({ '--size': '320px', '--lx': '30%', '--shift': '-60px' })} />
    </div>
  )
}
