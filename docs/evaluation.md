# Smith usability study

[Back to the README](../README.md) · [Repeat the demo](../README.md#repeat-the-demo) · [Watch the presentation](https://drive.google.com/file/d/1rZ17ZfCwBVcuWcVdZwxxvxK8ud3tM8G1/view?usp=sharing)

**Research question** — Can students start an AI-assisted coding interview, check a solution with the assistant and reach the follow-up questions and feedback independently?

All three students verified a coding result on their own. Only one started and clarified the requirement independently, and only one completed the final task independently. We prioritized guidance at the beginning and end of the interview.

## Method

Three computer science students outside the project team took part in one in-person classroom round. Two were new to Smith and one had used it before. They were preparing for technical interviews. Each student tried all three tasks on an earlier build and thought aloud while working.

Moderators logged task outcomes, time, errors, help and ease ratings. Participants consented to logging. There were no session recordings. The six earlier research interviews and the separate reproducibility check are excluded from these results.

## Moderator guide

Give one scenario at a time. Ask the student to describe what they expect and what they notice. Record any prompts or detours. The scenarios below condense the original guide.

| Task | Prompt for the participant | What to observe |
| --- | --- | --- |
| T1 · Clarify the task | Start a practice interview in which AI is allowed. Ask the simulated interviewer whether cancelled orders belong in the result. | Can the student start the session, find the right role and explain which orders count? |
| T2 · Verify the code | Your solution may mishandle multiple orders from one customer. Seek coding advice, check your solution and explain one result. | Can the student use the assistant, run a test and interpret the result? Using the assistant is part of this task and counts as independent work. |
| T3 · Explain and plan | Finish coding, respond to the remaining interview questions and name one thing to practice before your next interview. | Does the student find the follow-up, answer the questions and identify an actionable practice goal? |

### Interview questions

These are the three questions posed by the [interview task](../backend/tasks.py). They are separate from the usability ratings.

1. Walk me through how your implementation handles the case where the same customer appears multiple times in the orders list.
2. Describe one edge case you considered. How did you verify your code handles it correctly?
3. Explain one AI suggestion you accepted, changed, or chose not to use — and why. If you didn't use the assistant at all, say so.

### Usability questions

**After each task** — The Single Ease Question (SEQ) asks how difficult or easy the task was, from 1 (very difficult) to 7 (very easy).

**After the session** — Participants rated the ten System Usability Scale (SUS) statements from 1 (strongly disagree) to 5 (strongly agree).

<details>
<summary>View the ten SUS items used in the study</summary>

1. I think that I would like to use this system frequently.
2. I found the system unnecessarily complex.
3. I thought the system was easy to use.
4. I think that I would need the support of a technical person to be able to use this system.
5. I found the various functions in this system were well integrated.
6. I thought there was too much inconsistency in this system.
7. I would imagine that most people would learn to use this system very quickly.
8. I found the system very cumbersome to use.
9. I felt very confident using the system.
10. I needed to learn a lot of things before I could get going with this system.

For odd-numbered items, subtract 1 from the response. For even-numbered items, subtract the response from 5. Sum the ten contributions and multiply by 2.5 for a score from 0 to 100.

</details>

## Results before the redesign

Each row summarizes three attempts. Independent completion counts only scores of 1. Weighted success averages the task scores, with 1 for independent completion, 0.5 for moderator help or a detour, and 0 for failure or abandonment.

| Task | Independent | Weighted | Median time | Mean errors | Mean ease (1–7) | Met all task targets |
| --- | ---: | ---: | ---: | ---: | ---: | --- |
| T1 · Clarify the task | 1/3 (33%) | 67% | 300 s | 1.0 | 4.3 | No |
| T2 · Verify the code | 3/3 (100%) | 100% | 120 s | 0.3 | 5.7 | Yes |
| T3 · Explain and plan | 1/3 (33%) | 67% | 80 s | 1.7 | 3.3 | No |

The team set targets of at least 80% independent completion, at most one mean error and mean ease of at least 5/7. Median time targets were 180 seconds for T1 and 300 seconds for T2 and T3. T3 was the quickest task, yet a student missed the follow-up questions entirely. Time alone would have hidden that problem.

The **mean SUS score was 91.7/100** across 30 responses, above the target of 68. The overall rating and the task observations answer different questions. The rating reflects the whole experience, while the tasks identify where students needed help.

## What changed

We used [Nielsen’s ten heuristics](https://www.nngroup.com/articles/ten-usability-heuristics/) to inspect the interview flow and a [0–4 severity scale](https://www.nngroup.com/articles/how-to-rate-the-severity-of-usability-problems/) to prioritize the study findings. Major issues (3) threatened completion. Minor issues (2) had a workable alternative.

| Finding | Severity | Observation | Implemented change |
| --- | --- | --- | --- |
| F1 · Starting the interview | 3 | Two students needed help or took a detour. | The [brief](../frontend/src/screens/Setup.jsx) previews all stages. An editable question helps students ask about cancellations. |
| F2 · Finding follow-up | 3 | One student missed the follow-up entirely. | The [finish button and confirmation](../frontend/src/screens/Workspace.jsx) name the next stage, explain the code lock and allow cancellation. |
| F3 · Choosing what to practice | 3 | Two students requested more feedback. | The [review](../frontend/src/screens/Review.jsx) leads with one exercise and explains which test or action prompted it. |
| F4 · Choosing an AI role | 2 | A student had difficulty telling the roles apart. | Each [chat role](../frontend/src/components/ChatPanel.jsx) has its own description, icon, starter question and saved draft. |
| F5 · Seeing printed values | 2 | A student relied on the assistant to understand output. | [Tests & output](../frontend/src/components/TestPanel.jsx) separates printed values from return values, lists failures first and marks outdated results. |

## Limits and next study

The team verified the revised flows through [automated checks](../README.md#automated-tests) and a scripted walkthrough. The classroom results describe the earlier build. We have not yet measured whether more students can complete T1 and T3 independently after the redesign. The study records do not establish which AI mode each person used.

A repeat study should use the same scenarios and thresholds, record help and detours again, and ask students to explain a returned value and a practice goal in their own words.

**Evidence and attribution** — The team’s classroom moderator guide and usability workbook supplied the task prompts, nine task attempts, SUS responses and five findings. The questionnaire follows John Brooke’s *SUS: A Quick and Dirty Usability Scale* (1996). Only aggregate results appear here.
