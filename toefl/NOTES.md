# Notes

## Learner Profile & Schedule
- Background: International school student with daily English exposure (studying AP Calculus BC, AP Microeconomics, AP Statistics).
- Weekly budget: 1–2h/weekday + 6h/day on Saturday & Sunday (~19.5 hours/week).
- Readiness gate: 2 consecutive full-length mocks on Kaola with Overall >= 5.5, Speaking >= 5.0, Writing >= 5.0.

## Coaching Workflow (Updated 2026-12-04)
- **All practice runs on 考拉考拉**: Full-length mocks and targeted section/task drills are done exclusively on Kaola.
- **Tutor role**: Analyze submitted Kaola scores, screenshots, wrong answers, transcripts, and audio; give direct feedback in chat; assign exact daily Kaola modules/quantities; maintain lightweight logs here.
- **No extra deliverables**: Do NOT generate HTML practice pages or PDF study packs. Keep all feedback in chat and log daily activity + error patterns in `NOTES.md` and `learning-records/`.

## Consistent Terminology
- 新托福 New TOEFL (2026 redesigned TOEFL iBT, 1–6 scale)
- 补全单词 Complete the Words · 日常生活阅读 Read in Daily Life · 学术短文阅读 Read an Academic Passage
- 听后选答 Listen and Choose a Response · 对话理解 Conversation · 公告理解 Announcement · 学术讲座 Academic Talk
- 句子重组 Build a Sentence · 邮件写作 Write an Email · 学术讨论写作 Write for an Academic Discussion
- 听后复述 Listen and Repeat · 模拟面试 Take an Interview

## Baseline & Mock Score Log
- **2026-12-04 (Kaola Practice Records)**:
  - Reading Task 1 (`Complete the Words`): 27/40 (67.5%) across 4 sets — *Artistic Pigments* 8/10, *The Erie Canal* 6/10, *Cosmic Evolution* 8/10, *Barometric Weather Forecasting* 5/10; plus *Price Elasticity of Demand* **9/10 (5.4 band, 2m 33s)** — 0 blanks left, only miss `reflection` → `reflecting` (noun vs. `-ing` participle after comma + object).
  - Reading Task 2 (`Read in Daily Life`): 2/2 (100%) — *Mental Well-Being Workshops*.
  - Reading Task 3 (`Academic Passage`): **10/10 (100%)** across 2 sets (`2026-12-04`) — *Health Informatics* **5/5** (`19:55`), *Parallel Computing Tradeoffs* **5/5** (`19:59`).
  - Listening (`2026-12-04`): **11/16** across 4 tasks — Task 1 *Response Set 14* **8/8** (`20:45`), Task 2 *Learning to Knit* **0/2** (`20:47`), Task 3 *Library Room Booking* **1/2** (`20:48`), Task 4 *Queen of the Andes* **2/4** (`20:52`).
  - Writing (`2026-12-04`): Task 1 *Campus Sentence Practice* **7/10** (`20:14`, misses Q1/Q2/Q6); Task 2 *Community Center Feedback* **3.3/6** (7m 2s, 114w); Task 3 *International Organization Effectiveness* **4.1/6** (121w; Task Dev 4/5, Language Use 3/5).
  - Speaking (`2026-12-04`): Task 1 *Campus Career Fair* **3.5/6** (`20:37`, Q1–Q2 4/5, Q3–Q6 3/5, Q7 2/5); Task 2 *Local Weather Experiences* **2.0/6** (`20:43`, Q1 `1.2`, Q2 `3.0`, Q3 `1.8`, Q4 `2.4`).
  - *Note*: Kaola VIP expires `2026-12-06`.

## Daily Training Log & High-Frequency Error Patterns
- **2026-12-04 (Day 2)**:
  - Morning/Afternoon (`learning-records/0001-day2-kaola-reading.md`): Audited all 40 Task 1 blanks (**10/13 misses were unfilled blanks**; actual attempted accuracy **27/30 = 90%**; 3 POS/length errors: `appropriate`→`approaching`, `modern`→`models`, `evenly`→`events`), then *Price Elasticity of Demand* hit **9/10 (5.4 band, 2m 33s)** with 0 blanks left (only miss `reflection`→`reflecting`).
  - Evening (`learning-records/0002-day2-kaola-academic-reading.md`, `learning-records/0003-day2-kaola-full-baseline.md`): Completed full 4-section task baseline. Reading is strong (~5.0–5.5+ est.). Priority bottlenecks for weekend before Dec 6 VIP expiry: (1) **Speaking Interview (`2.0`)** under-development & missing prompt parts + **Listen & Repeat (`3.5`)** long-sentence memory drop; (2) **Writing Email (`3.3`)** prompt-bullet check + **Academic Discussion (`4.1`)** 45s grammar/typo sweep (`it/they`, `bacterias`, `can+Ving`, typos); (3) **Listening (`11/16`)** opening-thesis retention for Main Purpose/Topic Q1 and avoiding "or -> causal" conflation.

## Kaola DOM / CDP Notes
- `app.koalakoala.xyz` is a Flutter Web canvas app; call `document.querySelector('flt-semantics-placeholder')?.click()` to populate `<flt-semantics>` nodes for screenshot-free DOM reading.
- When clicking by text, use `findLast` (exact trimmed match first, then substring) instead of `find`, because the outermost root `<flt-semantics>` node's `textContent` contains the entire page.
- Keep one persistent Node CDP daemon connected via `%LOCALAPPDATA%\Google\Chrome\User Data\DevToolsActivePort` so Chrome only prompts "Allow remote debugging" once.
