import { useEffect, useRef, useState } from 'react'
import { ArrowUp, CodeXml, MessagesSquare, RotateCcw } from 'lucide-react'
import RichText from '../lib/RichText.jsx'

export const roles = {
  iv: {
    title: 'AI Interviewer', Icon: MessagesSquare, label: 'Interviewer',
    detail: 'Clarifies requirements and asks about your reasoning.',
    placeholder: 'Ask about requirements…',
    prompt: 'Should I include cancelled orders?',
  },
  ca: {
    title: 'AI Coding Assistant', Icon: CodeXml, label: 'Coding help',
    detail: 'Offers hints, Python examples and debugging help.',
    placeholder: 'Ask for a hint or code review…',
    prompt: 'How can I check repeated customers?',
  },
}

export default function ChatPanel({ name, messages, pending, onSend, hidden, disabled }) {
  const { title, Icon, detail, placeholder, prompt } = roles[name]
  const [draft, setDraft] = useState('')
  const list = useRef(null)
  const input = useRef(null)
  useEffect(() => {
    if (!hidden) list.current.scrollTop = list.current.scrollHeight
  }, [messages, pending, hidden])

  function send() {
    if (!draft.trim() || pending || disabled) return
    onSend(draft.trim())
    setDraft('')
    input.current.focus()
  }

  return (
    <section className={'chat ' + name} hidden={hidden} aria-label={title}>
      <div className="role-line">
        <Icon /><div><strong>{title}</strong><p>{detail}</p></div>
      </div>
      <div className="messages" ref={list} role="log" aria-label={title + ' messages'}>
        {messages.map((m, i) => (
          <div key={i} className={'message ' + m.role}>
            <strong>{m.role === 'user' ? 'You' : title}</strong>
            <div className={m.error ? 'error' : 'bubble'}><RichText text={m.content} /></div>
            {m.error && i === messages.length - 1 &&
              <button className="btn" disabled={disabled || pending} onClick={() => onSend(messages[i - 1].content, true)}>
                <RotateCcw /> Retry message
              </button>}
          </div>
        ))}
        {!messages.some(m => m.role === 'user') &&
          <button className="prompt" disabled={disabled} onClick={() => { setDraft(prompt); input.current.focus() }}>
            Try asking<br /><strong>{prompt}</strong>
          </button>}
        {pending && <p role="status">{title} is replying…</p>}
      </div>
      <div className="composer">
        <textarea ref={input} rows={2} aria-label={'Message ' + title} placeholder={placeholder}
          value={draft} onChange={e => setDraft(e.target.value)}
          onKeyDown={e => {
            if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
              e.preventDefault()
              send()
            }
          }}
        />
        <button className="btn primary" onClick={send} disabled={disabled || pending || !draft.trim()} aria-label={'Send to ' + title}>
          <ArrowUp />
        </button>
      </div>
    </section>
  )
}
