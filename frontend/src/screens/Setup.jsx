import { AlarmClock, ArrowRight, Braces, CheckCheck, CodeXml, MessagesSquare, ShieldCheck } from 'lucide-react'
import Header, { stages } from '../components/Header.jsx'

function Illustration() {
  return (
    <svg viewBox="0 0 300 204" aria-hidden="true" className="hero-art" fill="none">
      <defs>
        <pattern id="dots" width="16" height="16" patternUnits="userSpaceOnUse">
          <circle cx="1" cy="1" r="1" fill="#9af5ce" opacity=".35" />
        </pattern>
        <linearGradient id="tile" x1="0" x2="1" y1="0" y2="1">
          <stop stopColor="#b6f7ce" /><stop offset="1" stopColor="#51deb5" />
        </linearGradient>
      </defs>
      <path fill="url(#dots)" d="M0 0h300v204H0z" />
      <g transform="translate(148 90)" stroke="#65dcb4" strokeLinejoin="round" strokeWidth="1.5">
        {[44, 22, 0].map(y => (
          <g key={y} transform={'translate(0 ' + y + ')'}>
            <path fill="#123e39" d="M-104 0v9l104 52 104-52V0z" />
            <path fill={y ? '#19584c' : 'url(#tile)'} d="M0-52 104 0 0 52-104 0Z" />
            <path d="M0 52v9M-85 10v7m7-4v7m7-4v7" />
          </g>
        ))}
        <path d="m-24-13-25 13 25 13m48-26L49 0 24 13M9-18-9 18" stroke="#113d35" strokeWidth="6" strokeLinecap="round" />
        <path d="M-103-44h14m-7-7v14M78-54h20m-10-10v20m32 65h12m-6-6v12" />
      </g>
    </svg>
  )
}

export default function Setup({ task, onStart, health }) {
  const steps = [
    'Read the task, clarify requirements and test your code.',
    'Explain your reasoning in ' + task.follow_ups.length + ' untimed questions.',
    'See the results and choose what to practice next.',
  ]
  return (
    <>
      <Header health={health} />
      <main className="brief">
        <section className="hero">
          <div>
            <div className="eyebrow"><Braces /> {task.category} interview</div>
            <h1>{task.display_name || task.title}</h1>
            <div className="metrics">
              <span><CodeXml />{task.language}</span><span className="level">{task.difficulty}</span>
              <span><AlarmClock />{task.time_limit_sec / 60} min</span><span><CheckCheck />{task.tests.length} tests</span>
            </div>
          </div>
          <Illustration />
        </section>
        <div className="brief-body">
          <section>
            <h2>Your task</h2>
            <p>{task.summary}</p>
            <button className="btn primary start compact" onClick={onStart}>Start interview <ArrowRight /></button>
            <pre className="signature"><code>{task.signature}</code></pre>
            <h2>AI help is optional</h2>
            <div className="role-line"><MessagesSquare /><div><strong>AI Interviewer</strong>
              <p>Ask what counts as a valid order or explain your plan.</p></div></div>
            <div className="role-line assistant"><CodeXml /><div><strong>AI Coding Assistant</strong>
              <p>Request a hint or check how to handle repeated customers.</p></div></div>
          </section>
          <section className="how">
            <h2>How it works</h2>
            <ol>{steps.map((s, i) => <li key={s}><span>{i + 1}</span><div><strong>{stages[i]}</strong><p>{s}</p></div></li>)}</ol>
            <button className="btn primary start" onClick={onStart}>Start interview <ArrowRight /></button>
            <p className="timer-note">The coding timer starts when you begin.</p>
          </section>
        </div>
        <div className="storage"><ShieldCheck /><span>Smith saves your code, chats, tests, answers and timing on this server at review.
          {health.ai_mode === 'live' ? ' Live chat sends your messages and coding context to Anthropic.' : ' This session uses preset AI replies.'}</span>
        </div>
      </main>
    </>
  )
}
