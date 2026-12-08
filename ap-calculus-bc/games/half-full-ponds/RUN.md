# Half-Full Ponds (半池丰收)

Run `npx ga serve ap-calculus-bc/games/half-full-ponds` (or `node <ga-repo>/harness/cli/ga.mjs serve ap-calculus-bc/games/half-full-ponds`) from the repository root and open the printed URL, or serve `game/index.html` over any static HTTP server. Append `?lang=zh-CN` or `?lang=en` to choose the starting language, or click the language toggle in the bottom bar.

## Controls (English)
- Press **Start** (`Enter` or `Space`) on the ready screen.
- Click a pond's **Net Pier** (`Scoop +25`) to harvest fish into your Market Basket. Harvest above the gold $K/2$ notch to pull the pond toward peak logistic growth.
- Click a pond's **Fry Chute** (`Stock +25`) to boost a small pond toward $K/2$. Never push a pond past its vermilion $K$ brim, or overcrowding will drop water clarity!
- Click **Apprentice Mei** to ask for her live reading on current pond equations and inflection points.
- Click **End day** to let all open ponds evolve by one exact logistic day $\frac{dP}{dt} = rP(1 - P/K)$.
- Press `Esc` to pause or resume, `R` to restart.

## 操作说明（简体中文）
- 在准备界面点击 **开始**（或按 `Enter` / `空格`）。
- 点击池边**捞网木栈桥**（`捞鱼 +25`）收获鱼群。从金色 $K/2$ 拐点刻度上方下网，可把鱼群拉回增长最快的黄金区间。
- 点击池畔**放苗木槽**（`放苗 +25`）把小鱼池推向 $K/2$。切勿投苗超过朱红 $K$ 承载力上限，否则超载会消耗池水清澈度并导致鱼群回落！
- 点击石堰旁的**学徒阿梅**，请她读出各池当前的逻辑斯蒂方程与拐点位置。
- 点击右下角**结束一天**，让所有鱼池按真实逻辑斯蒂微分方程 $\frac{dP}{dt} = rP(1 - P/K)$ 演化一天。
- 按 `Esc` 暂停/继续，按 `R` 重开。
