import { Reveal } from '../components/Reveal'
import { STACK } from '../data'

export function TechStack() {
  return (
    <section id="tech" aria-labelledby="tech-title" className="shell py-16 sm:py-24">
      <Reveal>
        <p className="section-label">Tech Stack</p>
        <h2 id="tech-title" className="heading mt-4">What I work with</h2>
        <div className="mt-10 grid gap-5 md:grid-cols-2">
          {STACK.map(({ title, icon: GroupIcon, items }, index) => (
            <div key={title} className={`glass panel p-5 sm:p-7 ${index === 0 ? 'md:row-span-2' : ''}`}>
              <h3 className="flex items-center gap-2.5 text-lg font-bold tracking-tight">
                <GroupIcon className="size-5 text-accent" aria-hidden="true" />
                {title}
              </h3>
              <ul className={`mt-5 grid gap-3 ${index === 0 ? '' : 'lg:grid-cols-2'}`}>
                {items.map(({ name, icon: Icon }) => (
                  <li key={name} className="tile flex items-center gap-3.5 rounded-2xl p-3">
                    <span className="icon-chip size-11 !rounded-xl">
                      <Icon className="size-5" aria-hidden="true" />
                    </span>
                    <span className="font-semibold">{name}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </Reveal>
    </section>
  )
}
