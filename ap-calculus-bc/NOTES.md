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

## Teaching method (distilled from lessons 0002 to 0010, 2026-12-02)

Use this order for each new topic. It reflects what the user said worked and what did not.

1. Bridge: name the earlier unit or lesson that the new idea builds on, in one sentence. Example: Euler's method builds on the Unit 4 tangent line and lesson 0009.
2. Review: a short "Try first" on the old skill. Show the answer after the user commits.
3. Show the limit: a "Try first" where the old method cannot finish the job. The new method answers that gap. Never present the new method first.
4. Teach the new method in small steps. One new idea per step. Give a full standard worked solution, line by line, with each arithmetic step written out.
5. Practice before each answer. Hide answers in details.
6. Quiz with immediate feedback. Keep options the same length and rotate the correct answer.
7. End with the primary source, a link to the reference sheet, and the reminder to ask questions in chat.

Pacing: 30 to 45 minutes is fine. If a step needs more time for understanding, take it. Keep each step to one small piece of new information, with no conceptual leaps.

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
- Topic 7.4 (Reasoning Using Slope Fields): skipped at the user's request on 2026-12-02. The user studied it alone and feels comfortable. Do not teach it unless the user asks.
- Lesson 0010 (topic 7.5, Approximating Solutions Using Euler's Method, BC only): written 2026-12-02. Terms added: 欧拉方法 Euler's method, 步长 step size, 线性近似 linear approximation.
- Reference sheet added: `reference/euler-method.html`.
- Lesson 0011 (topic 7.6, Finding General Solutions Using Separation of Variables): written 2026-12-06, completed 2026-12-07. Covers identifying separable equations, checking equilibrium solutions $g(y)=0$ before dividing, separating/integrating/solving (including $e^{C_1}$ absorption, $\arctan$, implicit vs explicit form, and equilibrium solutions not covered by $C$). Terms added: 分离变量法 separation of variables, 可分离微分方程 separable differential equation, 隐式通解 implicit general solution, 显式通解 explicit general solution, 任意常数 arbitrary constant, 指数化 exponentiate.
- Reference sheet added: `reference/separation-of-variables.html` (updated 2026-12-07 to cover both Topics 7.6 and 7.7).
- Lesson 0012 (topic 7.7, Finding Particular Solutions Using Initial Conditions and Separation of Variables): written and redesigned 2026-12-07. Covers step-by-step derivations with zero skipped algebra, AP-BC-only $|y|=y$ justification (slope-field equilibrium barrier + continuity/IVT), finding $C$ (early substitution vs. general solution and equilibrium shortcut), choosing the correct sign branch ($\pm$), domain restrictions (largest open interval containing $x_0$, FUN-7.E.3), integral-defined particular solutions $y(x) = y_0 + \int_a^x f(t)\,dt$ (FUN-7.E.2), 6 static SVG diagrams, and categorized hyperlinked knowledge-point indexing (`reference/knowledge-point-index.html`). Terms added: 定义域限制 domain restriction, 最大开区间 largest open interval, 分支 branch, 微积分基本定理 Fundamental Theorem of Calculus, 积分定义函数 integral-defined function, 连续性 continuity, 介值定理 Intermediate Value Theorem, 竖直切线 vertical tangent, 累积函数 accumulation function, 开区间 open interval.
- Lesson 0013 (topic 7.8, Exponential Models with Differential Equations): written and redesigned 2026-12-07 to match Lesson 0012's clarity standard. Includes `<nav class="lesson-nav">`, zero-skip `<div class="step-box">` derivations (with continuity/IVT sign justification and 3-part verification), 4 static SVGs (`#fig-unknown-k-family`, `#fig-doubling-halving`, `#fig-newton-cooling-warming`, `#fig-motion-drag`), categorized KP index (`#kp-index`), and expanded motion with linear drag ($v(t)$, displacement $s(t) - s(0) = \int_0^t v(\tau)\,d\tau$, and position $s(t)$ per FUN-7.F, FUN-7.G). Terms added: 指数增长 exponential growth, 指数衰减 exponential decay, 倍增时间 doubling time, 半衰期 half-life, 牛顿冷却定律 Newton's Law of Cooling, 环境温度 surrounding temperature, 极限温度 limiting temperature, 直线运动 motion along a line, 阻力 drag, 速度 velocity, 位置 position (for $s(t)$), 位移 displacement (for $s(t) - s(0) = \int_0^t v(\tau)\,d\tau$).
- Reference sheet added: `reference/exponential-models.html` (updated 2026-12-07 with `#kp-ref-core`, `#kp-ref-two-points`, `#kp-ref-half-life`, `#kp-ref-cooling`, `#kp-ref-motion`, `#kp-ref-traps` anchors and full drag motion position vs. displacement coverage).
- Lesson 0014 (topic 7.9, Logistic Models with Differential Equations, BC only): written and redesigned 2026-12-07, then condensed to a crisp ~30-minute Exam Core version on 2026-12-07 at the user's request. Finishes Unit 7. Covers the three equivalent forms ($kP(K-P)$, $rP(1-P/K)$, $rP - kP^2$) and Skill 3.F contextual meaning; reading equilibrium lines ($P = 0, K$), monotonicity, and $\lim_{t\to\infty} P(t) = K$ without solving per FUN-7.H.1-3; fastest growth at $P = K/2$, chain-rule $P''$ concavity, and the $P(0) \ge K/2$ trap per FUN-7.H.4; 4 static SVGs (`#fig-exp-vs-logistic`, `#fig-logistic-slope-field`, `#fig-rate-parabola`, `#fig-logistic-concavity-regimes`), and `#kp-index`. Terms added: 逻辑斯蒂模型 logistic model, 逻辑斯蒂微分方程 logistic differential equation, 环境承载力 carrying capacity, 联合正比 jointly proportional, S 形曲线 S-shaped curve, 拐点 inflection point, 凹向上 concave up, 凹向下 concave down, 稳定平衡解 stable equilibrium, 不稳定平衡解 unstable equilibrium, 二阶导数 second derivative, 抛物线 parabola.
- Reference sheet added: `reference/logistic-models.html` (updated 2026-12-07 with `#kp-ref-forms`, `#kp-ref-behavior`, `#kp-ref-concavity`, `#kp-ref-traps` anchors).
- `reference/knowledge-point-index.html` updated 2026-12-07 to cover Units 1–7 through Topics 7.6–7.9, cross-link Lessons 0013 and 0014 across Categories A–D, and deep-link `#step*` and `#kp-ref-*` anchors in Category E.
- Interactive Game added (2026-12-08): `games/half-full-ponds/` (*Half-Full Ponds* / 《半池丰收》), a desktop bilingual (`zh-CN`/`en`) Game-Anything management simulation built from Mr. Bean's Logistic Growth lesson (`https://youtu.be/DaBVapQZ948`) and Topic 7.9 (Lesson 0014). Players read carrying capacity $K$ across all three logistic equation forms, harvest ponds above $K/2$ to keep them near peak growth ($P = K/2$), stock small ponds safely, and rescue overcrowded basins ($P > K$). Includes deterministic rules, headless RL environment (`logistic-yield-control`), and full Game-Anything verification.
- Lesson 0015 (topic 8.4, area between curves as functions of $x$): written 2026-12-11. The user pasted the Unit 8 outline and asked for 8.4. This is outside the five-session plan, so the plan order is unchanged. Topics 8.5 and 8.6 are not started. Terms added: 两曲线之间的面积 area between curves, 上方曲线 upper curve, 下方曲线 lower curve, 交点 intersection point, 竖直条 vertical strip, 高度 height, 宽度 width.
- Reference sheet added: `reference/area-between-curves.html`.
- Lesson 0016 (topic 8.9, disc method, x- and y-axis): written 2026-12-21. The user asked for disc and washer. Topics 8.5 to 8.8 were not started. Topics 8.10 (disc, other axes) and 8.12 (washer, other axes) are not started. Terms added: 圆盘法 disc method, 垫圈法 washer method, 旋转体 solid of revolution, 圆盘 disc (slice), 垫圈 washer (ring slice), 半径 radius, 外半径 outer radius, 内半径 inner radius.
- Lesson 0017 (topic 8.11, washer method, x- and y-axis): written 2026-12-21. Terms added: 空心 hole (cavity), 外侧曲线 outer curve, 内侧曲线 inner curve.
- Reference sheet added: `reference/disc-and-washer.html`.
- Lesson 0018 (topics 9.1 and 9.2, parametric slope and second derivative): written 2026-12-28 at the user's request (image of Unit 9 outline). Old-method-first: eliminating the parameter works for $x=2t,\ y=t^2-1$ but stalls on $x=t+\sin t$; then $\dfrac{dy}{dx}=\dfrac{dy/dt}{dx/dt}$. Covers horizontal/vertical tangents, tangent lines, the second-derivative rule and the $\dfrac{y''(t)}{x''(t)}$ trap, and concavity. Terms added: 参数 parameter, 参数方程 parametric equations, 消去参数 eliminate the parameter.
- Lesson 0019 (topics 9.3 and 9.4, parametric arc length and vector-valued functions): written 2026-12-28. Bridges from endpoint distance to accumulating tiny distances $ds$, gives $L=\int_a^b\sqrt{x'(t)^2+y'(t)^2}\,dt$ and the "traced once" condition; then $\vec r(t)=\langle x(t),y(t)\rangle$, $\vec v=\vec r'$, $\vec a=\vec r''$, speed $\|\vec v\|$, and $L=\int\|\vec v\|\,dt$. Includes the cycloid $x=t-\sin t,\ y=1-\cos t$ with $L=8$ and the circle example $\vec r=\langle\sin2t,\cos2t\rangle$. Terms added: 弧长 arc length, 摆线 cycloid, 向量 vector, 向量值函数 vector-valued function, 分量 component, 位置向量 position vector, 加速度 acceleration, 速率 speed.
- Reference sheet added: `reference/parametric-and-vectors.html` (covers Topics 9.1–9.4, checked results, traps).
- Unit 9 sources added to `RESOURCES.md`: OpenStax Vol 3 §1.1 (definitions); Paul's notes on parametric tangents (primary for 0018), parametric arc length (primary for 9.3), vector functions, calculus with vector functions, and velocity/acceleration.
- Publishing preference (user, 2026-12-28): every lesson or reference change must be synced to GitHub Pages. Pushes to `main` auto-deploy through `.github/workflows/deploy.yml`. After pushing, verify `gh run list --limit 1` shows `success`. The portal test `tests/content-indexer.test.ts` hard-codes AP Calculus lesson numbers and reference-sheet count, so update it when adding content (it blocked the 0018/0019 deploy until updated). Live site: https://quaxs-wang.github.io/learnanything/.
- Next in Unit 9: Topics 9.5 (integrating vector-valued functions) and 9.6 (planar motion), only if the user asks. Unit 8 Topics 8.13 and 8.10/8.12 remain untaught; the 9.3 lesson did not use 8.13's function arc length formula because it was not needed.
