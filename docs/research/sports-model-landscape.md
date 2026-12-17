# Sports prediction models — landscape and recommendation

Research brief for ODD-Vantage. Scope: what actually predicts sports outcomes well,
what the evidence says, and which stack is worth building next.

---

## 1. Bottom line

1. **The de-vigged closing market is the strongest single predictor** in every
   public benchmark. Beating it consistently is rare; matching it with a
   calibrated, interpretable model is a realistic and valuable goal.
2. **Dixon-Coles + Elo remain the best low-cost baselines.** They are cheap,
   explainable, and only ~0.03 Brier behind the market on football.
3. **Gradient boosting (LightGBM/CatBoost) with leakage-safe features** closes
   most of the gap, and a **stacked ensemble + calibration** is what reaches
   market-level scores.
4. **Deep learning (LSTM/Transformer/Graph nets) rarely wins on 1X2** without
   tracking data or very large datasets. It pays off in in-play and
   player-level tasks, not in pre-match result prediction.
5. **LLM agents do not beat the market** in the 2026 World Cup benchmark; their
   value is explanation, news synthesis and narrative — not probability
   generation.
6. Therefore: build **calibration and honesty first**, then model complexity.
   A model that matches the market with a 0.99 confidence interval is a
   product; a model that claims to beat it is usually leaking data.

---

## 2. Why "accuracy" is the wrong target

- 1X2 accuracy is dominated by base rates: always backing the favourite scores
  ~50–55% in most leagues. Accuracy hides whether probabilities are usable.
- Betting and decision quality depend on the **whole distribution**: a
  well-calibrated 38% is worth more than an overconfident 45%.
- Proper scoring rules (log loss, Brier, RPS) plus **calibration error** are the
  right metrics. **Closing Line Value (CLV)** is the practical test of whether a
  bet was good at the moment it was placed, independent of the result.

---

## 3. Model families

| Family | How it works | Strengths | Weaknesses | Best use |
| --- | --- | --- | --- | --- |
| **Elo / Glicko / TrueSkill** | One strength number per team; update on result with margin/home weighting | Trivial to run, no training data needed, transparent | No scoreline structure, slow to react to squad changes, no market awareness | Baseline rating, seeding features for ML |
| **Poisson** | Home/away goal rates → score matrix → 1X2, O/U, BTTS | Interpretable, gives every market from one matrix | Ignores correlation, form, opponent strength | First model, correct-score markets |
| **Dixon-Coles** | Poisson + low-score correction (0-0,1-0,0-1,1-1) + time decay + attack/defence params | The football workhorse; robust with ~2 seasons of data | Static strengths within a match; needs refitting | Default pre-match football model |
| **Logistic regression** | Features → class probabilities | Very stable, easy to calibrate, hard to overfit | Misses interactions unless engineered | Baseline ML, blend component |
| **Gradient boosting** (LightGBM/XGBoost/CatBoost) | Trees on engineered features (Elo, xG, form, rest, market) | Best tabular performance, SHAP explanations, fast | Needs careful leakage control; can be overconfident | Production pre-match model |
| **Bayesian hierarchical / state-space** | Team strengths as latent distributions updated over time | Uncertainty-aware, handles small leagues and promotions | Compute-heavy, harder to tune | Long-tail leagues, new teams |
| **Deep sequence models** (LSTM/Transformer) | Learn from event or tracking sequences | Strong with rich sequential data (in-play, player tracking) | Data-hungry, opaque, no gain on tabular 1X2 | In-play, live win probability |
| **Graph neural nets** | Passing/tracking graphs | Captures team structure and player interaction | Requires tracking data, research-grade | Club analytics, not consumer predictions |
| **Market-implied** (de-vig, Shin, proportional) | Recover true probabilities from odds | Best available forecast; free if odds are licensed | Needs a feed; no edge by itself | Benchmark, blend anchor, sanity check |
| **LLM agents** | Retrieval + reasoning over news/stats | Explains, synthesises context, handles niche questions | Weak numbers, hallucinations, contamination risk | Copy, previews, "why", not probabilities |
| **Stacked ensemble** | Meta-model over the above | Usually the best calibrated result | Complexity, needs a proper holdout | Final served model |

---

## 4. What the evidence says

### 4.1 Football, 7,626 out-of-time matches (22 leagues, test from 2025-08-01)

| Model | Log loss | Brier | RPS | ECE | Accuracy |
| --- | --- | --- | --- | --- | --- |
| Market (de-vigged odds) | 1.0026 | 0.5998 | 0.2038 | 0.0135 | 50.6% |
| Dixon-Coles | 1.0539 | 0.6306 | 0.2182 | 0.0267 | 46.8% |
| LightGBM | 1.0055 | 0.6016 | 0.2044 | 0.0134 | 50.4% |
| **Ensemble + calibration** | **1.0025** | **0.5998** | **0.2036** | **0.0125** | **50.6%** |

Source: `Reymes/football-match-prediction` (MIT), strict chronological
walk-forward, no-leakage features. The ensemble is numerically ahead of the
market by 0.0001 log loss, but a paired bootstrap gives a 95% CI of
−0.0019…+0.0019 (p = 0.96) — i.e. **it matches the market, it does not beat it**.

Read that table as the realistic ceiling for public-data football modelling:
Dixon-Coles alone is respectable; the gain comes from features and calibration,
not from exotic architectures.

### 4.2 LLM forecasting agents, 2026 World Cup (104 matches)

Four frontier LLM agents (Claude, ChatGPT, Gemini, Grok) forecast and paper-bet
all 104 matches against real odds:

- The **betting market** was the best or joint-best forecaster.
- **Fading the market was unprofitable for every agent** (ROI roughly −18% to
  +10% depending on staking).
- Accuracy was respectable (≈68% on favourites) but **calibration and ROI were
  not** — many agents simply echoed the market, and those that didn't lost.

Sources: arXiv 2607.17765 (FIFA 2026 contamination-free benchmark),
LLM-SoccerArena (arXiv 2607.24573).

**Implication for ODD-Vantage:** use the LLM for the *explanation layer* and for
research retrieval; keep probabilities in a statistical model.

### 4.3 xG and features

- Shot-quality models (xG) built on location, body part, pressure and defender
  positions are now standard; context-aware xG conditions on visible player
  positions and is a genuine step up.
- **EPV vs xG** (Frontiers in Sports and Active Living, 2025, Bundesliga): xG
  post-match was the strongest outcome predictor (RPS = 0.148, Accuracy =
  0.656), ahead of expected possession value (EPV). xG is the better pre-match
  signal; EPV is the better in-play signal.
- Feature value ordering in most public work:
  **market odds > Elo/xG form > rest/travel/congestion > squad availability >
  referee/weather > possession-style metrics**.
- Market movement (opening → closing) is itself informative and is one of the
  few features that reliably helps a model.

### 4.4 Deep learning head-to-head

- **Hybrid 1D CNN + Transformer** (Gao et al., PeerJ Computer Science 2025,
  European Soccer Database 2008–2016): ~55% accuracy, MCC ≈ 0.28, beating
  MLP, RNN, LSTM, TabNet, TabTransformer, TabPFN and the tree baselines
  (decision tree, random forest, gradient boost, XGBoost, CatBoost).
- Ablation from the same study: **learned embeddings beat one-hot encoding**
  (largest single drop when removed); **Transformer beats a plain FC layer**;
  **residual 1D CNN beats an MLP** on continuous features.
- **Gradient boosting remains competitive**: LightGBM/XGBoost/CatBoost land
  between 51% and 54% across studies; one 2026 comparative study reports
  LightGBM as the single best performer (≈98% on its processed tabular set),
  but that figure is not directly comparable to the walk-forward football
  benchmarks above (~50–55%).
- Practical takeaway: on tabular pre-match data, gradient boosting and
  calibrated ensembles match or edge deep learning at far lower cost; deep
  learning's real advantage is sequential/in-play data where CNNs and
  Transformers can consume event or tracking sequences.

---

## 5. Sport-specific notes

| Sport | Natural model | Notes |
| --- | --- | --- |
| Football / soccer | Dixon-Coles → GBM ensemble | Low-scoring, draw-heavy; RPS is the right metric |
| Basketball | Normal margin model (mean + spread) | High scoring, pace/efficiency features matter |
| Tennis | Markov chain on serve/return points | Player-level, surface-specific; in-play friendly |
| NFL | GBM + EPA/DVOA features | Small samples, high variance, injuries dominate |
| Ice hockey | Poisson with low counts + OT rules | Regulation vs 60-minute markets differ |
| MMA | Survival / decision models | Sparse data, style matchups, weight cuts |
| Cricket | Hierarchical run-rate models | Format-specific; toss and pitch conditions |

---

## 6. Evaluation protocol (non-negotiable)

1. **Chronological walk-forward**: train on the past, predict forward, roll the
   cutoff. Never random-split.
2. **Report log loss, Brier and RPS**, plus accuracy only as a sanity check.
3. **Calibration**: reliability curve + ECE, before and after isotonic/temperature
   scaling on a held-out slice.
4. **Compare against de-vigged closing odds**, not against 50%.
5. **Uncertainty**: paired bootstrap over matches; state the CI, not just the mean.
6. **CLV** on any staking output: average closing price minus entry price.
7. **Segment errors**: league, favourite/underdog, early/late season, promoted teams.
8. **Freeze a sample** of predictions before kickoff so the evaluation cannot be
   retro-fitted.

---

## 7. Data sources and costs

| Source | What it gives | Cost |
| --- | --- | --- |
| football-data.co.uk | Results + closing odds, 20+ leagues, 30 seasons | Free |
| The Odds API | Live odds, many books, many sports | Free tier, then paid |
| API-Football / football-data.org | Fixtures, lineups, events | Free tier, then paid |
| StatsBomb Open Data | Event data, xG-ready | Free (non-commercial) |
| Understat / FBref | xG, advanced stats | Free / scraping limits |
| Sportmonks, Opta, Stats Perform | Full event + tracking | Enterprise |

For a consumer product, **football-data.co.uk + a live odds API + a fixtures API**
covers pre-match markets end to end.

---

## 8. Recommended architecture for ODD-Vantage

### Tier 0 — now (already approximated by the current sample board)
- Elo ratings + time-weighted Dixon-Coles.
- One coherent score matrix → 1X2, O/U, BTTS, correct score.
- Isotropic calibration on a held-out season.
- Show probabilities as ranges, never as certainties.

### Tier 1 — the real product model
- Feature store: Elo, rolling xG for/against, rest days, travel, squad
  availability, referee tendency, market open/close.
- **LightGBM** multi-class (home/draw/away) + Poisson goals model.
- **Stack**: market prior + DC + GBM, weights fit on walk-forward folds.
- Calibration layer (isotonic or temperature per league).
- Serve: probabilities + expected goals + top scorelines + reasons (SHAP).
- Guardrail: if model and market disagree by more than *k*, show the market.

### Tier 2 — differentiation
- In-play win probability from a state-space model (score, minute, red cards, xG pace).
- Player-level props from event data.
- CLV tracking for every published pick; publish the honest scorecard.
- LLM layer only for: match previews, news digests, "why this number" and
  natural-language queries over the model output.

### Tier 3 — research bets
- Bayesian hierarchical strengths for long-tail leagues.
- Graph/tracking models for club-facing analytics.
- Multi-agent LLM research to surface *features*, not final probabilities.

---

## 9. What to build first (concrete next steps)

1. **Ingest** football-data.co.uk CSVs (30 seasons, 20+ leagues) into a small
   local store; add a fixtures/odds adapter behind a flag.
2. **Implement Dixon-Coles** with time decay (half-life ≈ 240 days) and fit per
   league; produce a score matrix and derive all markets from it.
3. **Baseline evaluation harness**: walk-forward, Brier/log loss/RPS/ECE, with
   the de-vigged market as the reference line.
4. **LightGBM** on the same features; compare, then blend.
5. **Calibrate** and publish a model card: dataset, cutoffs, metrics, CIs,
   known failure modes.
6. Only then wire the numbers into the UI (replacing the deterministic sample
   data) behind a "live model" badge.

Success criterion for the first milestone: **Brier within 0.005 of the
de-vigged market on a held-out season**, calibrated, with no leakage. That is a
credible, honest product claim — and it is achievable with public data.

---

## 10. Sources

- Dixon, M. & Coles, S. (1997), *Modelling Association Football Scores and
  Inefficiencies in the Football Betting Market*.
- Elo, A. (1978); Glickman, M. (1995) Glicko; Herbrich et al. (2006) TrueSkill.
- `Reymes/football-match-prediction` — walk-forward benchmark table (MIT).
- arXiv 2607.17765 — *FIFA World Cup 2026 as a Contamination-Free Benchmark for
  LLM Forecasting Agents*.
- arXiv 2607.24573 — *LLM-SoccerArena: Benchmarking LLMs on Real-World
  Predictions in Sports*.
- arXiv 2608.05030 — *From Score Matrices to Football-Aware Match-State
  Simulation* (LLM reranking of exact scores).
- arXiv 2512.00203 — *Beyond Expected Goals: A Probabilistic Framework for Shot
  Outcomes*.
- arXiv 2508.05891 — *Bayesian weighted discrete-time dynamic models for
  association football*.
- StatsBomb xG methodology notes; football-data.co.uk data documentation.
- Gao, J. et al. (2025), *Predicting sport event outcomes using deep learning*,
  PeerJ Computer Science 11:e3011 — hybrid 1D CNN + Transformer, ~55% accuracy,
  ablation on embeddings/Transformer/residual CNN.
- Forcher, L. et al. (2025), *EPV vs. xG to predict match outcomes in soccer*,
  Frontiers in Sports and Active Living — xG post-match RPS 0.148, Accuracy
  0.656, ahead of EPV.
- Ogunsanwo, G.O. (2026), *Optimising Football Match Outcome Prediction* —
  LightGBM/XGBoost/CatBoost comparison on tabular sports data.

*Research brief, December 2026. Numbers are quoted from the cited benchmarks;
no model in this document has been trained on ODD-Vantage data yet.*
