// Use observed behavior only. These prompts do not grade the meaning of an answer.
export function passCount(run) {
  if (!run || run.error || !run.results) return null
  return run.results.filter((r) => r.passed).length
}

/** One-line summary of a test run, shown in the UI and sent to the AI roles as context. */
export function summarizeRun(run) {
  if (!run) return null
  if (run.error) return `Run failed before tests could execute: ${run.error}`
  const total = run.results.length
  const failing = run.results.filter((r) => !r.passed)
  if (!failing.length) return `${total}/${total} tests passed.`
  const details = failing
    .map((r) => `"${r.name}" expected ${r.expected}, got ${r.error ?? r.got}`)
    .join('; ')
  return `${total - failing.length}/${total} tests passed. Failing: ${details}`
}


export function nextPractice(task, session) {
  const { finalRun, followUps, testRuns, code } = session
  const passed = passCount(finalRun)
  if (passed === null) {
    const error = finalRun?.error || 'No test result'
    let action = 'Check the reported line and rerun the tests before changing the algorithm.'
    if (/timed out/i.test(error)) action = 'Trace your loop with one order. Check that each iteration advances and that the loop ends.'
    else if (/runtime|worker|load Python|start Python/i.test(error)) action = 'Reload the practice app and run the tests again. This run cannot tell you whether the solution is correct.'
    else if (/function named/i.test(error)) action = 'Restore the function signature from the task and rerun the tests.'
    return { title: 'Get the tests running', evidence: error, action }
  }
  const failed = finalRun.results.find(r => !r.passed)
  if (failed) {
    const test = task.tests.find(t => t.name === failed.name)
    const action = failed.error ? 'Trace the input that triggered this exception. Check the named variable or key at the reported line, then rerun this case.'
      : failed.got === 'None' ? 'This call returned None. Check that the function returns a dictionary on every path, including when the loop never runs.'
      : test?.practice || 'Trace this input one step at a time and find where the actual value differs.'
    return { title: 'Recheck the failing case', evidence: failed.name + '\n' +
      (failed.error || 'Expected ' + failed.expected + ' · Returned ' + failed.got), action }
  }
  const evidence = 'All ' + passed + ' example tests passed.'
  if (!testRuns.some(run => run.code === code && run.results)) {
    return { title: 'Verify the final edit', evidence: evidence + ' You didn’t complete a manual run on this version.',
      action: 'Before finishing, predict the output for the repeated customer case. Run the tests yourself and compare your prediction with the returned value.' }
  }
  const gap = followUps.findIndex(answer => !answer.trim())
  if (gap !== -1) {
    return { title: 'Practice your explanation', evidence: evidence + ' Question ' + (gap + 1) + ' was skipped.',
      action: 'Give a one-minute answer to this question. ' + task.follow_ups[gap] }
  }
  return { title: 'Test a zero-cent order', evidence: evidence + ' None uses a completed order worth zero.',
    action: 'Add one completed order for Alice worth 0 cents. Predict whether Alice should appear, then print the result and check for an entry of 0.' }
}

export function resultLabel(run) {
  const passed = passCount(run)
  return passed === null ? 'No result' : passed + '/' + run.results.length + ' passed'
}

export function formatClock(secs) {
  const s = Math.max(0, secs)
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`
}
