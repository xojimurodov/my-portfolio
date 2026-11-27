import {
  Blocks, Braces, Database, GitBranch, Hash, KeyRound, Layers, Server,
  TableProperties, Webhook, Wrench, type LucideIcon,
} from 'lucide-react'

export const NAV_LINKS = [
  { id: 'about', label: 'About' },
  { id: 'tech', label: 'Tech Stack' },
  { id: 'projects', label: 'Projects' },
  { id: 'contact', label: 'Contact' },
] as const

export type Tech = { name: string; short?: string; icon: LucideIcon }

const csharp: Tech = { name: 'C#', icon: Hash }
const aspnet: Tech = { name: 'ASP.NET Core', icon: Server }
const efcore: Tech = { name: 'Entity Framework Core', short: 'EF Core', icon: Layers }
const rest: Tech = { name: 'REST API', icon: Webhook }
const jwt: Tech = { name: 'JWT', icon: KeyRound }
const postgres: Tech = { name: 'PostgreSQL', icon: Database }

export const ABOUT_TECH: Tech[] = [csharp, aspnet, postgres, efcore, rest, jwt]

export const STACK: { title: string; icon: LucideIcon; items: Tech[] }[] = [
  { title: 'Backend', icon: Blocks, items: [csharp, aspnet, efcore, rest, jwt] },
  { title: 'Database', icon: Database, items: [postgres, { name: 'SQL', icon: TableProperties }] },
  { title: 'Tools', icon: Wrench, items: [{ name: 'Git', icon: GitBranch }, { name: 'Swagger', icon: Braces }] },
]
