import { ArrowDown, ArrowRight, MapPin } from 'lucide-react'
import { CodeSculpture } from '../components/CodeSculpture'

export function Hero() {
  return (
    <section id="home" aria-labelledby="hero-title" className="shell grid items-center gap-10 pt-12 pb-20 sm:pt-20 lg:min-h-[calc(100svh-6rem)] lg:grid-cols-[1.05fr_1fr] lg:gap-6 lg:pt-8 lg:pb-20">
      <div>
        <p className="glass section-label !inline-flex rounded-full py-2 pr-4 pl-3.5 !text-sm !font-medium">C# / ASP.NET Core Developer</p>
        <h1 id="hero-title" className="mt-6 text-[clamp(2.5rem,12.2vw,3.6rem)] leading-[0.98] font-extrabold tracking-[-0.045em] sm:text-[5.25rem] lg:text-[clamp(3.9rem,6.7vw,5.35rem)]">
          <span className="block">Diyorbek </span>
          <span className="block text-[#05081a]">Xojimurodov</span>
        </h1>
        <p className="mt-7 flex flex-wrap items-center gap-x-3 gap-y-1 font-semibold sm:text-lg">
          <MapPin className="size-5 flex-none fill-ink stroke-white" aria-hidden="true" />
          <span>Uzbekistan</span>
          <span aria-hidden="true" className="max-sm:hidden">·</span>
          <span className="max-sm:basis-full max-sm:pl-8">IT Instructor at Mega School</span>
        </p>
        <div className="mt-6 max-w-[34rem] space-y-4 text-[1.02rem] leading-[1.75] text-muted sm:text-lg sm:leading-[1.7]">
          <p>I’m a Backend Developer from Uzbekistan with a strong interest in building reliable applications, designing REST APIs, and understanding software architecture.</p>
          <p>Alongside my programming journey, I work as an IT Instructor at Mega School, helping students explore technology and programming.</p>
        </div>
        <div className="mt-9 flex flex-col gap-3 min-[420px]:flex-row">
          <a href="#projects" className="btn btn-dark !min-h-13 !px-7">
            Explore My Work <ArrowRight className="nudge size-4.5" aria-hidden="true" />
          </a>
          <a href="#about" className="btn btn-light !min-h-13 !px-7">
            About Me <ArrowDown className="size-4.5 text-muted" aria-hidden="true" />
          </a>
        </div>
      </div>
      <CodeSculpture />
    </section>
  )
}
