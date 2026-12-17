# Smith · AI-assisted coding interview practice

**CS5340 Human-Computer Interaction · Fall 2026 · Team 9**

Kunyi Shi, Jiaxin Jia and Xinyuan Fan

**[Watch the final demo on Google Drive (11:04)](https://drive.google.com/file/d/1rZ17ZfCwBVcuWcVdZwxxvxK8ud3tM8G1/view?usp=sharing)** · [Run Smith](#run-smith) · [Repeat the demo](#repeat-the-demo) · [Usability study](docs/evaluation.md) · [GitHub](https://github.com/DoubleSky123/Smith_Coding-Interview-Assistant)

Smith helps computer science students practice interviews where AI assistance is allowed. Ask the interviewer to clarify a requirement, get a hint from the coding assistant, run Python tests and explain which advice you used.

In the demo, Alice places two orders for 300 and 200 cents. Three tests pass, but the function returns only 200. The student uses the printed totals to find the mistake, fixes it and explains why the result should be 500.

![Smith coding workspace with the Python editor, a test expecting 500 cents but returning 200, and a hint to trace Alice’s running total](docs/screenshots/workspace.png)

| [Interview brief](docs/screenshots/welcome.png) | [Saved review](docs/screenshots/review.png) |
| --- | --- |
| ![The order task, two assistant roles and three interview stages](docs/screenshots/welcome.png) | ![Four tests passed, three questions answered and a new exercise about zero-cent orders](docs/screenshots/review.png) |

These screenshots come from an automated run of the local app with synthetic orders. The timer reflects that run. Select a screenshot to see it at full size.

## Video guide

| Start | Presenter | What to look for |
| --- | --- | --- |
| 0:00 | Jiaxin Jia | Who Smith helps, layout options, cancelled orders and the first failing test |
| 3:26 | Xinyuan Fan | Debugging repeated orders, verifying the fix and answering three follow-up questions |
| 6:49 | Kunyi Shi | Test history, keyboard navigation and recovery from an accidental restart |
| 8:04 | Kunyi Shi | Python execution, session storage and the practice recommendation |
| 9:54 | Kunyi Shi | Classroom testing, what changed and the limits of the current build |

## Run Smith

The demo uses **Scripted AI** and runs real Python tests in your browser. It needs no login, API key, paid service, separate database server or special hardware. Installation requires internet access to npm and PyPI. The build bundles the Python runtime locally.

### 1. Check your tools

| Tool | Required | Tested on Windows |
| --- | --- | --- |
| Python | 3.11 or newer, with `venv` and `pip` | 3.13.7 |
| Node.js | 20.19+ on the 20.x line, or 22.12+ | 22.18.0 |
| npm | Bundled with Node.js | 10.9.3 |
| Browser | JavaScript, WebAssembly and Web Workers | Chrome |

### 2. Get the project

Use Git to clone the repository or extract the GitHub ZIP. Skip this step if you already have a copy. On Windows, use a short parent path such as `C:\src` to avoid the file path limit during Python installation.

```sh
git clone https://github.com/DoubleSky123/Smith_Coding-Interview-Assistant.git
cd Smith_Coding-Interview-Assistant
```

### 3. Build the frontend and start the backend

Start in the project root. Choose one block for your system. Build first so FastAPI can serve the finished frontend and API on the same port. Leave the terminal running.

#### Windows PowerShell

```powershell
Set-Location frontend
npm.cmd ci
npm.cmd run build
Set-Location ../backend
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
$env:SMITH_AI_MODE = "scripted"
.\.venv\Scripts\python.exe -m uvicorn main:app --host 127.0.0.1 --port 8000
```

#### macOS or Linux

```sh
cd frontend
npm ci
npm run build
cd ../backend
python3 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
SMITH_AI_MODE=scripted .venv/bin/python -m uvicorn main:app --host 127.0.0.1 --port 8000
```

### 4. Open the app

Go to [http://127.0.0.1:8000](http://127.0.0.1:8000) and look for **Scripted AI**. The [health check](http://127.0.0.1:8000/api/health) should return `{"ok":true,"ai_mode":"scripted","model":null}`. Press Ctrl+C in the server terminal to stop the app.

## Repeat the demo

**Goal** — Implement `summarize_orders(orders)` in Python. Sum each customer’s completed orders in cents. Ignore cancelled orders and omit anyone with no completed orders. The app includes all [sample inputs, expected outputs and interview questions](backend/tasks.py).

### Start and clarify

1. Choose **Start interview**. The 20-minute timer is advisory. You can keep working when it reaches zero.
2. Under **Interviewer**, select **Try asking** and send “Should I include cancelled orders?” The example is editable. Enter sends a message and Shift+Enter inserts a line break.
3. Wait for **Python ready** and select **Run tests** on the untouched starter. Expect **0/4**.

### Reproduce the bug

Replace the entire editor contents with this first attempt. It deliberately overwrites a customer’s previous amount.

```python
def summarize_orders(orders):
    totals = {}
    for order in orders:
        if order["status"] == "completed":
            name = order["customer"]
            totals[name] = order["amount_cents"]
            print(name, totals[name])
    return totals

print("Checking my totals")
```

Run the tests again. Expect **3/4**. The failing case shows `{'Alice': 500}` under **Expected** and `{'Alice': 200}` under **Returned**. **Printed** shows `Alice 300` followed by `Alice 200`. Switch to **Coding help** and send “How can I check repeated customers?” to get a hint.

### Fix the running total

Replace only the assignment to `totals[name]`, keeping its indentation.

```python
totals[name] = totals.get(name, 0) + order["amount_cents"]
```

Smith marks the previous result **Code changed · Run again**. With the editor focused, press Ctrl+Enter or Cmd+Enter. Expect **4/4** and printed totals of 300 then 500. Leave that tested version unchanged.

### Explain and review

1. Select **Finish coding → Follow-up**, then **Start follow-up**. Smith locks the code, runs a separate automatic check and stops the coding timer.
2. Answer all three untimed questions. Explain how you accumulate repeated orders, how you verified an all-cancelled input returns `{}` and how the printout helped you check the assistant’s suggestion. **Back** preserves your answers.
3. Select **Finish & review**. Look for **Session saved**, **4/4 passed**, **3/3 answers** and **Test a zero-cent order**. Open **Your code and test history** to compare the three manual runs.

If Alice has just one completed order worth zero cents, the correct result is `{"Alice": 0}`. A cancelled order alone would give `{}`. A skipped answer or an edit after the last manual run changes the practice recommendation.

**Controls and accessibility** — Desktop users can switch between **Side by side** and **Stacked**. On phones, use **Task**, **Code** and **AI chat**. Press Escape then Tab to leave the editor. In the restart dialog, Escape returns to the review. Text and icons accompany color cues in both themes.

## Reproducibility check

On December 16, 2026, Fanchao Yu tested Smith and reported that the interview workflow ran smoothly. The test revealed no code issues, so no fixes were needed.

## Evaluation and design

[Study tasks, questions, anonymized results and design changes](docs/evaluation.md) cover one in-person, think-aloud round with three students. All three independently verified the code. Only one independently completed the opening task and one the closing task. The team added a starter question, clearer follow-up navigation and a practice exercise at the top of the review. A second user study is still needed to measure the effect.

Earlier design work includes the [Phase 1 project proposal](Smith_Project_Phase_1_Report_5.docx), [Phase 2 research with six interviewees](Smith_Project_Phase_2_User_Research.docx) and [Phase 3 HTML prototype](smith-prototype.html). The HTML prototype simulates test results. Use the React and FastAPI app for the recorded task. The current [screen components](frontend/src/screens) and [styles](frontend/src/styles.css) implement the final design.

## Known limitations

- Smith includes one Python task with four example tests. Passing them cannot establish correctness for all inputs.
- Scripted replies match keywords and cannot inspect your code. The review uses test outcomes and activity. It cannot assess the quality of an explanation.
- The app keeps work in memory until review. Refreshing can lose unsaved work. The UI does not reopen earlier sessions.
- Session endpoints have no authentication. Run on loopback, use synthetic examples, get consent for study logs and keep databases, participant records and credentials out of Git.

## Architecture and data

| Component | Responsibility |
| --- | --- |
| [React screens](frontend/src/screens), Vite and CodeMirror | Manage the interview stages, editor and separate drafts for each AI role. |
| [Pyodide worker](frontend/src/python/pyWorker.js) | Run Python in the browser, compare return values and collect printed output. [Build script](frontend/prepare-python.js) copies Pyodide 0.29.5 from npm. The worker restarts after a five-second execution timeout. |
| [FastAPI](backend/main.py), Uvicorn and SQLite | Serve the task and site, route chat to [scripted](backend/scripted_ai.py) or [live](backend/ai.py) replies and save completed sessions. |
| [Review rules](frontend/src/lib/feedback.js) | Choose a practice exercise using failed tests, unverified edits and skipped questions. |

Chat requests send the current code, role history, test summary and time remaining to FastAPI. The completed session contains code snapshots, printed output, test results, timestamps, both conversations and answers. The default file is `backend/smith.db`. Set `SMITH_DB` before launch to choose another SQLite file.

### API reference

| Method | Path | Result |
| --- | --- | --- |
| GET | `/api/health` | Mode and configured model |
| GET | `/api/tasks`, `/api/tasks/{id}` | Task list and full specification |
| POST | `/api/chat` | A reply for the `interviewer` or `assistant` role |
| POST | `/api/sessions` | Stores a session. Retrying the same payload with the same optional UUIDv4 `session_id` returns the original ID. A different payload with that ID returns 409. |
| GET | `/api/sessions?limit=50`, `/api/sessions/{id}` | Session summaries (limit 1–200) and a single saved record |

## Development and testing

Dependency files are [requirements.txt](backend/requirements.txt), [package.json](frontend/package.json) and [package-lock.json](frontend/package-lock.json).

### Development with hot reload

After the initial setup, stop the server on port 8000. Open two terminals at the project root. For scripted replies, set `SMITH_AI_MODE=scripted` in the API terminal as in the setup above.

| Terminal | PowerShell | macOS / Linux |
| --- | --- | --- |
| API | `cd backend` then `.\.venv\Scripts\python.exe -m uvicorn main:app --reload --port 8000` | `cd backend` then `.venv/bin/python -m uvicorn main:app --reload --port 8000` |
| UI | `cd frontend` then `npm.cmd run dev` | `cd frontend` then `npm run dev` |

Open the address Vite prints, usually [localhost:5173](http://localhost:5173). Vite forwards `/api` to `127.0.0.1:8000`. The UI at port 8000 is the last production build. Rebuild after changing the frontend to update it.

### Automated tests

Run one block from the checkout root after setup. Expect 6 API tests, 6 frontend unit tests and 4 browser tests to pass. The API tests use a temporary SQLite database. Browser tests rebuild the UI, start a separate scripted API on port 8131 and use `backend/smith-e2e.db`. Leave that port free. Both suites avoid the study database.

```powershell
# Windows PowerShell
Set-Location backend
.\.venv\Scripts\python.exe -m unittest -v
Set-Location ../frontend
npm.cmd test
npx.cmd playwright install chromium
npm.cmd run test:e2e
```

```sh
# macOS or Linux
cd backend
.venv/bin/python -m unittest -v
cd ../frontend
npm test
npx playwright install chromium
npm run test:e2e
```

The browser download is only needed for the end-to-end suite. To use installed Google Chrome, skip the download and run `$env:SMITH_BROWSER = "chrome"` before `npm.cmd run test:e2e` in PowerShell, or use `SMITH_BROWSER=chrome npm run test:e2e` in a POSIX shell. The automated checks cover API validation, feedback selection, role switching, save retries, Python timeouts and the mobile workflow.

### Optional live chat

The demo and tests use preset replies. For live chat, copy [backend/.env.example](backend/.env.example) to `backend/.env`. Clear `SMITH_AI_MODE` in both the file and the server shell. In PowerShell use `Remove-Item Env:SMITH_AI_MODE -ErrorAction SilentlyContinue`. In macOS or Linux use `unset SMITH_AI_MODE`.

- **Anthropic API** — Create a key using the [Claude API quickstart](https://platform.claude.com/docs/en/get-started). Set `ANTHROPIC_API_KEY` and choose a `SMITH_MODEL` available to your account.
- **AWS Bedrock** — Follow the [Claude on Amazon Bedrock guide](https://platform.claude.com/docs/en/build-with-claude/claude-on-amazon-bedrock). Configure AWS credentials outside the repository. Set `SMITH_AI_PROVIDER=bedrock`, `AWS_REGION` and an accessible Bedrock model ID in `SMITH_MODEL`.

Restart the API without forcing scripted mode. Live chat sends messages and coding context to the chosen provider and may incur charges. The health endpoint reports configuration only. It does not check provider access. Never commit `.env` or credentials.

## Troubleshooting

- **Python installation fails on a long Windows path.** Use a short checkout path and recreate the virtual environment there.
- **API works but the page returns 404.** Run `npm run build` in `frontend` and restart FastAPI from `backend`.
- **Python fails to load.** Run `npm ci` then `npm run build`. Check that `frontend/dist/pyodide/pyodide.asm.wasm` exists. Open the app through localhost.
- **Connection error.** Check the health link and port 8000. Restore the API before retrying a chat or save. Keep the current tab open.
- **Tests time out.** Check loop termination, then rerun. The next run starts a fresh worker.
- **Windows script policy blocks npm.** Use `npm.cmd` and the virtual environment’s Python executable as shown above. Activation is optional.

## Credits

- **Application and data** — Kunyi Shi, Jiaxin Jia and Xinyuan Fan designed Smith, created the synthetic order examples and conducted the classroom study. The screenshots use demo data. The public evaluation summary omits individual session records.
- **Frontend** — [React](https://react.dev/), [Vite](https://vite.dev/), [CodeMirror](https://codemirror.net/) with [UIW React CodeMirror](https://github.com/uiwjs/react-codemirror), [Pyodide](https://pyodide.org/), [Lucide](https://lucide.dev/) icons, Inter and JetBrains Mono via [Fontsource](https://fontsource.org/).
- **Backend and tests** — [FastAPI](https://fastapi.tiangolo.com/), [Uvicorn](https://www.uvicorn.org/), [SQLite](https://sqlite.org/), [python-dotenv](https://github.com/theskumar/python-dotenv), the [Anthropic Python SDK](https://github.com/anthropics/anthropic-sdk-python) and [Playwright](https://playwright.dev/).
- **AI tools** — Anthropic Claude assisted with the initial web app and interface changes. OpenAI Codex assisted with implementation, debugging, testing, evaluation analysis and documentation. The app also supports optional Claude replies through Anthropic or AWS Bedrock.
- **Evaluation** — Jakob Nielsen’s [ten usability heuristics](https://www.nngroup.com/articles/ten-usability-heuristics/) and [severity scale](https://www.nngroup.com/articles/how-to-rate-the-severity-of-usability-problems/), John Brooke’s System Usability Scale (SUS) and the Single Ease Question (SEQ).
