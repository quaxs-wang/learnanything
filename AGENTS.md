# 学习工作区说明 / Learning workspace instructions

These instructions apply to any agent working in this repository, whatever tool it runs in.

This repository holds several learning topics. Each topic has its own folder:

- `ap-calculus-bc/`: AP Calculus BC
- `ap-microeconomics/`: AP Microeconomics
- `ap-statistics/`: AP Statistics
- `assets/`: shared stylesheet, quiz and math scripts, and KaTeX. Every topic uses these.

Work inside the topic folder the user names. At the start of a session, read this file, then that topic's `MISSION.md` (the goal), `NOTES.md` (working notes), and `RESOURCES.md` (sources). Do not mix topics. A topic with no mission yet (`ap-statistics/` for now) needs the user's goal before lessons start.

## 教学偏好 Teaching preferences

- Bilingual: each English block is followed by a Chinese block (`<p class="zh">`). Keep math notation the same in both.
- Keep each lesson short enough to finish in one sitting. Check the topic's `NOTES.md` for how much time the user has.
- Put "Try first · 先自己想" before any answer. Hide answers in `<details>`.
- Write formulas in LaTeX (`$...$`, `$$...$$`). KaTeX renders them locally from `assets/katex/`.
- Quizzes: keep option lengths similar, rotate the correct answer, and give feedback right away.
- Use the Chinese terms in the topic's `NOTES.md` every time. Do not invent new ones.
- End each lesson with a reminder that the user can ask questions in the chat.
- Name one primary source per lesson and link it. Add new sources to the topic's `RESOURCES.md`.

## 文件结构 Layout

Inside each topic folder:

- `lessons/NNNN-name.html`: lessons, numbered in order within that topic.
- `reference/*.html`: one-page reference sheets.
- `MISSION.md`, `RESOURCES.md`, `NOTES.md`: course state for that topic.
- `learning-records/`: what the user has learned, in numbered files. Create it when the first record is written.
- Source files, such as `course-outline.md`, if the user provides them.

Shared, at the repository root:

- `assets/style.css`, `assets/quiz.js`, `assets/math.js`, `assets/katex/`. Reuse them. Do not copy their code into a lesson.
- Lessons link to them with a relative path from the lesson, for example `../../assets/style.css`.

## 每次修改后提交到 GitHub / Commit and push after changes

After you create or change a lesson, reference sheet, mission, or shared asset:

1. Run `git status` and check that only the intended files changed.
2. Stage those files with `git add <path>`. Do not use `git add -A` if something unrelated is in the folder.
3. Commit with a short English message that names the topic, for example `Add lesson 0002: partial fractions` or `Add AP Statistics course outline`.
4. Push to `origin` on the current branch.
5. Confirm the GitHub Pages deployment finished successfully (`gh run list --limit 1`). The `Deploy Learning Portal to GitHub Pages` workflow runs on every push to `main`. If the test step fails after adding lessons or reference sheets, update the expected lesson numbers and reference count in `tests/content-indexer.test.ts`, then push again. Live site: https://quaxs-wang.github.io/learnanything/.

Do this once at the end of a turn that changed files. Do not commit after every single edit.

If `origin` is not set, stop and tell the user. Do not create a remote repository on your own.

## 不要做 Do not

- Change the git user name or email. Use the identity already configured.
- Commit secrets, `.env` files, or screenshots. Save screenshots to `%TEMP%`, not to the workspace.
- Change a topic's `MISSION.md` without asking the user first.
- Use `git push --force` or rewrite published history.

## Agent skills

### Issue tracker

Issues and specs for this repo are tracked in GitHub Issues (`quaxs-wang/learnanything`). See `docs/agents/issue-tracker.md`.

### Triage labels

Uses the five default canonical triage labels (`needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`). See `docs/agents/triage-labels.md`.

### Domain docs

Uses single-context domain docs layout (`GLOSSARY.md` and `docs/adr/` at the repo root). See `docs/agents/domain.md`.
