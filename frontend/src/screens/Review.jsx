import { useState } from 'react'
import { ArrowRight, CheckCircle2, ChevronDown, RotateCcw, Target } from 'lucide-react'
import Header from '../components/Header.jsx'
import Confirm from '../components/Confirm.jsx'
import { TestResults } from '../components/TestPanel.jsx'
import { formatClock, nextPractice, resultLabel } from '../lib/feedback.js'

export default function Review({ task, session, saveState, onRetry, onRestart }) {
  const [confirm, setConfirm] = useState(false)
  const practice = nextPractice(task, session)
  const elapsed = Math.round((session.endedAt - session.startedAt) / 1000)
  const count = messages => messages.filter(m => m.role === 'user').length
  const answers = session.followUps.filter(a => a.trim()).length
  const saved = saveState.status === 'saved'

  return (
    <>
      <Header step={3} />
      <main className="review">
        <div className="review-title">
          <div><div className="eyebrow">Session complete</div><h1>Interview review</h1></div>
          <div className="save-state" role="status">
            {saveState.status === 'saving' && 'Saving session…'}
            {saved && <><CheckCircle2 />Session saved</>}
            {saveState.status === 'error' && <><span className="failure">Save unconfirmed. {saveState.error}</span>
              <button className="btn" onClick={onRetry}><RotateCcw />Retry save</button></>}
          </div>
        </div>
        <dl className="stats">
          {[
            ['Final tests', resultLabel(session.finalRun)],
            ['Coding time', formatClock(elapsed)],
            ['Your test runs', session.testRuns.length],
            ['Answers', answers + '/' + task.follow_ups.length],
          ].map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
        </dl>
        <section className="practice">
          <div className="eyebrow"><Target />Practice next</div>
          <h2>{practice.title}</h2>
          <p className="evidence">{practice.evidence}</p>
          <p>{practice.action}</p>
        </section>
        <p className="subtle">Rule-based guidance uses your tests and activity. It doesn’t score the quality of written explanations.</p>
        <h2>Session details</h2>
        <div className="reference">
          <details open>
            <summary>Final tests &amp; output <ChevronDown className="chevron" /></summary>
            <div className="test-results"><TestResults run={session.finalRun} /></div>
          </details>
          <details>
            <summary>Your code and test history <ChevronDown className="chevron" /></summary>
            <pre>{session.code || 'The editor was empty.'}</pre>
            {session.testRuns.map((run, i) => <details key={i}>
              <summary>Run {i + 1} · {resultLabel(run)}<ChevronDown className="chevron" /></summary>
              <pre>{run.code}</pre><div className="test-results"><TestResults run={run} /></div>
            </details>)}
            {!session.testRuns.length && <p>Only the automatic check ran. Try a manual test before submitting next time.</p>}
          </details>
          <details>
            <summary>Follow-up answers and AI use <ChevronDown className="chevron" /></summary>
            <p>You sent {count(session.chats.iv)} messages to the interviewer and {count(session.chats.ca)} to the coding assistant.</p>
            {task.follow_ups.map((question, i) => <div className="answer" key={i}>
              <strong>{question}</strong><p>{session.followUps[i].trim() || 'Skipped'}</p>
            </div>)}
            <p>{count(session.chats.ca) ? 'Name one suggestion you considered. What evidence led you to accept, modify or reject it?' :
              'You worked without the coding assistant. Explain one decision and how you checked it independently.'}</p>
          </details>
        </div>
        <button className="btn primary" disabled={saveState.status === 'saving'} onClick={() => setConfirm(true)}>
          New interview <ArrowRight />
        </button>
      </main>
      {confirm && <Confirm title="Start a new interview?" cancel="Stay here" confirm="Start over"
        onCancel={() => setConfirm(false)} onConfirm={onRestart}>
        {saved ? 'This closes the current review. The session stays saved on the server.' :
          'Saving hasn’t been confirmed. Starting over will discard the current review. You can stay and retry the save.'}
      </Confirm>}
    </>
  )
}
