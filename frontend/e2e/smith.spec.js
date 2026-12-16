import { test, expect } from '@playwright/test'

const example = `def summarize_orders(orders):
    totals = {}
    for order in orders:
        if order['status'] == 'completed':
            totals[order['customer']] = order['amount_cents']
    return totals

print("Checking my totals")`
const button = (page, name) => page.getByRole('button', { name, exact: true })

async function edit(page, code) {
  await page.locator('.cm-content').click()
  await page.keyboard.press('ControlOrMeta+a')
  await page.keyboard.insertText(code)
}

test.beforeEach(async ({ page }) => {
  await page.route('**/*', route => {
    const url = new URL(route.request().url())
    return url.hostname === '127.0.0.1' ? route.continue() : route.abort()
  })
  await page.goto('/')
  await button(page, 'Start interview').click()
})

test('clarification, separate role drafts and chat retry', async ({ page }) => {
  await page.route('**/api/chat', route => route.abort(), { times: 1 })
  await page.locator('.iv .prompt').click()
  await button(page, 'Send to AI Interviewer').click()
  await button(page, 'Retry message').click()
  await expect(page.getByText(/Only completed orders count/)).toBeVisible()
  await expect(page.locator('.iv .message.user')).toHaveCount(1)
  await button(page, 'Coding help').click()
  await page.locator('.ca .prompt').click()
  await button(page, 'Interviewer').click()
  await expect(page.locator('.iv textarea')).toHaveValue('')
  await button(page, 'Coding help').click()
  await page.locator('.ca textarea').press('Enter')
  await expect(page.getByText(/Trace the two/)).toBeVisible()
})

test('test output, cancellation, final result, feedback and idempotent save retry', async ({ page, request }) => {
  await edit(page, example)
  await page.keyboard.press('ControlOrMeta+Enter')
  await expect(page.locator('#test-details')).toContainText('Checking my totals')
  await expect(page.locator('#test-details')).toContainText("{'Alice': 200}")
  await page.locator('.finish').click()
  await page.keyboard.press('Escape')
  await edit(page, example + '\n# change')
  await expect(page.getByText(/Code changed/)).toBeVisible()
  await page.locator('.finish').click()
  await button(page, 'Start follow-up').click()
  await page.locator('#answer').fill('I traced the customer key.')
  await button(page, 'Next question').click()
  await button(page, 'Back').click()
  await expect(page.locator('#answer')).toHaveValue('I traced the customer key.')
  await button(page, 'Next question').click()
  await button(page, 'Skip question').click()
  await button(page, 'Finish & review').click()
  const ids = []
  await page.route('**/api/sessions', async route => {
    ids.push(route.request().postDataJSON().session_id)
    if (ids.length === 1) {
      await route.fetch()
      return route.abort()
    }
    return route.continue()
  })
  await button(page, 'Finish anyway').click()
  await button(page, 'Retry save').click()
  await expect(page.getByText('Session saved')).toBeVisible()
  await expect(page.locator('.practice')).toContainText('300 to 500')
  expect(ids).toEqual([ids[0], ids[0]])
  const rows = await (await request.get('/api/sessions')).json()
  expect(rows.filter(row => row.id === ids[0].replaceAll('-', ''))).toHaveLength(1)
  const record = await (await request.get('/api/sessions/' + rows[0].id)).json()
  expect(record.data.final_run.code).toBe(record.data.final_code)
  expect(record.data.test_runs).toHaveLength(1)
  expect(record.data.final_run.stdout).toContain('Checking my totals')
})

test('syntax error, timeout and Python worker recovery', async ({ page }) => {
  await button(page, 'Stacked').click()
  await edit(page, 'def broken(')
  await button(page, 'Run tests').click()
  await expect(page.locator('.error')).toContainText('SyntaxError')
  await edit(page, 'while True: pass')
  await button(page, 'Run tests').click()
  await expect(page.locator('.error')).toContainText('Timed out')
  const code = example.replace("totals[order['customer']] = ", "totals[order['customer']] = totals.get(order['customer'], 0) + ")
    .replace('    return totals', '    print(totals)\n    return totals')
  await edit(page, code)
  await button(page, 'Run tests').click()
  await expect(page.getByText('4/4 passed')).toBeVisible()
  await expect(page.locator('.case').first()).toContainText('Printed')
})

test('phone keeps stage, editor, output and follow-up reference accessible', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await button(page, 'AI chat').click()
  await expect(page.locator('.iv .prompt')).toBeVisible()
  await button(page, 'Code').click()
  await edit(page, example)
  await button(page, 'Run tests').click()
  await expect(page.locator('#test-details')).toContainText('Checking my totals')
  expect((await page.locator('.code-wrap').boundingBox()).height).toBeGreaterThan(120)
  await page.locator('.finish').click()
  await button(page, 'Start follow-up').click()
  await expect(page.locator('.reference pre').first()).toContainText('summarize_orders')
  await expect(page.locator('[aria-current="step"]').first()).toHaveText(/Follow-up/)
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390)
})
