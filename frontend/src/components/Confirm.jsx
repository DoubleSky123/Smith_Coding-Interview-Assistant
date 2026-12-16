import { useEffect, useRef } from 'react'

export default function Confirm({ title, children, cancel, confirm, onCancel, onConfirm }) {
  const ref = useRef(null)
  useEffect(() => {
    const dialog = ref.current
    dialog.showModal()
    return () => dialog.close()
  }, [])
  return (
    <dialog ref={ref} aria-labelledby="dialog-title" aria-describedby="dialog-copy" onCancel={onCancel}>
      <h2 id="dialog-title">{title}</h2>
      <div id="dialog-copy">{children}</div>
      <div className="actions">
        <button className="btn" onClick={onCancel}>{cancel}</button>
        <button className="btn primary" onClick={onConfirm}>{confirm}</button>
      </div>
    </dialog>
  )
}
