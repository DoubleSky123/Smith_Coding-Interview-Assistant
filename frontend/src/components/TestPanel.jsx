import { CheckCircle2, ChevronDown, CircleX, Terminal } from 'lucide-react'
import { passCount } from '../lib/feedback.js'

export function TestResults({ run }) {
  if (!run) return <p>Run the tests to compare return values and see your print output.</p>
  return (
    <>
      {run.stdout && <div className="printed"><strong>Program output</strong><pre>{run.stdout}</pre></div>}
      {run.error && <div className="error" role="alert">{run.error}</div>}
      {run.results?.toSorted((a, b) => Number(a.passed) - Number(b.passed)).map((r) => (
        <details key={r.name} className="case" open={!r.passed || !!r.stdout}>
          <summary>
            {r.passed ? <CheckCircle2 className="success" aria-label="Passed" /> : <CircleX className="failure" aria-label="Failed" />}
            {r.name}<ChevronDown className="chevron" />
          </summary>
          <div className="values">
            <span>Expected</span><code>{r.expected}</code>
            {r.error ? <><span>Error</span><code className="failure">{r.error}</code></> :
              <><span>Returned</span><code>{r.got}</code></>}
            {r.stdout && <><span>Printed</span><pre>{r.stdout}</pre></>}
          </div>
        </details>
      ))}
      {run.results && !run.stdout && !run.results.some(r => r.stdout) &&
        <p className="subtle">No printed output. Use <code>print()</code> in your function and run again to inspect values.</p>}
    </>
  )
}

export default function TestPanel({ run, running, stale, open, onToggle }) {
  const passed = passCount(run)
  const total = run?.results?.length
  let status = 'Not run'
  if (running) status = 'Running…'
  else if (stale) status = 'Code changed · Run again'
  else if (run?.error) status = 'Check error'
  else if (run) status = passed + '/' + total + ' passed'

  return (
    <section className="test-panel">
      <button className="panel-title" onClick={onToggle} aria-expanded={open} aria-controls="test-details">
        <Terminal /> Tests &amp; output
        <span role="status" className={running || !run ? '' : stale ? 'warning' : passed === total ? 'success' : 'failure'}>
          {status}
        </span>
        <ChevronDown className="chevron" />
      </button>
      <div className="test-results" id="test-details" hidden={!open} key={run?.at}>
        {running ? <p>Running Python in your browser…</p> : (
          <>
            {stale && <p className="warning">These results belong to the previous code.</p>}
            <TestResults run={run} />
          </>
        )}
      </div>
    </section>
  )
}
