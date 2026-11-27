import { ArrowRight, GraduationCap } from 'lucide-react'
import { Reveal } from '../components/Reveal'
import { ABOUT_TECH } from '../data'

export function About() {
  return (
    <section id="about" aria-labelledby="about-title" className="shell py-10 sm:py-14">
      <Reveal>
        <div className="glass panel grid gap-10 p-6 sm:p-10 lg:grid-cols-[1.3fr_1.2fr_0.74fr] lg:items-stretch lg:gap-0 lg:px-11 lg:py-14">
          <div className="self-center lg:pr-8">
            <p className="section-label">About</p>
            <h2 id="about-title" className="heading mt-5 !text-[clamp(1.75rem,2.9vw,2.3rem)]">
              Backend Developer <br />
              &amp; <span className="text-accent">IT Instructor</span>
            </h2>
            <p className="mt-5 max-w-md text-[1.05rem] leading-[1.75] text-muted">
              Passionate about backend development, teaching modern technologies, and building solutions that make an impact.
            </p>
          </div>
          <ul aria-label="Core technologies" className="grid grid-cols-3 content-center gap-x-2 gap-y-9 border-line py-2 lg:border-x lg:px-4">
            {ABOUT_TECH.map(({ name, short, icon: Icon }) => (
              <li key={name} className="group flex flex-col items-center gap-3 text-center">
                <span className="icon-chip size-14 transition-transform duration-300 group-hover:-translate-y-1">
                  <Icon className="size-6.5" aria-hidden="true" />
                </span>
                <span className="text-[0.8rem] leading-tight font-semibold sm:text-sm">
                  {short ? <abbr title={name} className="no-underline">{short}</abbr> : name}
                </span>
              </li>
            ))}
          </ul>
          <div className="lg:pl-7">
            <div className="glass relative flex h-full min-h-52 flex-col justify-between gap-8 rounded-3xl p-6 lg:p-5">
              <span className="icon-chip size-16">
                <GraduationCap className="size-8" aria-hidden="true" />
              </span>
              <div>
                <h3 className="text-xl font-bold tracking-tight">IT Instructor</h3>
                <p className="mt-1 pr-12 text-muted">at Mega School</p>
              </div>
              <a href="#contact" aria-label="Go to contact details" className="btn btn-light absolute right-4 bottom-4 !size-11 !min-h-0 !p-0">
                <ArrowRight className="nudge size-4.5" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  )
}
