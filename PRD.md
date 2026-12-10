# Trading Mission — Product Requirements Document

> **Version:** 1.1 (refined) · **Author:** Luffy + Jerrison · **Date:** 2026-12-07
> **Status:** Design refined — heart/point/money rules + pages + checklist now specified.

---

## 1. Vision

Turn Jerrison's **weekday trading routine** into a **gamified "Trading Mission of the Day"** — a persistent, always-updated website (Vercel) mirroring the daily-task/checklist/reward loop of a mobile game (inspired by *Kingshot*).

One page shows: today's mission checklist, latest scan results, holdings, watchlist, and a **Super-Mario-style HUD** with **lives (hearts), points, and money**.

**Core principle:** *Process over P&L.* Reward the routine (discipline), not the outcome.

---

## 2. Problem

- Scan results arrive as ephemeral Telegram messages → no persistent organized view.
- No single "state of today's trading" to glance at.
- Trading discipline (psychology) lacks a system that makes the routine engaging.

---

## 3. Gamification Rules

### 3.1 Hearts (Lives) ❤️
- **Max = 5 hearts.**
- **Refresh every Sunday** (reset to 5).
- **Skip a weekday** (full daily checklist NOT completed) → **−1 heart**.
- **All 5 weekdays skipped** (Mon–Fri all incomplete) → **Game Over for the week** (0 hearts).
- **Sunday refresh** → new week, back to 5.
- **Week-over-week calendar** records, for every week of the year, whether the week was **survived** (≥1 heart remaining) or **game over**.

### 3.2 Points 🪙
- **+5 points per task** completed.
- **+10 streak bonus** on a **5-day full-week streak** (all 5 weekdays complete) — then streak **resets** for the next week.
- **Full-week survival bonus** allowed (on top of per-task + streak; amount TBD).
- **Points reset monthly**.
- **Yearly view** shows which month hit the highest score.
- **Single-user design now; schema allows multi-user later** (player rows keyed by user id).

### 3.3 Money 💰
- **User manual entry** (no auto moomoo pull — keeps trading-security protocol clean).
- Total invested + gains, entered/updated by Jerrison.

---

## 4. Pages (Kingshot layout)

### 4.1 Daily Checklist — popup / dropdown
- Opens from a button/HUD; shows today's mission tasks.
- Auto tasks ticked by system; manual tasks ticked by Jerrison.

### 4.2 MyTown — holdings
- Entry form (like a to-do-list add): **market (US/MY) · stock code · company name · date · buy/sell · quantity**.
- Below: live list of all positions, **auto-calculated profit/loss**.

### 4.3 TheEmpire — watchlist / scan results
- **Updated by OpenClaw** (from scan results), not manual.
- Each row: **stock code · % return · % win · entry price · target reward exit · risk · minimum exit price · reward**.

### 4.4 Currency toggle
- **Universal USD ↔ MYR** switch affecting all money fields site-wide.

---

## 5. Architecture (Data Flow)

```
SCAN ENGINES (existing, unchanged)
  • Desktop "Scan Outliers v2.0" (Node)
  • workspace/scripts/*.py (scan_signals, penny_scan)
        │ write canonical output
        ▼
CANONICAL TRADING STATE (per-day JSON)
  data/trading-state/YYYY-MM-DD.json
        │ sync bridge (cron)
        ▼
SUPABASE (data layer)
        │ read live
        ▼
VERCEL WEBSITE (Next.js) — pages: checklist / MyTown / TheEmpire / HUD
```

Scan engines write canonical JSON; sync bridge → Supabase; website reads live (no redeploy).

---

## 6. Data Schema (Supabase)

### `player_state` (per user)
| field | type | meaning |
|-------|------|---------|
| `user_id` | uuid | (single user now, multi later) |
| `lives` | int | hearts (0–5) |
| `points` | int | monthly-accumulating XP |
| `total_invested` | numeric | manual |
| `gains` | numeric | manual |
| `streak_days` | int | consecutive full-completion |
| `last_viewed_at` | timestamptz | for notification dots |
| `updated_at` | timestamptz | |

### `missions` (one per trading day)
| field | type |
|-------|------|
| `date` | date (PK) |
| `status` | enum: pending / in_progress / complete |
| `completed_at` | timestamptz |

### `tasks` (checklist items per mission)
| field | type |
|-------|------|
| `id` | uuid (PK) |
| `mission_date` | date (FK) |
| `key` | text (stable id) |
| `type` | enum: auto / manual |
| `done` | bool |
| `done_at` | timestamptz |
| `points` | int |

### `task_definitions` (catalog — gamified names)
| field | type |
|-------|------|
| `key` | text (PK) |
| `label` | text (gamified name) |
| `emoji` | text |
| `type` | enum: auto / manual |
| `points` | int (default 5) |

### `scan_results` (TheEmpire source)
| field | type |
|-------|------|
| `id` | uuid (PK) |
| `date` | date |
| `market` | enum: my / us / penny / weekend |
| `payload` | jsonb (signals, levels) |
| `created_at` | timestamptz |

### `positions` (MyTown holdings)
| field | type |
|-------|------|
| `id` | uuid (PK) |
| `market` | enum: us / my |
| `ticker` | text |
| `company` | text |
| `action` | enum: buy / sell |
| `trade_date` | date |
| `quantity` | numeric |
| `price` | numeric |
| `created_at` | timestamptz |

*(P&L auto-calculated client-side via **FIFO** — each buy/sell is a separate record at its own price; no averaging, so per-lot gain/loss is visible.)*

### `watchlist` (TheEmpire rows — written by OpenClaw)
| field | type |
|-------|------|
| `id` | uuid (PK) |
| `ticker` | text |
| `pct_return` | numeric |
| `pct_win` | numeric |
| `entry_price` | numeric |
| `target_exit` | numeric |
| `risk` | numeric |
| `min_exit` | numeric |
| `reward` | numeric |
| `updated_at` | timestamptz |

---

## 7. The Mission Checklist (gamified)

| # | Key | 🎮 Label | Type |
|---|-----|---------|------|
| 1 | `patrol_realm` | 👑 Patrol the Realm — check holdings prices | manual |
| 2 | `read_war_map` | 🗺️ Read the War Map — review watchlist | auto* |
| 3 | `mark_prey` | 🎯 Mark Your Prey — target 3 stocks | manual |
| 4 | `scout_fortress` | 🔭 Scout the Fortress — research each company | manual |
| 5 | `audit_treasury` | 💰 Audit the Treasury — PE / dividend / ROE | manual |
| 6 | `gather_intel` | 📡 Gather Intel — news, annual reports | manual |
| 7 | `sound_horn` | ⚔️ Sound the Horn — decide today's buy | manual |
| 8 | `claim_bounty` | 🎁 Claim the Bounty — moomoo daily claims | manual |
| 9 | `log_battle` | 📓 Log the Battle — journal trades + emotions | manual |

*\*auto vs manual per-task finalization still TBC (Jerrison categorizing once full list confirmed).*

---

## 8. Notification Dots 🔴
- `scan_results.created_at` vs `player_state.last_viewed_at`.
- New data since last view → dot on TheEmpire / checklist sections.

---

## 9. Tech Stack

| Layer | Choice |
|-------|--------|
| Frontend | Next.js + Tailwind + framer-motion (Vercel) |
| Data | Supabase (Postgres + REST/realtime) |
| Sync bridge | Python (cron, light) |
| Scan engines | Existing (unchanged; write canonical JSON) |
| VCS | GitHub `Jerrisonchai/trading-mission` |

---

## 10. Repository & Folder Structure

```
trading-mission/            (new repo, local: workspace/projects/trading-mission/)
├── PRD.md
├── web/                    # Vercel frontend
├── sync/                   # cron → Supabase bridge
├── schema/schema.sql       # Supabase schema + seed
└── docs/
```

Connects to (not copied): Desktop "Scan Outliers v2.0" + workspace/scripts. Canonical output: `workspace/data/trading-state/YYYY-MM-DD.json`.

---

## 11. Build Phases (10)

| Phase | Deliverable | Key tasks |
|-------|-------------|-----------|
| **1. Foundation** | Repo + scaffolding | GitHub repo `trading-mission`, Next.js + Supabase client, `.env` (gitignored), local checkout |
| **2. Data Layer** | Supabase schema live | `schema.sql` (all tables), apply migrations, seed `task_definitions` + `player_state` |
| **3. HUD + Shell** | Super-Mario HUD + nav | hearts/points/money HUD, page nav (Checklist / MyTown / TheEmpire), responsive |
| **4. Daily Checklist** | Checklist UI | popup/dropdown, auto + manual tasks, manual tick → write-back |
| **5. MyTown** | Holdings | entry form (market/code/company/date/buy-sell/qty), positions list, FIFO P&L |
| **6. TheEmpire** | Watchlist | read `scan_results`, render watchlist table (all scan fields) |
| **7. Sync Bridge** | Scans → Supabase | canonical JSON + sync script + auto task ticks |
| **8. Gamification** | Hearts/points/streak | 5-heart Sunday reset, 5pt/task, +10 streak, weekly calendar, monthly score |
| **9. Money + Currency** | Money entry + USD↔MYR | manual money, site-wide currency toggle |
| **10. Polish & Deploy** | Theme + deploy | framer-motion, notification dots, responsive, Vercel deploy, docs |

---

## 12. Open Questions

1. **Checklist auto vs manual** — final per-task categorization (TBC once full list confirmed).
2. **Full-week bonus amount** — rule confirmed, exact points TBD.
3. **Supabase credentials** — pending Jerrison providing PAT or project URL + keys.
4. **TheEmpire field mapping** — confirm scan output produces % return / % win / entry / target / risk / min exit / reward.

---

## 13. Decisions (resolved)

- ✅ New clean repo `trading-mission`.
- ✅ Supabase data layer; Vercel (Next.js + framer-motion) frontend.
- ✅ Super-Mario HUD: hearts (5, Sunday refresh, −1/skip, 5-skips = game over) · points (5/task, +10 streak, monthly reset) · money (manual entry).
- ✅ Pages: Daily Checklist (popup) + MyTown (holdings) + TheEmpire (scan watchlist) + currency toggle (USD↔MYR).
- ✅ Money = manual entry (no auto moomoo pull).
- ✅ Single-user now, schema multi-user-ready.
- ✅ Streak = 5-day full week, then reset.
- ✅ Full-week survival bonus allowed.
- ✅ Task #9 (journal) included.
- ✅ MyTown P&L = FIFO (per-lot records, no averaging).
- ✅ Supabase = new project (credentials pending).
- ⏳ Checklist auto/manual split, full-week bonus amount, P&L details — TBC.
