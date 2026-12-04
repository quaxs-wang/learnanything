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
  - Listening, Writing, Speaking: 0 records yet (Writing vocab briefly viewed).
  - *Note*: Kaola VIP expires `2026-12-06`.

## Daily Training Log & High-Frequency Error Patterns
- **2026-12-04 (Day 2)**:
  - Morning/Afternoon (`learning-records/0001-day2-kaola-reading.md`): Audited all 40 Task 1 blanks (**10/13 misses were unfilled blanks**; actual attempted accuracy **27/30 = 90%**; 3 POS/length errors: `appropriate`→`approaching`, `modern`→`models`, `evenly`→`events`), then *Price Elasticity of Demand* hit **9/10 (5.4 band, 2m 33s)** with 0 blanks left (only miss `reflection`→`reflecting`).
  - Evening (`learning-records/0002-day2-kaola-academic-reading.md`): Completed Reading Task 3 baseline (**10/10** on *Health Informatics* + *Parallel Computing Tradeoffs* in ~4 min). Reading baseline complete across all 3 task types; shift focus immediately to Writing and Speaking baselines.

## Kaola DOM / CDP Notes
- `app.koalakoala.xyz` is a Flutter Web canvas app; call `document.querySelector('flt-semantics-placeholder')?.click()` to populate `<flt-semantics>` nodes for screenshot-free DOM reading.
- When clicking by text, use `findLast` (exact trimmed match first, then substring) instead of `find`, because the outermost root `<flt-semantics>` node's `textContent` contains the entire page.
- Keep one persistent Node CDP daemon connected via `%LOCALAPPDATA%\Google\Chrome\User Data\DevToolsActivePort` so Chrome only prompts "Allow remote debugging" once.
