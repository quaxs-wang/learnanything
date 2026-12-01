# Notes

- Sessions are 30-45 minutes. Keep each lesson short enough to finish in one sitting.
- Start each lesson with a "try first" prompt. Reveal the answer only after the user commits to one.
- Quizzes should give immediate feedback.
- Class starts the day after the first session, so lessons should match what the class covers.
- Source for the study plan: `course-outline.md` (BC course outline, Units 1 to 10. Units 9 and 10 and some Unit 6 and 8 topics are BC-only).
- Language: bilingual. Each English block is followed by its Chinese translation (class="zh"). The user is a Chinese speaker. Keep math notation the same in both languages.
- Chinese terms must stay consistent: 假分式 improper fraction, 真分式 proper fraction, 次数 degree, 商 quotient, 余数 remainder, 原函数 antiderivative, 幂次法则 power rule, 自然对数 natural log, 反正切 arctan, 验算 check.
- Terms added for integration by parts: 分部积分 integration by parts, 乘积法则 product rule, 被积函数 integrand, 对数函数 logarithmic function, 反三角函数 inverse trig function, 代数函数 algebraic function, 三角函数 trig function, 指数函数 exponential function, 循环积分 cyclic integral (Part 2).
- Terms for the upcoming units: 部分分式 partial fractions, 广义积分 improper integral, 无穷限 infinite limit, 无界函数 unbounded integrand, 收敛 converges, 发散 diverges.
- Terms added for lesson 0004: 切线 tangent line, 斜率 slope, 平均值 average value, 正切 tangent function (tan x), 余弦 cosine, 换元 substitution (change of variable), 渐近线 asymptote.

## Study plan: BC integration techniques (user's plan, set 2026-11-13)

The user chose five sessions. Session length is about 30 minutes (see the session length note below). Order and content:

1. Integration by parts, Part 1: formula, choosing u and dv (LIATE), basic types. Lesson 0002.
2. Integration by parts, Part 2: repeated parts, cyclic integrals, definite integrals, mixed problems.
3. Partial fractions: decomposition idea, distinct linear factors, repeated linear factors (see the course-scope note below), then integrating each piece.
4. Improper integrals, Part 1: infinite limits, limits, convergence and divergence.
5. Improper integrals, Part 2: unbounded integrands, judging convergence, BC-style problems.

Optional synthesis review after session 5. Treat the user's plan as the order unless the user changes it.

Course-scope decision (user, 2026-11-14): teach only what the course outline requires. CED Topic 6.12 (course outline, p. 124) lists "linear, nonrepeating factors" only, so repeated linear factors are NOT taught. Do not add them.

Session length (user, 2026-11-14): each session is about 30 minutes, matching MISSION.md. The user first asked for 60 minutes, then reverted to 30 the same day. Keep lessons at about 30 minutes.

Teaching preference (user, 2026-11-14): when a new method is introduced, first show an example where the previous method fails, then teach the new method. Do not present the new method first. Let the learner try the old method and see it fail (use a "Try first" prompt).

Progress:
- Lesson 0002 (integration by parts, Part 1): completed, user confirmed 2026-11-14. Quiz scores not reported.
- Lesson 0003 (integration by parts, Part 2): written 2026-11-14. Rewritten the same day to 30 minutes. User said "good, next" on 2026-11-17.
- Lesson 0005 (partial fractions, distinct linear factors): written 2026-11-17. It is numbered 0005 because lesson 0004 is the extra tan x textbook problem (see above). Next: improper integrals, Part 1, as lesson 0006.
- Terms added for lesson 0005: 待定常数 unknown (undetermined) constant, 一次因式 linear factor, 代入法 plug-in method (choose x to zero out a factor), 真分式 proper fraction (existing term).
- Lesson 0006 (improper integrals, Part 1: infinite limits): written 2026-11-22. Terms added: p 检验 p-test, 无穷大 infinity (a process, not a number), 极限 limit, 有限 finite.
- Lesson 0007 (improper integrals, Part 2: unbounded integrands): written 2026-11-22. Terms added: 瑕点 singular point (where the integrand is unbounded), 无界 unbounded.
- Lesson 0007 was condensed on 2026-11-23 at the user's request. The user read the first half the night before and did not do the practice. The condensed version has practice before each answer and covers only the power pattern near zero and the ln x integral with a limit. The full version is in commit 1c36fa8. Practice-first is the user's preferred format for skill sections.
- The five-session plan is complete after lesson 0007. The optional next step is a synthesis review across all five topics, timed like the exam. Ask the user before starting it.
- Lesson 0004 (tangent line, area, and average value with tan x): written 2026-11-15. This was an extra problem from the user's own textbook (problem 106), not part of the five-session plan. The plan order is unchanged, so partial fractions is still next.
- Lesson 0008 (differential equations, topics 7.1 modeling and 7.2 verifying, one page): written 2026-11-30, then rewritten the same day after user feedback. The first draft jumped straight into a tank problem without explaining what a differential equation is or bridging from Unit 6. The rewritten lesson starts from Unit 6 antiderivatives, explains differential equations gently, keeps per-section chunk size small, and uses full line-by-line standard worked solutions (flexible ~45 min pace). Source: OpenStax Vol 2 section 4.1.
- Pacing & scaffolding preference (user, 2026-11-30): time is flexible if needed for understanding; text can be slightly longer as long as each step carries a small amount of new information, with a smooth bridge from prior units, zero conceptual leaps, and full step-by-step standard solutions.
- Terms added for lesson 0008: 微分方程 differential equation, 解 solution, 通解 general solution, 特解 particular solution, 初始条件 initial condition, 初值问题 initial-value problem, 比例常数 proportionality constant, 成正比 proportional to, 变化率 rate of change, 流入 inflow, 流出 outflow, 代入 substitute (plug in), 导数 derivative, 链式法则 chain rule.
- Lesson 0009 (topic 7.3, slope fields, part 1): written 2026-12-01. Covers drawing and reading slope fields. Euler's method is deferred to the next lesson. Terms added: 斜率场 slope field, 平衡解 equilibrium solution, 方向场 direction field.
