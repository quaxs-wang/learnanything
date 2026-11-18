# Notes

- Shared teaching rules (bilingual, try-first, LaTeX, quizzes, commit and push) are in `../AGENTS.md`.
- Session length: about 30 minutes per lesson, matching the user's workspace norm across AP topics.
- Visual requirement (user, 2026-11-17): draw diagrams in inline SVG inside the HTML lessons and render/inspect them visually to verify there are no layout, text overlap, or math rendering defects.
- Explanation layout (user, 2026-11-18): when a paragraph needs a picture, the picture must stay on screen while the reader is on that paragraph and change at the next paragraph. Use the reusable `scrolly` component (`assets/scrolly.css`, `assets/scrolly.js`): one sticky SVG per step, swapped as the reader scrolls. Lesson 0002 section 2 is the first example. Use this format for new explanations that need a picture.
- AP scope note (2026-11-18): CED Topic 5.2 requires only the shifters of labor supply and the upward slope. Consumption-leisure indifference analysis and backward-bending labor supply did not appear in the Unit 5 text I checked, so lesson 0002 shows them as intuition only and labels the backward-bending case as extra.
- Currency safety with KaTeX: write dollar amounts inside math mode as `$\$20$` in HTML prose and tables so `$` delimiters never pair accidentally across two dollar figures; `<svg>` is ignored by `assets/math.js` so `$20` inside SVG `<text>` renders directly.

## Five-lesson plan for Unit 5: Factor Markets (CED Topics 5.1–5.4)

1. `lessons/0001-intro-to-factor-markets.html` — **Topic 5.1: Introduction to Factor Markets & Derived Demand**. Role reversal in the circular flow, the four factors and factor payments, derived demand, $MP$, $MRP = MR \times MP$, $VMP = P \times MP$, and why $MRP$ slopes downward.
2. `lessons/0002-factor-demand-and-supply-shifts.html` — **Topic 5.2: Changes in Factor Demand and Factor Supply**. Movement along vs. shift, shifters of $D_L$ and $S_L$, work-leisure substitution vs. income effects, market equilibrium, and binding minimum wage in a competitive labor market.
3. `lessons/0003-competitive-factor-markets.html` — **Topic 5.3 (Part 1): Hiring in Perfectly Competitive Factor Markets**. Characteristics of competitive factor markets, wage-taking firms ($S_L = MRC = W$), $MRP = MRC$ hiring rule on tables and side-by-side market/firm graphs, and how market shocks transmit to the firm.
4. `lessons/0004-combining-inputs-least-cost.html` — **Topic 5.3 (Part 2): Combining Multiple Inputs — Least-Cost & Profit-Maximizing Rules**. Choosing between labor ($L$) and capital ($K$), the least-cost rule ($MP_L/P_L = MP_K/P_K$), directional adjustment when ratios differ, and the profit-maximizing input rule ($MRP_L/P_L = MRP_K/P_K = 1$).
5. `lessons/0005-monopsony-markets.html` — **Topic 5.4: Monopsonistic Factor Markets**. Single buyer / wage maker, why $MRC > W$ above upward-sloping $S_L$, two-step monopsony graph ($MRP = MRC \to Q_m$, read $W_m$ down on $S_L$), comparison with competition ($Q_m < Q_c$, $W_m < W_c$, deadweight loss), monopoly vs. monopsony mirror structure, and minimum wage under monopsony.

## Canonical Chinese terms (use these exact terms in every lesson)

- 要素市场 factor market
- 产品市场 product market
- 生产要素 factors of production
- 劳动 labor ($L$) · 工资 wage ($W$)
- 资本 capital ($K$) · 租金率 rental rate ($R$) / 利息 interest
- 土地 land · 租金 rent
- 企业家才能 entrepreneurship · 利润 profit
- 循环流动模型 circular-flow model
- 派生需求 derived demand
- 总产量 total product ($TP$)
- 边际产量 marginal product ($MP$)
- 边际收益递减规律 law of diminishing marginal returns
- 边际收益 marginal revenue ($MR$)
- 边际收益产品 marginal revenue product ($MRP$)
- 边际产品价值 value of marginal product ($VMP$)
- 边际要素成本 marginal resource cost ($MRC$, also written $MFC$)
- 劳动需求 labor demand ($D_L$)
- 劳动供给 labor supply ($S_L$)
- 替代效应 substitution effect
- 收入效应 income effect
- 最低工资 minimum wage · 价格下限 price floor
- 劳动过剩（失业） labor surplus (unemployment)
- 完全竞争要素市场 perfectly competitive factor market
- 工资接受者 wage taker
- 工资制定者 wage maker
- 成本最小化法则 least-cost rule
- 利润最大化投入组合法则 profit-maximizing input combination rule
- 买方垄断 monopsony
- 无谓损失 deadweight loss ($DWL$)

Full reference sheet: `reference/unit-5-factor-markets.html`.
