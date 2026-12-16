import { useCallback, useEffect, useState } from 'react'
import { AlarmClock, ArrowRight, Columns2, Play, Rows2 } from 'lucide-react'
import ChatPanel, { roles } from '../components/ChatPanel.jsx'
import CodeEditor from '../components/CodeEditor.jsx'
import Confirm from '../components/Confirm.jsx'
import Header from '../components/Header.jsx'
import TaskPanel from '../components/TaskPanel.jsx'
import TestPanel from '../components/TestPanel.jsx'
import { api } from '../lib/api.js'
import { formatClock, summarizeRun } from '../lib/feedback.js'
import { preloadPython, runPythonTests } from '../python/runner.js'

const nowIso = () => new Date().toISOString()

async function runOnce(task, code) {
  const { results, error, stdout } = await runPythonTests({ code, fnName: task.function_name, tests: task.tests })
  return { at: nowIso(), code, results, error, stdout }
}

export default function Workspace({ task, session, setSession, onFinish, health }) {
  const [now, setNow] = useState(Date.now)
  const [open, setOpen] = useState(true)
  const [stacked, setStacked] = useState(false)
  const [pane, setPane] = useState('Task')
  const [testsOpen, setTestsOpen] = useState(false)
  const [running, setRunning] = useState(false)
  const [confirm, setConfirm] = useState(false)
  const [finishing, setFinishing] = useState(false)
  const [tab, setTab] = useState('iv')
  const [pending, setPending] = useState({ iv: false, ca: false })
  const [runtime, setRuntime] = useState('Loading Python…')

  const left = Math.max(0, task.time_limit_sec - Math.floor((now - session.startedAt) / 1000))
  const last = session.testRuns.at(-1)
  const stale = last && last.code !== session.code
  const busy = pending.iv || pending.ca
  const setCode = useCallback(code => setSession(s => ({ ...s, code })), [setSession])

  useEffect(() => {
    preloadPython().then(() => setRuntime('Python ready'), () => setRuntime('Run tests to retry Python'))
  }, [])

  useEffect(() => {
    if (finishing) return
    const timer = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [finishing])

  async function runTests() {
    if (running || finishing || confirm) return
    setRunning(true)
    setTestsOpen(true)
    setPane('Code')
    const run = await runOnce(task, session.code)
    setRuntime(run.results ? 'Python ready' : 'Check output')
    setSession(s => ({ ...s, testRuns: [...s.testRuns, run] }))
    setRunning(false)
  }

  async function send(key, text, retry) {
    if (pending[key] || finishing) return
    const previous = session.chats[key]
    const messages = retry ? previous.slice(0, -1) : [...previous, { role: 'user', content: text, at: nowIso() }]
    function update(chat) {
      setSession(s => ({ ...s, chats: { ...s.chats, [key]: chat } }))
    }
    update(messages)
    setPending(p => ({ ...p, [key]: true }))
    try {
      const res = await api.chat({
        task_id: task.id,
        role: key === 'iv' ? 'interviewer' : 'assistant',
        messages: messages.filter(m => !m.error).map(({ role, content }) => ({ role, content })),
        code: session.code,
        seconds_left: left,
        test_summary: stale ? 'Code changed since the last run. Current code is untested.' : summarizeRun(last),
      })
      update([...messages, { role: 'assistant', content: res.reply, at: nowIso(), source: res.source }])
    } catch (err) {
      update([...messages, { role: 'assistant', content: err.message, at: nowIso(), error: true }])
    } finally {
      setPending(p => ({ ...p, [key]: false }))
    }
  }

  async function finish() {
    setConfirm(false)
    setFinishing(true)
    const endedAt = Date.now()
    const finalRun = await runOnce(task, session.code)
    onFinish({ endedAt, finalRun })
  }

  return (
    <div className="workspace">
      <Header step={1} health={health}>
        <span className={'timer ' + (left <= 60 ? 'failure' : left <= 300 ? 'warning' : '')} role="timer" aria-label="Coding time left">
          <AlarmClock />{formatClock(left)}
        </span>
        <button className="btn primary finish" onClick={() => setConfirm(true)} disabled={running || finishing || busy}>
          {finishing ? 'Checking code…' : busy ? 'Waiting for AI…' : <><span>Finish coding</span><ArrowRight />Follow-up</>}
        </button>
      </Header>
      <div className="workspace-tools">
        <span role="status">{finishing ? 'Checking your final code…' :
          !left ? 'Time is up. You can still edit or continue to follow-up.' :
          'Start here. Read the task and ask the AI Interviewer about unclear requirements.'}</span>
        <div className="layout-controls">
          <button aria-pressed={!stacked} onClick={() => { setStacked(false); setOpen(true) }}><Columns2 />Side by side</button>
          <button aria-pressed={stacked} onClick={() => { setStacked(true); setOpen(true) }}><Rows2 />Stacked</button>
        </div>
      </div>
      <div className="mobile-nav">
        {['Task', 'Code', 'AI chat'].map(name =>
          <button key={name} aria-pressed={pane === name} onClick={() => { setPane(name); if (name === 'Task') setOpen(true) }}>
            {name}
          </button>)}
      </div>
      <main className={'panels' + (stacked ? ' stacked' : '') + (open ? '' : ' collapsed')} data-pane={pane}>
        <TaskPanel task={task} open={open} onToggle={() => setOpen(!open)} />
        <section className="editor">
          <div className="editor-bar">
            <strong>solution.py</strong>
            <span className="runtime" role="status">{runtime}</span>
            <button className="btn run" onClick={runTests} disabled={running || finishing} title="Run tests (Ctrl or ⌘ + Enter)">
              <Play />{running ? 'Running…' : 'Run tests'}
            </button>
          </div>
          <div className="code-wrap" onKeyDownCapture={e => {
            if (e.key === 'Enter' && (e.ctrlKey || e.metaKey) && !e.nativeEvent.isComposing) {
              e.preventDefault()
              e.stopPropagation()
              runTests()
            }
          }}>
            <CodeEditor value={session.code} readOnly={finishing} onChange={setCode} />
          </div>
          <TestPanel run={last} running={running} stale={stale} open={testsOpen} onToggle={() => setTestsOpen(!testsOpen)} />
        </section>
        <aside className="chats">
          <div className="ai-tabs" role="group" aria-label="Choose AI role">
            {Object.entries(roles).map(([key, { label, Icon }]) => (
              <button key={key} className={key} aria-pressed={tab === key} onClick={() => setTab(key)}>
                <Icon />{label}{pending[key] && '…'}
              </button>
            ))}
          </div>
          {Object.keys(roles).map(key => (
            <ChatPanel key={key} name={key} messages={session.chats[key]} pending={pending[key]}
              onSend={(text, retry) => send(key, text, retry)} hidden={tab !== key} disabled={finishing} />
          ))}
        </aside>
      </main>
      {confirm && <Confirm title="Continue to follow-up?" cancel="Keep coding" confirm="Start follow-up"
        onCancel={() => setConfirm(false)} onConfirm={finish}>
        <p>We’ll check and lock this code, stop the timer and ask {task.follow_ups.length} questions. You can still read your code and results.</p>
        {(!last || stale) && <p className="warning">You haven’t tested this version yet.</p>}
      </Confirm>}
    </div>
  )
}
