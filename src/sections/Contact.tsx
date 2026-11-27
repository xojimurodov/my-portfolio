import { ArrowUpRight, CodeXml, Mail, Send, type LucideIcon } from 'lucide-react'
import { Reveal } from '../components/Reveal'

// Set in .env.local (see .env.example). Kept out of the source on purpose.
const email = (import.meta.env.VITE_CONTACT_EMAIL as string | undefined)?.trim()

type Contact = { label: string; value: string; href?: string; icon: LucideIcon; external?: boolean }

const CONTACTS: Contact[] = [
  { label: 'GitHub', value: 'github.com/xojimurodov', href: 'https://github.com/xojimurodov', icon: CodeXml, external: true },
  { label: 'Telegram', value: '@Xojimurodov9', href: 'https://t.me/Xojimurodov9', icon: Send, external: true },
  { label: 'Email', value: email || 'Address not set yet', href: email ? `mailto:${email}` : undefined, icon: Mail },
]

function Row({ label, value, href, icon: Icon, external }: Contact) {
  const body = (
    <>
      <span className="icon-chip size-12 !rounded-2xl">
        <Icon className="size-5.5" aria-hidden="true" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm text-muted">{label}</span>
        <span className="block font-semibold [overflow-wrap:anywhere] max-[400px]:text-sm">{value}</span>
      </span>
    </>
  )
  const box = 'flex items-center gap-4 rounded-3xl p-3.5 pr-5'
  if (!href) return <div className={`${box} border border-dashed border-navy/25`}>{body}</div>
  return (
    <a href={href} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})} className={`tile group ${box}`}>
      {body}
      <ArrowUpRight className="size-5 flex-none text-muted transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
      {external && <span className="sr-only">(opens in a new tab)</span>}
    </a>
  )
}

export function Contact() {
  return (
    <section id="contact" aria-labelledby="contact-title" className="shell pt-12 pb-16 sm:pt-20 sm:pb-24">
      <Reveal>
        <div className="glass panel grid gap-10 p-6 sm:p-10 lg:grid-cols-[1.05fr_1fr] lg:items-center lg:p-14">
          <div>
            <p className="section-label">Connect</p>
            <h2 id="contact-title" className="heading mt-5">
              Let’s Build Something <br className="hidden sm:block" />
              Great Together
            </h2>
          </div>
          <ul className="space-y-3.5">
            {CONTACTS.map((c) => <li key={c.label}><Row {...c} /></li>)}
          </ul>
        </div>
      </Reveal>
    </section>
  )
}
