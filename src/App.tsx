import { Background } from './components/Background'
import { Navbar } from './components/Navbar'
import { About } from './sections/About'
import { Contact } from './sections/Contact'
import { Hero } from './sections/Hero'
import { Projects } from './sections/Projects'
import { TechStack } from './sections/TechStack'

export default function App() {
  return (
    <div className="relative isolate overflow-x-clip">
      <a href="#main" className="skip-link">Skip to content</a>
      <Background />
      <Navbar />
      <main id="main">
        <Hero />
        <About />
        <TechStack />
        <Projects />
        <Contact />
      </main>
      <footer className="shell pb-10 text-center text-sm text-muted">© 2026 Diyorbek Xojimurodov</footer>
    </div>
  )
}
