# Brief: Half-Full Ponds (半池丰收)

## Original Request
> /game-anything /teach [File: pasted-text.txt] 把这节课的内容做成一个游戏，自己决定游戏场景

## Scope & Assumed Defaults (Provisional Unattended Build)
Because the owner delegated the game scene ("自己决定游戏场景") in an unattended run, the kickoff choices below are recorded as provisional defaults (`assumed: true` in `requirements.json`). Owner playtesting and acceptance remain pending until the owner plays the build.

- **Domain Boundary**: AP Calculus BC Topic 7.9 (Logistic Differential Equations, CED FUN-7.H.1–4 & Skill 3.F) as taught in Mr. Bean's lesson (`pasted-text.txt`, `https://youtu.be/DaBVapQZ948`) and `ap-calculus-bc/lessons/0014-logistic-models.html`. Includes: reading carrying capacity $K$ from all three equivalent forms ($\frac{dP}{dt}=kP(K-P)$, $rP(1-P/K)$, $rP-kP^2$ with $K=r/k$), direction and long-term behavior without solving ($\lim_{t\to\infty}P(t)=K$), fastest growth at the inflection point $P=K/2$, overcrowding shrinkage when $P>K$, and checking $P(0)$ vs. $K/2$. Excludes explicit partial-fraction integration of $P(t)$ (covered in Topic 7.7/6.12).
- **Players & Tone**: High school AP Calculus BC learner (Chinese/English bilingual), solo play, ~6 minutes per run.
- **Genre & Core Activity**: Turn-based fishery management simulation (*Half-Full Ponds* / 《半池丰收》). The player is Keeper Lin managing three terraced mountain spring ponds. Each pond grows daily under an exact logistic differential equation displayed on its sluice plaque. To meet the market harvest quota before season's end without crashing water clarity, the player harvests fish from ponds above $K/2$ to keep them near the inflection peak ($P=K/2$), stocks fry into small ponds ($P<K/2$) without exceeding carrying capacity $K$, and rescues overcrowded ponds ($P>K$).
- **Excluded Genres**: Quizzes, multiple-choice flashcards, and lecture popups inside the game.
- **Visual Style**: Project custom style (`design/art.md`, `design/palette.json`) — warm cut-paper & textured-wash mountain terrace diorama.
- **Languages & Devices**: Simplified Chinese (`zh-CN`, default) and English (`en`) with live `?lang=` and in-game switching; desktop browser (`1280×800`, `1920×1080`, landscape) per owner direction ("只需要做桌面端的").
- **RL Capability**: `logistic-yield-control` — read carrying capacity $K$ across equation forms and schedule scoops/stocking across three ponds to maximize sustainable growth at $P=K/2$ under limited daily chores.

## Acceptance Reference Comparison
- **Genre**: Management simulation (`ga-game-design/genres/management-sim.md`)
- **Teardown**: `ga-game-design/teardowns/management-sim.md`
- **Comparison Mechanism**: Tracing bottlenecked queues/capacities on a live floor and balancing short-term output against long-term system capacity (comparable to *Two Point Hospital* / *Planet Zoo* floor-level dispatch and carrying-capacity tradeoffs, adapted to three terraced fish ponds).
- **Comparison Segment**: Opening Beat 1 through Beat 2 where the player scoops an upper-half pond ($P > K/2$) to accelerate growth, avoids overstocking above $K$, and rescues an overcrowded pond ($P > K$).
