import { BookOpen, ChevronDown } from 'lucide-react'
import RichText from '../lib/RichText.jsx'

export default function TaskPanel({ task, open, onToggle }) {
  return (
    <section className="task">
      <button className="panel-title" onClick={onToggle} aria-expanded={open} aria-controls="spec">
        <BookOpen /> Task <ChevronDown className="chevron" />
      </button>
      <div id="spec" hidden={!open}>
        <h1>{task.display_name || task.title}</h1>
        <p>{task.summary}</p>
        <pre className="signature">{task.signature}</pre>
        <h3>{task.input_heading}</h3>
        <ul>{task.input_fields.map(f => <li key={f.name}><code>{f.name}</code> — <RichText text={f.desc} /></li>)}</ul>
        <h3>Return value</h3>
        <p><RichText text={task.returns} /></p>
        <h3>Examples</h3>
        <pre className="examples">{task.examples}</pre>
      </div>
    </section>
  )
}
