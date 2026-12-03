# Notes

## Learner Profile & Schedule
- Background: International school student (daily English exposure; studying AP Calculus BC, AP Microeconomics, AP Statistics).
- Baseline: Self-rated ~3.0–3.5 (Reading/Listening stronger, Speaking/Writing weaker). Official-style baseline mock scheduled for first weekend (2026-12-05).
- Weekly budget: ~19.5 hours/week (1–2h/weekday + 6h/day on Saturday & Sunday).
- Readiness gate: 2 consecutive full-length mocks with Overall >= 5.5, Speaking >= 5.0, Writing >= 5.0.
- External materials: User will obtain/use 2026 New TOEFL mock software/question banks (with real audio) and submit wrong answers, timed essays, and speaking audio files (mp3/m4a/wav) here for coaching.

## Teaching Preferences & Daily Workflow (Updated 2026-12-03)
- **Division of labor with mock software**: External mock software handles full-length mocks, listening sets, and mechanical fill-in-the-blank items (e.g. Complete the Words). Tutor handles targeted vertical drills, deep error analysis, and daily study materials.
- **Two deliverables per day**:
  1. **Printable Study Pack (PDF + Online Reference)** (`toefl/pdf/day-NN-study-pack.pdf` + `toefl/reference/day-NN-study-pack.html`): Intensive 4–5 A4 pages (~45 words including listening high-freq vocab, each with **General American IPA**, **one English definition for the primary TOEFL part of speech**, Chinese meaning, and collocations; plus 2–3 grammar rules, listening & writing tactics, and full example sentence bank). Pure study/memorization material, no submitted homework. Render PDF via `kimi-pdf` (Paged.js + system Chrome fallback if Playwright Chromium download fails).
  2. **Interactive Practice Page** (`lessons/NNNN-day-NN-intensive.html`):
     - **Reading + Grammar Quiz** (`assets/drill-quiz.js`): 8–10 MCQs aligned with that day's grammar & reading. User clicks Check to see score + side-by-side Your Answer vs. Correct Answer comparison, then uses One-Click Copy to send the report to chat for deep error analysis. No `<details>` self-checking!
     - **Timed Locked Writing** (`assets/timed-writing.js`): Realistic TOEFL Email or Academic Discussion prompt. Editor starts locked; unlocks on Start; auto-locks on timeout (or early submit) so user cannot edit and can only Copy Essay to chat for line-by-line annotation.
- **Speaking**: Give prompt directly (chat / end of practice page). User records on phone with auto-transcription and sends both transcript + audio file (`mp3`/`m4a`/`wav`) to chat for grammar/content + `media-analysis` pause/fluency analysis.
- **Consistent bilingual terminology**: Keep English terms and exam prompts authentic; follow English explanations with `<p class="zh">` or `<span class="zh">`.
- **Cumulative loop**: Every graded Quiz report, Writing essay, Speaking audio, and external mock score updates the High-Frequency Error Log and Reusable Corpus below.

## Consistent Terminology (Do Not Invent New Terms)
- 新托福 New TOEFL (2026 redesigned TOEFL iBT)
- 1–6 分制 1–6 score scale (0.5-band increments)
- 自适应测试 multistage adaptive testing
- 补全单词 Complete the Words
- 日常生活阅读 Read in Daily Life
- 学术短文阅读 Read an Academic Passage
- 听后选答 Listen and Choose a Response
- 对话理解 Listen to a Conversation
- 公告理解 Listen to an Announcement
- 学术讲座 Listen to an Academic Talk
- 句子重组 / 文法句子构建 Build a Sentence (Sentence Rebuild)
- 邮件写作 Write an Email
- 学术讨论写作 Write for an Academic Discussion
- 听后复述 Listen and Repeat
- 模拟面试 Take an Interview
- 高频错误清单 High-Frequency Error Log
- 话题→例子速查表 Topic-to-Example Quick Table
- 万能收尾句 Universal Closing Sentences
- 考场执行清单 Test-Day Execution Checklist

## High-Frequency Error Log (Cumulative)
*(To be updated after each Speaking audio & Writing grading session)*
- Baseline watch-list (common targets):
  1. Subject-verb agreement under time pressure
  2. Tense consistency within a paragraph / past-tense slip in Speaking
  3. Self-correction in Speaking (hurt fluency score — keep moving forward!)
  4. Opening-closing repetition in Speaking Interview
  5. High-frequency spelling typos (e.g., `appreciate`, `therefore`, `activities`)

## Reusable Expression & Grammar Bank
*(To be populated during grading)*
- Email transition for suggestions: `That said, ...` / `Given this, ...`
- Speaking time-filler (instead of silence): `Well...` / `I mean...` / `You know...`

## Starter Topic-to-Example Table (Tailored for International School Student)
| Topic Keywords | Recommended Personal / General Example | Core Argument |
|---|---|---|
| Education, learning methods, study habits | AP Calculus / Microeconomics self-study & concept modeling | Active problem-solving beats passive memorization |
| Technology, AI tools, future skills | Using AI as a tutor for instant feedback vs. doing the thinking yourself | AI accelerates iteration, but human judgment & critical thinking remain irreplaceable |
| Teamwork, leadership, communication | International school group project / club event coordination | Clear division of labor and empathy solve conflicts faster than individual talent |
| Consumer behavior, brands, marketing | Student choices on tech gear / everyday campus purchases | Word-of-mouth and product reliability outperform aggressive ads |
| Environment, sustainability, campus policy | School recycling / paperless digital assignments | Small institutional defaults reshape daily habits effectively |
| Government / policy / incentives | Economics class case: subsidies vs. taxes on green energy | Well-designed incentives align individual choices with long-term social benefit |
| Time management, stress, work-life balance | Balancing AP coursework, test prep, and extracurriculars | Strict time-boxing and prioritization increase output without burnout |

## Progress Log
- 2026-12-03: Topic initialized (`MISSION.md`, `NOTES.md`, `RESOURCES.md`), `reference/new-toefl-playbook.html` created. Built Day 1 intensive architecture: `pdf/day-01-study-pack.pdf` (5-page A4 PDF with General American IPA + English/Chinese definitions for all 45 words, 3 grammar rules, listening/writing tactics, 12 example sentences), `reference/day-01-study-pack.html` (synced online version), and `lessons/0001-day-01-intensive.html` (batch Check/Copy Reading+Grammar Quiz + Timed Locked 7-min Email + Speaking prompt). Added reusable `assets/drill-quiz.js` and `assets/timed-writing.js`.
