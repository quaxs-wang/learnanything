# Half-Full Ponds — Environment Card

- **Capability (`logistic-yield-control`)**: Read each pond's carrying capacity $K$ from its displayed logistic differential equation ($kP(K-P)$, $rP(1-P/K)$, or $rP - kP^2$ where $K = r/k$), rescue overcrowded basins ($P > K$), harvest ponds above $K/2$ toward peak growth at the inflection point $P = K/2$, and stock slow basins ($P < K/2$) without exceeding $K$.
- **Splits**:
  - `train`: seeds `100000–199999`
  - `heldout`: seeds `400000–499999`
  - `showcase`: seeds `700000–709999`
- **Difficulties**:
  - `1` (Easy): 7 days, target ~190–210 fish, 4 starting fry buckets
  - `2` (Standard): 8 days, target ~265–285 fish, 3 starting fry buckets
  - `3` (Hard): 9 days, target ~335–355 fish, 3 starting fry buckets, tighter mid-season fry delivery
- **Commands**:
  - `node <ga-repo>/harness/cli/ga.mjs env ap-calculus-bc/games/half-full-ponds`
  - `node <ga-repo>/harness/cli/ga.mjs arena ap-calculus-bc/games/half-full-ponds --split heldout --policy random --policy agents/informed.mjs`
  - `node <ga-repo>/harness/cli/ga.mjs verify ap-calculus-bc/games/half-full-ponds`
