import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, ChevronDown } from 'lucide-react'
import Header from '../components/Header.jsx'
import Confirm from '../components/Confirm.jsx'
import { TestResults } from '../components/TestPanel.jsx'
import { resultLabel } from '../lib/feedback.js'
import RichText from '../lib/RichText.jsx'

export default function FollowUp({ task, session, setSession, onDone }) {
  const [step, setStep] = useState(0)
  const [confirm, setConfirm] = useState(false)
  const prompt = useRef(null)
  const previousStep = useRef(0)
  useEffect(() => {
    if (previousStep.current !== step) prompt.current.focus()
    previousStep.current = step
  }, [step])
  const questions = task.follow_ups
  const last = step === questions.length - 1
  const missing = questions.map((_, i) => i).filter(i => !session.followUps[i].trim())

  function setAnswer(value) {
    setSession(s => ({
      ...s, followUps: s.followUps.map((answer, i) => i === step ? value : answer),
    }))
  }

  function advance() {
    if (!last) setStep(step + 1)
    else if (missing.length) setConfirm(true)
    else onDone()
  }

  return (
    <>
      <Header step={2} />
      <main className="follow">
        <aside className="reference">
          <details open>
            <summary>Your submitted code <ChevronDown className="chevron" /></summary>
            <pre>{session.code || 'The editor was empty.'}</pre>
          </details>
          <details>
            <summary>Tests &amp; output · {resultLabel(session.finalRun)}<ChevronDown className="chevron" /></summary>
            <div className="test-results"><TestResults run={session.finalRun} /></div>
          </details>
          {session.chats.ca.length > 0 && <details>
            <summary>Coding assistant chat <ChevronDown className="chevron" /></summary>
            <div className="transcript">
              {session.chats.ca.map((m, i) => <div key={i}><strong>{m.role === 'user' ? 'You' : 'Assistant'}</strong>
                <div className="bubble"><RichText text={m.content} /></div></div>)}
            </div>
          </details>}
        </aside>
        <section className="question">
          <div className="eyebrow">Follow-up · Untimed</div>
          <h1>Explain your solution</h1>
          <p>Your coding timer has stopped. You can revisit each answer before review.</p>
          <div className="progress">
            {questions.map((_, i) => <button key={i} onClick={() => setStep(i)} aria-current={step === i ? 'step' : undefined}
              aria-label={'Question ' + (i + 1) + (session.followUps[i].trim() ? ', answered' : ', unanswered')}
              className={session.followUps[i].trim() ? 'answered' : ''} />)}
          </div>
          <div className="subtle" aria-live="polite">Question {step + 1} of {questions.length}</div>
          <label ref={prompt} tabIndex={-1} htmlFor="answer">{questions[step]}</label>
          <textarea id="answer" key={step} placeholder="Type your answer…" value={session.followUps[step]}
            onChange={e => setAnswer(e.target.value)} />
          <div className="actions">
            {step > 0 && <button className="btn" onClick={() => setStep(step - 1)}><ArrowLeft />Back</button>}
            <button className="btn primary" onClick={advance}>
              {last ? 'Finish & review' : session.followUps[step].trim() ? 'Next question' : 'Skip question'}<ArrowRight />
            </button>
          </div>
        </section>
      </main>
      {confirm && <Confirm title="Review with missing answers?" cancel="Go back" confirm="Finish anyway"
        onCancel={() => { setStep(missing[0]); setConfirm(false) }} onConfirm={onDone}>
        {missing.length} of {questions.length} questions unanswered. Starting review will save this session and lock your answers.
      </Confirm>}
    </>
  )
}
