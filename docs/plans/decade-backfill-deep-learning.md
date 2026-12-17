# Plan — Decade-Scale Sports Data Backfill & Deep Learning Enhancement

**Project:** ODD-Vantage  
**Scope:** Backdate ~10 years (2016→2026) of match-level history across every league, every match, all major sports; build the data foundation for deep-learning sports prediction and betting analysis.  
**Status:** Draft — ready for curation into the top 3 execution skills.

---

## 1. Executive summary

ODD-Vantage currently runs on a deterministic sample board (~15 fixtures). To make the deep-learning layer competitive, we need an order-of-magnitude more history: a decade of results, lineups, events, odds movement, and context across football, basketball, tennis, NFL, cricket, MMA and more — normalized into one feature store, then consumed by Transformer / TabNet / GNN models evaluated against de-vigged closing odds.

This plan covers the full stack: sources, ingestion, storage, features, model architectures, evaluation, betting integration, infrastructure, timeline, risks, and the three execution skills we should staff first.

---

## 2. Success criteria

| # | Criterion | Target |
|---|-----------|--------|
| S1 | Decade of match history ingested & queryable | ≥ 200k matches across ≥ 6 sports |
| S2 | Odds history (open → close) for ≥ 80% of matches | Bookmaker-level, timestamped |
| S3 | Feature store with zero-future-leakage guarantee | Chronological walk-forward only |
| S4 | Deep model matches de-vigged market within 0.005 Brier | Held-out season, calibrated |
| S5 | CLV-positive paper portfolio over 6 months | Published honest scorecard |

---

## 3. Phase 1 — Data source inventory & licensing (Month 1)

### 3.1 Free / open sources
| Source | Covers | Cost | Notes |
|--------|--------|------|-------|
| football-data.co.uk | Results + closing odds, 20+ leagues, 30 seasons | Free | CSV dumps, ideal for backfill |
| StatsBomb Open Data | Event data, xG-ready, lineups | Free (non-commercial) | JSON event streams |
| Understat / FBref | xG, advanced team/player stats | Free / scraping limits | Football-focused |
| Kaggle European Soccer DB | 2008–2016, 25k matches, FIFA ratings | Free | Good pre-2016 seed |
| API-Football free tier | Fixtures, lineups, events | Free tier (rate-limited) | Good for recent seasons |
| The Odds API free tier | Live + some historical odds | Free tier, then paid | Odds movement |

### 3.2 Paid / enterprise sources
| Source | Covers | Cost model | Notes |
|--------|--------|------------|-------|
| Opta / Stats Perform | Full event + tracking | Enterprise | Gold standard, expensive |
| Sportmonks | Fixtures, odds, lineups | Subscription | Mid-market alternative |
| Radar / Betfair historical | Exchange odds, closing lines | Paid | Best for CLV / market movement |
| Pinnacle historical closing | Sharp closing odds | Paid / partner | Benchmark anchor |

### 3.3 Compliance gate (non-negotiable)
- Respect `robots.txt`, rate limits, and terms of service on every scraper.
- No scraping of paywalled content without a license.
- Betting data used only for analysis/paper portfolios — no real-money facilitation without gambling licenses and age verification.
- GDPR / data-minimization: store only what the model needs; no personal data beyond public player/team stats.

---

## 4. Phase 2 — Ingestion pipeline (Months 1–2)

### 4.1 Extract
- Scheduled scrapers per source (football-data.co.uk CSVs, StatsBomb JSON, API-Football, odds APIs).
- Historical backfill: league-by-league, season-by-season, oldest → newest (helps detect drift early).
- Idempotent extracts: every fetch keyed by `(source, external_id, fetched_at)`; re-runs never duplicate.

### 4.2 Normalize (the hardest part)
- **Team/entity resolution:** "Man Utd" vs "Manchester United" vs "MAN U" → canonical team ID via fuzzy matching + manual curation table.
- **League canonicalization:** map source league IDs to one ODD-Vantage league taxonomy.
- **Time standardization:** all timestamps to UTC; match dates normalized; season boundaries defined (e.g., Aug–Jul for European football).
- **Odds canonicalization:** one row per `(match, bookmaker, market, snapshot_time)`; decimal odds normalized; de-vig computed (Shin / proportional / logarithmic).

### 4.3 Load (medallion architecture)
- **Bronze:** raw payloads exactly as received, immutable, append-only.
- **Silver:** cleaned, normalized, deduplicated, typed (Parquet/ClickHouse/Postgres).
- **Gold:** model-ready feature tables (team form windows, H2H sequences, market movement curves).

### 4.4 Backfill strategy
1. Seed with Kaggle European Soccer DB (2008–2016) for pre-decade depth.
2. football-data.co.uk for 2016→present results + closing odds (core decade).
3. StatsBomb + Understat for xG and events (where rights allow).
4. Odds APIs for open→close movement on the decade (may be partial for oldest seasons — flag coverage).
5. Expand to basketball (NBA/EuroLeague), tennis (ATP/WTA), NFL, cricket, MMA in waves.

---

## 5. Phase 3 — Data model

```
teams          (team_id, name, short_name, country, league, founded)
leagues        (league_id, name, country, sport, season_structure)
seasons        (season_id, league_id, start_date, end_date)
matches        (match_id, league_id, season_id, home_id, away_id,
                kickoff_utc, status, home_score, away_score, minute,
                venue, referee, weather, attendance)
match_events   (event_id, match_id, minute, type, player_id, team_id,
                xg, xg_assist, outcome)          -- from event data
lineups        (match_id, team_id, player_id, position, minutes)
odds_snapshots (snapshot_id, match_id, bookmaker, market, selection,
                odds_decimal, captured_at, is_closing)
team_strength  (team_id, season, elo, attack, defence, home_advantage,
                updated_at)
betting_markets(market_id, match_id, market_type, selection, fair_prob,
                devigged_prob, clv)
```

Key design rule: **every feature is computable from data available at kickoff.** No in-play events in pre-match features; no future form in historical features.

---

## 6. Phase 4 — Feature engineering for deep learning

### 6.1 Categorical (learnable embeddings)
- Team home/away embeddings (learned, not fixed Elo)
- League, referee, venue embeddings
- Player role embeddings (from lineups)

### 6.2 Sequential / time-series (Transformer / LSTM / 1D CNN input)
- Last N matches per team as sequences: result, goals, xG, shots, possession, red cards.
- Head-to-head sequences (last 6 meetings).
- Market movement curve: opening odds → closing odds per bookmaker (time-encoded).

### 6.3 Continuous (normalized)
- Elo / xG form (rolling 5–10 matches), rest days, travel distance, fixture congestion.
- Squad availability (injuries/suspensions), weather, season phase (early/mid/late).

### 6.4 Targets (multi-task)
- Primary: 1X2 probabilities (home/draw/away).
- Secondary: correct score distribution, over/under 2.5, both teams to score.
- Auxiliary: expected goals home/away (regression head).

---

## 7. Phase 5 — Model architecture (deep learning focus)

### Tier A — Pre-match outcome (tabular deep models)
- **TabTransformer / FT-Transformer:** embeddings + self-attention over team/league/referee features.
- **TabNet:** sequential attention for interpretable feature selection.
- **LightGBM / CatBoost:** strong tabular baselines and blend components.

### Tier B — In-play / sequential (sequence models)
- **1D CNN + Transformer hybrid** (Gao et al. 2025 pattern): CNN for local match-event patterns, Transformer for long-range dependencies across the match timeline.
- **LSTM / GRU:** rolling form sequences per team.
- Output: win probability by minute (in-play), updated as events arrive.

### Tier C — Structural (where tracking data exists)
- **Graph Neural Networks:** passing networks, player interaction graphs, team structure.
- Research-grade; club analytics rather than consumer predictions.

### Tier D — Serving stack
- **Stacked ensemble:** meta-model (logistic regression or small MLP) over DC + GBM + TabTransformer outputs.
- **Calibration:** isotonic or temperature scaling per league on a held-out slice.
- **Guardrail:** if model and de-vigged market disagree by > k, surface the market; never present overconfident certainties.

---

## 8. Phase 6 — Evaluation protocol (non-negotiable)

1. **Chronological walk-forward only** — train on the past, predict forward, roll the cutoff. Never random-split.
2. **Metrics:** log loss, Brier score, ranked probability score (RPS), expected calibration error (ECE). Accuracy only as a sanity check.
3. **Reference:** de-vigged closing market odds, not 50%.
4. **Uncertainty:** paired bootstrap over matches; report 95% CIs, not just means.
5. **CLV:** average closing price minus entry price on any staking output.
6. **Segment errors:** league, favourite/underdog, early/late season, promoted/relegated teams.
7. **Freeze predictions** before kickoff; evaluation cannot be retro-fitted.

---

## 9. Phase 7 — Betting integration & risk

- **Staking:** Kelly criterion (fractional Kelly, e.g., 0.25×Kelly) on CLV-positive edges.
- **Bankroll management:** max bet % per match, daily/weekly loss limits.
- **Honesty layer:** model card per release (dataset, cutoffs, metrics, CIs, known failure modes); show probabilities as ranges, never certainties.
- **Compliance:** responsible-gambling messaging, age verification gate, jurisdiction restrictions, no real-money facilitation without licenses.
- **Scorecard:** publish CLV, ROI, and calibration honestly — including losing periods.

---

## 10. Phase 8 — Infrastructure & operations

| Layer | Technology | Notes |
|-------|-----------|-------|
| Raw storage | S3 / object storage | Bronze layer, immutable |
| Warehouse | ClickHouse or Postgres + Parquet | Silver + gold, analytical queries |
| Orchestration | Airflow / Prefect / GitHub Actions | Idempotent daily backfill + live ingestion |
| Compute (train) | GPU instance (RTX 3070+ class or cloud GPU) | Transformer/TabNet training |
| Compute (infer) | CPU or edge | Per-match inference is cheap |
| Feature store | Custom or Feast | Versioned features, leakage-safe |
| Monitoring | Data drift + concept drift alerts | Retrain on performance decay |

**Retention:** hot (last 2 years), warm (years 3–5), cold (years 6–10, compressed Parquet).

---

## 11. Timeline

| Month | Milestone |
|-------|-----------|
| 1 | Source contracts/keys, extractors for football-data.co.uk + StatsBomb, normalization harness |
| 2 | Full football decade backfill (2016–2026), odds history, team resolution |
| 3 | Basketball (NBA/EuroLeague) + tennis (ATP/WTA) backfill |
| 4 | NFL + cricket + MMA; feature store v1 |
| 5 | TabTransformer + LightGBM baseline training; walk-forward eval |
| 6 | 1D CNN + Transformer in-play model; ensemble + calibration |
| 7 | Betting integration (Kelly, CLV, scorecard), honesty guardrails |
| 8 | Production serving, monitoring, retraining cadence |
| 9–12 | Expansion, refinement, honest public scorecard |

---

## 12. Risks & mitigations

| Risk | Mitigation |
|------|------------|
| **Data leakage** (future info in features) | Strict cutoff discipline; audit every feature column against "available at kickoff" |
| **Source rate limits / API cost** | Cache aggressively, prioritize free CSV dumps, negotiate odds API tiers |
| **Odds data incomplete for oldest seasons** | Flag coverage gaps; train on subset where odds exist; evaluate separately |
| **Model overconfidence** | Calibration layer, market guardrail (k-threshold), show ranges |
| **Team-name mismatches across sources** | Manual curation table + fuzzy matching confidence scores; review queue |
| **Concept drift** (team strengths change) | Rolling retraining, time-decay weighting, drift alerts |
| **Regulatory** | Paper-only portfolio initially; legal review before any real-money path |

---

## 13. The 3 execution skills to staff first

From this plan, these are the three capabilities that determine whether the decade backfill and deep-learning layer succeed. Everything else (infra, UI, betting) can be bought or bolted on later; these three cannot.

| # | Skill | What it owns | Why it's first |
|---|-------|--------------|----------------|
| **1** | **Sports Data Engineering & Backfill** | Source contracts, extractors, team/league/entity resolution, idempotent decade-scale ingestion, bronze→silver→gold medallion storage, leakage-free feature computation | Without clean, complete, correctly-joined history going back 10 years, no model — deep or otherwise — has anything to learn from. This is the foundation every other phase blocks on. |
| **2** | **Deep Learning for Sports Prediction** | TabTransformer / FT-Transformer, 1D CNN + Transformer hybrids, LSTM sequence models, learnable entity embeddings, multi-task heads (1X2 + correct score + xG), stacked ensembles, calibration | This is the core technical bet: turning the decade of history into calibrated probabilities. Requires knowing which architecture wins for tabular vs. sequential sports data and how to avoid overfitting on noisy small-league data. |
| **3** | **Betting Evaluation & Risk Framework** | Chronological walk-forward harness, log loss / Brier / RPS / ECE, de-vigged market baseline, paired-bootstrap CIs, CLV tracking, fractional-Kelly staking, honesty guardrails, model cards | This is what separates a prediction toy from a product: proof that the model matches or approaches the market honestly, with quantified uncertainty and no leakage. It also keeps us on the right side of responsible gambling. |

**Recommended hiring/build order:** Skill 1 → Skill 3 → Skill 2 (data first, then the honesty framework that validates the model, then the model itself). Running them in parallel after Month 2 is fine, but Skill 1 is the critical path.

---

*Appendix: this plan is designed to plug directly into ODD-Vantage's existing stack (TanStack Start, SSR, localStorage state) — the deep-learning models would be trained offline and served as probability APIs or precomputed feature lookups consumed by the frontend, not trained in the browser.*
