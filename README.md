# Smith — AI-assisted coding interview practice

**CS5340 Human-Computer Interaction, FALL26_9**

Kunyi Shi, Jiaxin Jia and Xinyuan Fan

[GitHub repository](https://github.com/DoubleSky123/Smith_Coding-Interview-Assistant)

Smith lets students practice a Python interview where AI assistance is allowed. The exercise asks you to total completed orders by customer. Ask the interviewer about requirements, get a hint from the coding assistant, run real Python tests, then explain your decisions and choose a practice goal.

The working app is in `frontend/` and `backend/`. The older [Phase 3 HTML prototype](smith-prototype.html) uses simulated results. Use the app below for evaluation.

## Run the app from a clean checkout

Use Python **3.11+** and Node **20.19+ on the 20.x line, or 22.12+** with npm. The tested Windows environment used Python 3.13.7, Node 22.18.0, npm 10.9.3 and Chrome. Use a recent browser with WebAssembly, Web Workers and JavaScript enabled.

Installations need access to PyPI and npm. After installation, the scripted demo runs locally with **no login, API key, database installation or external CDN**. The commands force scripted mode even on machines with AI credentials.

```sh
git clone https://github.com/DoubleSky123/Smith_Coding-Interview-Assistant.git
cd Smith_Coding-Interview-Assistant
```

If you already have a checkout, start at its root. Build the frontend **before** starting FastAPI so it can find `frontend/dist/`. Run one of the following blocks.

### Windows PowerShell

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

### macOS or Linux

```sh
cd frontend
npm ci
npm run build
cd ../backend
python3 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
SMITH_AI_MODE=scripted .venv/bin/python -m uvicorn main:app --host 127.0.0.1 --port 8000
```

Open [Smith on localhost](http://127.0.0.1:8000). [Health](http://127.0.0.1:8000/api/health) should return `{"ok":true,"ai_mode":"scripted","model":null}`. Stop the server with Ctrl+C.

### Development with hot reload

After installing the dependencies above, run these commands in two terminals, each starting at the project root.

| Terminal | PowerShell | macOS / Linux |
| --- | --- | --- |
| API | `cd backend` then `.\.venv\Scripts\python.exe -m uvicorn main:app --reload --port 8000` | `cd backend` then `.venv/bin/python -m uvicorn main:app --reload --port 8000` |
| UI | `cd frontend` then `npm.cmd run dev` | `cd frontend` then `npm run dev` |

Open the address Vite prints, usually [localhost:5173](http://localhost:5173). Vite forwards `/api` to `127.0.0.1:8000`. The UI at port 8000 is the last production build. Rebuild after changing the frontend to update it.

## Five-minute walkthrough

1. **Start.** Check the AI mode and choose **Start interview**. The 20-minute coding timer is advisory. At zero you can keep working or move on.
2. **Clarify.** In **Interviewer**, select the example question about cancelled orders, edit it if desired and send. In **Coding help**, ask about repeated customers. Enter sends and Shift+Enter inserts a line break. The scripted roles use keywords and cannot inspect your specific code.
3. **Verify.** Run the untouched starter. Expect 0/4. Replace it with the example below and select **Run tests** or press Ctrl+Enter / Cmd+Enter in the editor. Expect 3/4. Look for the printed output and compare Alice’s expected 500 with the returned 200.
4. **Correct.** Replace the assignment with `totals[name] = totals.get(name, 0) + order["amount_cents"]`. The previous result becomes stale. Run again for 4/4. For a review showing a failing case, submit the 3/4 version instead.
5. **Explain.** Choose **Finish coding → Follow-up**, then **Start follow-up**. Smith locks and checks the code again. This automatic run is separate from manual test runs. Refer to the code, results or chat while answering three untimed questions. Back preserves answers.
6. **Review.** Select **Finish & review**. Check the save status, read **Practice next** and expand the test history. Feedback uses test outcomes and activity. It cannot judge the reasoning in a written answer. If a save fails, stay on the page and select **Retry save**.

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

Desktop users can switch between side-by-side and stacked views. On narrow screens, switch between **Task**, **Code** and **AI chat**. In the editor, Escape followed by Tab lets you leave the editor using the keyboard.

## Reproducibility check

On December 16, 2026, Fanchao Yu tested Smith and reported that the interview workflow ran smoothly. The test revealed no code issues, so no fixes were needed.

## Run the automated tests

Run from the checkout root after the clean setup. The API tests use a temporary SQLite database. Browser tests rebuild the UI, start a separate scripted API on port 8131 and use `backend/smith-e2e.db`. Leave that port free. Both suites avoid the study database.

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

## Architecture and data

| Component | Responsibility |
| --- | --- |
| React, Vite, CodeMirror | Four screens, independent chat drafts, Python editing and rule-based feedback in [feedback.js](frontend/src/lib/feedback.js) |
| Pyodide 0.29.5 | Runs Python in a browser worker. [prepare-python.js](frontend/prepare-python.js) copies the runtime from npm before dev/build. The worker restarts after a five-second execution timeout. |
| FastAPI, Uvicorn, SQLite | [API](backend/main.py), [task and per-case coaching](backend/tasks.py), [scripted replies](backend/scripted_ai.py), [optional live AI](backend/ai.py) |
| Dependency manifests | [Python pins](backend/requirements.txt), [frontend packages](frontend/package.json), [npm lockfile](frontend/package-lock.json) |

Code runs in the browser. Chat requests send code, time remaining, test context and role history to FastAPI. The completed session includes code snapshots, printed output, test results, timestamps, both conversations and answers. The app keeps unsaved work in memory. Refreshing can discard it. The local theme preference persists.

**For local use.** The session endpoints have no authentication. Keep the server on loopback, use synthetic examples, get consent for study logs and keep databases, raw study data and keys out of Git. Set `SMITH_DB` before launch to choose a separate SQLite file. The default is `backend/smith.db`.

### Optional live chat

Copy [backend/.env.example](backend/.env.example) to `backend/.env` if you need live chat. Set `ANTHROPIC_API_KEY` and a model your account can access via `SMITH_MODEL`. Remove any forced `SMITH_AI_MODE=scripted` setting from the shell and file, then restart FastAPI. Live chat sends conversation and coding context to Anthropic and can incur charges. Health reports configuration only. It does not test provider access. The default demo and automated tests use scripted replies.

### API reference

| Method | Path | Result |
| --- | --- | --- |
| GET | `/api/health` | Mode and configured model |
| GET | `/api/tasks`, `/api/tasks/{id}` | Task list and full specification |
| POST | `/api/chat` | A reply for the `interviewer` or `assistant` role |
| POST | `/api/sessions` | Stores a session. Retrying the same payload with the same optional UUIDv4 `session_id` returns the original ID. A different payload with that ID returns 409. |
| GET | `/api/sessions?limit=50`, `/api/sessions/{id}` | Session summaries (limit 1–200) and a single saved record |

### Troubleshooting

- **API works but the page returns 404.** Run `npm run build` in `frontend` and restart FastAPI from `backend`.
- **Python fails to load.** Run `npm ci` then `npm run build`. Check that `frontend/dist/pyodide/pyodide.asm.wasm` exists. Open the app through localhost.
- **Connection error.** Check the health link and port 8000. Restore the API before retrying a chat or save. Keep the current tab open.
- **Tests time out.** Check loop termination, then rerun. The next run starts a fresh worker.
- **Windows script policy blocks npm.** Use `npm.cmd` and the virtual environment’s Python executable as shown above. Activation is optional.

## Research and iteration

[Phase 1](Smith_Project_Phase_1_Report_5.docx) describes the problem, competitors and plan. [Phase 2](Smith_Project_Phase_2_User_Research.docx) covers six interviews on code comprehension, debugging, verifying AI suggestions and explaining solutions. Those interviews are separate from the three-person usability study.

In the usability study, one of three participants independently completed each of the opening and closing tasks. All three independently completed coding verification. The separate final report (`Smith_Final_Report.pdf`) maps F1–F5 to the implementation, examines all ten Nielsen heuristics and documents the remaining need for a human retest.
