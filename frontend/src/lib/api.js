async function request(path, options = {}) {
  let res
  try {
    res = await fetch(path, { headers: { 'Content-Type': 'application/json' }, signal: AbortSignal.timeout(45000), ...options })
  } catch (err) {
    if (err.name === 'TimeoutError') throw new Error('The request timed out. Please try again.')
    throw new Error('Cannot connect to Smith. Check the connection and try again.')
  }
  const body = await res.json().catch(() => ({}))
  if (!res.ok) {
    if (typeof body.detail === 'string') throw new Error(body.detail)
    // The Vite dev proxy answers with a bare 5xx when the backend isn't running.
    if (res.status >= 500) throw new Error('Smith is temporarily unavailable. Please try again.')
    throw new Error(`Request failed (${res.status})`)
  }
  return body
}

const post = (path, data) => request(path, { method: 'POST', body: JSON.stringify(data) })

export const api = {
  health: () => request('/api/health'),
  tasks: () => request('/api/tasks'),
  task: (id) => request(`/api/tasks/${encodeURIComponent(id)}`),
  chat: (payload) => post('/api/chat', payload),
  saveSession: (session) => post('/api/sessions', session),
}
