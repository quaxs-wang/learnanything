# 学习工作区说明 / Learning workspace instructions

These instructions apply to any agent working in this folder, whatever tool it runs in. At the start of each session, read this file, `MISSION.md` (the goal for this topic), and `NOTES.md` (the user's preferences and working notes).

This folder covers one topic. The goal, scope, and out-of-scope items for that topic are in `MISSION.md`. Do not add topic details here.

## 教学偏好 Teaching preferences

- Bilingual: each English block is followed by a Chinese block (`<p class="zh">`). Keep math notation the same in both.
- Keep each lesson short enough to finish in one sitting. Check `NOTES.md` for how much time the user has.
- Put "Try first · 先自己想" before any answer. Hide answers in `<details>`.
- Write formulas in LaTeX (`$...$`, `$$...$$`). KaTeX renders them locally from `assets/katex/`.
- Quizzes: keep option lengths similar, rotate the correct answer, and give feedback right away.
- Use the Chinese terms in `NOTES.md` every time. Do not invent new ones.
- End each lesson with a reminder that the user can ask questions in the chat.
- Name one primary source per lesson and link it. Add new sources to `RESOURCES.md`.

## 文件结构 Layout

- `lessons/NNNN-name.html`: lessons, numbered in order.
- `reference/*.html`: one-page reference sheets.
- `assets/`: shared files (`style.css`, `quiz.js`, `math.js`, `katex/`). Reuse them. Do not copy their code into a lesson.
- `MISSION.md`, `RESOURCES.md`, `NOTES.md`: course state for this topic.
- `learning-records/`: what the user has learned, in numbered files.

## 每次修改后提交到 GitHub / Commit and push after changes

After you create or change a lesson, reference sheet, or shared asset:

1. Run `git status` and check that only the intended files changed.
2. Stage those files with `git add <path>`. Do not use `git add -A` if something unrelated is in the folder.
3. Commit with a short English message that names the topic, for example `Add lesson 0002: partial fractions` or `Update reference: long division`.
4. Push to `origin` on the current branch.

Do this once at the end of a turn that changed files. Do not commit after every single edit.

If the folder is not a git repository, or `origin` is not set, stop and tell the user. Do not create a remote repository on your own.

## 不要做 Do not

- Change the git user name or email. Use the identity already configured.
- Commit secrets, `.env` files, or screenshots. Save screenshots to `%TEMP%`, not to the workspace.
- Change `MISSION.md` without asking the user first.
- Use `git push --force` or rewrite published history.
