import { useEffect, useState } from 'react'
import { Check, Moon, SquareTerminal, Sun } from 'lucide-react'

export const stages = ['Coding', 'Follow-up', 'Review']

function initialTheme() {
  try {
    const saved = localStorage.getItem('smith-theme')
    if (saved === 'light' || saved === 'dark') return saved
  } catch { /* Theme persistence is optional. */ }
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

export default function Header({ step, health, children }) {
  const [theme, setTheme] = useState(initialTheme)
  const next = theme === 'light' ? 'dark' : 'light'
  useEffect(() => {
    document.documentElement.dataset.theme = theme
    try { localStorage.setItem('smith-theme', theme) } catch { /* Private browsing */ }
  }, [theme])

  return (
    <header className="topbar">
      <div className="brand"><SquareTerminal size={29} strokeWidth={2.4} />Smith<span>.</span></div>
      {step ? (
        <ol className="stages" aria-label="Interview progress">
          {stages.map((name, i) => (
            <li key={name} aria-current={step === i + 1 ? 'step' : undefined} className={i + 1 < step ? 'done' : ''}>
              <span>{i + 1 < step ? <Check size={14} /> : i + 1}</span>{name}
            </li>
          ))}
        </ol>
      ) : <span className="brand-sub">Coding interview practice</span>}
      <div className="top-actions">
        {health && <span className="mode" title={health.model || 'Practice with preset replies'}>
          {health.ai_mode === 'live' ? 'Live AI' : 'Scripted AI'}
        </span>}
        {children}
        <button className="icon-btn" aria-label={'Switch to ' + next + ' mode'} title={'Switch to ' + next + ' mode'}
          onClick={() => setTheme(next)}>
          {theme === 'light' ? <Moon /> : <Sun />}
        </button>
      </div>
    </header>
  )
}
