import assert from 'node:assert/strict'
import test from 'node:test'
import { formatClock, nextPractice, passCount, resultLabel, summarizeRun } from './feedback.js'

const task = { tests: [{ name: 'Alice', practice: 'Trace two orders.' }], follow_ups: ['Explain the loop.'] }
const run = { code: '# TODO', results: [{ name: 'Alice', passed: true }] }
const session = { code: run.code, testRuns: [run], finalRun: run, followUps: ['Both count.'] }
const practice = overrides => nextPractice(task, { ...session, ...overrides })

test('results take precedence over comments, including a leftover TODO', () => {
  assert.equal(passCount(run), 1)
  assert.equal(resultLabel(run), '1/1 passed')
  assert.match(practice({}).action, /0 cents/)
})

test('a failing case provides the observed mismatch and its own exercise', () => {
  const finalRun = { results: [{ name: 'Alice', passed: false, expected: '500', got: '200' }] }
  assert.match(summarizeRun(finalRun), /expected 500, got 200/)
  assert.match(practice({ finalRun }).evidence, /500.*200/)
  assert.equal(practice({ finalRun }).action, 'Trace two orders.')
  finalRun.results[0].got = 'None'
  assert.match(practice({ finalRun }).action, /return/)
})

test('run failures do not become incorrect answers', () => {
  assert.equal(passCount({ error: 'Runtime' }), null)
  assert.match(practice({ finalRun: { error: 'Timed out' } }).action, /loop/)
  assert.match(practice({ finalRun: { error: 'Could not load Python' } }).action, /Reload/)
})

test('an old result cannot establish that the final edit was checked', () => {
  assert.match(practice({ code: 'new' }).title, /final edit/)
  assert.match(practice({ testRuns: [] }).title, /final edit/)
})

test('whitespace counts as skipped, with a specific prompt', () => {
  assert.match(practice({ followUps: ['  '] }).action, /Explain the loop/)
})

test('clock stops at zero', () => {
  assert.equal(formatClock(1200), '20:00')
  assert.equal(formatClock(-3), '00:00')
})
