<p align="center">
  <img src="public/images/peshawar-banner.jpg" alt="SHEHRILENS — Peshawar Civic Intelligence Platform" width="100%" />
</p>

<h1 align="center">SHEHRILENS</h1>
<h3 align="center">Peshawar Civic Intelligence Platform</h3>
<p align="center"><em>"Turning City Problems Into Intelligent Action."</em></p>

<p align="center">
  <img src="https://img.shields.io/badge/Next.js-16.4.6-000000?style=flat-square&logo=nextdotjs&logoColor=white" alt="Next.js 16.4.6" />
  <img src="https://img.shields.io/badge/React-19.2.6-149ECA?style=flat-square&logo=react&logoColor=white" alt="React 19.2.6" />
  <img src="https://img.shields.io/badge/TypeScript-5.9.3-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript 5.9.3" />
  <img src="https://img.shields.io/badge/PostgreSQL-Drizzle_ORM_0.45.2-336791?style=flat-square&logo=postgresql&logoColor=white" alt="PostgreSQL + Drizzle ORM" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-4.1.17-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white" alt="Tailwind CSS 4.1.17" />
  <img src="https://img.shields.io/badge/External_AI_APIs-Zero_(100%25_Local)-14B8A6?style=flat-square" alt="Zero External AI APIs" />
</p>

---

## Overview

**SHEHRILENS** is a full-stack municipal issue reporting, algorithmic triage, and neighborhood intelligence platform engineered for **Peshawar, Pakistan**.

Traditional complaint portals behave like flat inboxes where a life-threatening uncovered manhole outside a school looks identical to a loose park bench. SHEHRILENS replaces passive ticket storage with **transparent, auditable civic intelligence**:

- **Deterministic Explainable Priority Scoring (0–100)** — Ranks every report using a 6-factor weighted rule engine and publishes the exact factor-by-factor breakdown and plain-English reason.
- **Non-Destructive Local NLP Duplicate Detection** — Flags overlapping neighborhood complaints using TF-IDF cosine similarity, Jaccard token overlap, bigram matching, and spatial/category proximity without ever auto-deleting or merging citizen records.
- **Neighborhood Risk & Hotspot Analytics** — Identifies emerging 7-day incident surges and visualizes issue concentration with a matrix-based **Neighborhood × Category Intensity Heatmap** (zero fabricated GPS coordinates and zero external map-tile dependencies).
- **Municipal Case Management & Immutable Audit Trail** — Routes cases to real Peshawar municipal departments, tracks lifecycle transitions, supports justified priority overrides or live recalculation, and persists every change to a timestamped `case_history` table.
- **Safe Demonstration Mode** — Ships with **44 realistic simulated Peshawar reports** clearly badged as `SIMULATED`, paired with one-click reset and clear actions strictly isolated to `is_simulated = true` so real citizen submissions are never touched.

---

## Core Modules & Routes

| Route | Module | Purpose |
| :--- | :--- | :--- |
| `/` | **Command Dashboard** | Executive overview with live PostgreSQL KPIs (Total, Critical, Pending, Resolved, Resolution %, Avg Closure Time, Active Hotspots), interactive Recharts (14D/30D velocity trend, category backlog vs. resolved bar chart, status pipeline donut), top affected neighborhoods, unresolved critical alerts, recent incident stream, source switcher (`All Records` / `Real Only` / `Simulated`), CSV export, and Demo Mode controls. |
| `/report` | **Smart Citizen Reporting** | Structured complaint form covering 7 categories and 16 Peshawar neighborhoods, landmark/footfall selection, verified local image upload (with category reference photo option), real-time debounced Priority Engine preview, live Duplicate Detection panel with optional manual reference linking, unique `SL-PSH-XXXX` tracking ID issuance, and printable confirmation receipt. |
| `/intelligence` | **Civic Intelligence** | Summary risk tiles, emerging 7-day hotspot cards (7d vs. prior 7d velocity delta), clickable **Neighborhood × Category Intensity Heatmap**, composite High-Risk Neighborhood Leaderboard, 21-day historical reporting chart, department workload & closure rate tracker, and recent incident feed. |
| `/cases` | **Case Management Registry** | Multi-criteria search and filtering by keyword/tracking ID, status, priority, category, neighborhood, department, and record source (`All` / `Real` / `Simulated`), sortable by date or priority score, with filtered CSV export. |
| `/cases/[id]` | **Case Detail & Action Console** | Supports lookup by numeric ID or `SL-PSH-XXXX`. Displays a 5-stage workflow stepper, photo evidence with graceful fallback, full 6-factor priority breakdown with live **Recalculate Score**, non-destructive similar-case linking, department assignment, status update, manual priority override with justification, resolution notes, permanent delete confirmation, and full immutable audit timeline. |
| `/track` | **Public Complaint Tracker** | Citizen transparency portal for looking up any complaint by `SL-PSH-XXXX` (with quick-select recent IDs), showing real-time progress stepper, assigned department, priority justification, official closure notes, photo evidence, and activity history. |
| `/spec` | **Codex Prompt & System Spec** | Official build specification with one-click copyable prompts (both **Python · Streamlit** and **Next.js · PostgreSQL** editions), 30-second elevator pitch, 7-step 2–3 minute live demonstration script, 5 technical evaluation Q&As, planned roadmap, and author profile. |

---

## Intelligence Engines & Algorithms

All analytical engines run **100% locally in TypeScript** with zero paid APIs, zero external LLMs, and full reproducibility.

### 1. Explainable 6-Factor Priority Engine (`src/lib/priority-engine.ts`)

Every report receives a deterministic score in `[0, 100]` composed of six auditable factors:

| Factor | Max Points | Scoring Logic |
| :--- | :---: | :--- |
| **Issue Category Weight** | `24` | Open Manholes (`24`), Drainage Problems (`19`), Water Leakage (`18`), Damaged Roads (`17`), Broken Streetlights (`14`), Garbage Problems (`13`), Other Infrastructure (`11`). |
| **Public Safety Risk** | `20` | Intrinsic category safety (`4–12`) plus up to `+8` from detected contextual hazard keywords (`school`, `hospital`, `children`/`child`, `accident`, `injured`, `electric`, `wire`, `uncovered`, `deep`, `brt`, `mosque`/`masjid`, `flood`, `sewage`, `bazaar`, `market`, `ambulance`, `pedestrian`, `collapse`, `sinkhole`, `elderly`, `night`, `dark`). |
| **Citizen Severity Rating** | `24` | `CRITICAL` (`24`), `HIGH` (`18`), `MEDIUM` (`11`), `LOW` (`5`). |
| **Neighborhood Footfall** | `10` | `HIGH` (`10`), `MEDIUM` (`6`), `LOW` (`3`), defaulted from neighborhood traffic/pedestrian profile. |
| **Similar Report Cluster** | `12` | `1` similar (`+4`), `2` similar (`+7`), `3` similar (`+10`), `4+` similar (`+12`) in the same neighborhood & category. |
| **Time Since Reporting** | `10` | `12–24h` (`+2`), `1–3 days` (`+4`), `3–7 days` (`+7`), `7+ days` (`+10`) elapsed while open (or until resolution). |

**Priority Tier Thresholds:**
- `CRITICAL`: `78 – 100`
- `HIGH`: `58 – 77`
- `MEDIUM`: `38 – 57`
- `LOW`: `0 – 37`

### 2. Smart Non-Destructive Duplicate Detection (`src/lib/duplicate-engine.ts`)

1. **Normalization & Tokenization**: Lowercases text, strips punctuation, filters English and common Roman Urdu stopwords (`hai`, `aur`, `mein`, `par`, `bahut`, `yahan`), and applies lightweight suffix stemming (`-ing`, `-ies`, `-ed`, `-es`, `-s`).
2. **Spatial & Category Scoping**: Compares reports within the same neighborhood, or within the same Peshawar zone when sharing the same category.
3. **Hybrid Text Similarity**:
   ```text
   rawTextSim = min(1, 0.58 * tfidfCosine + 0.27 * tokenJaccard + 0.15 * bigramJaccard + landmarkBonus)
   ```
   where `landmarkBonus = min(0.14, 0.18 * landmarkJaccard)`.
4. **Contextual Combination**:
   - Location boost: `+0.24` (same neighborhood) or `+0.08` (same zone)
   - Category boost: `+0.16` (same category)
   - Combined score (when `rawTextSim >= 0.08`): `0.68 * rawTextSim + locationWeight + categoryWeight` (clamped `0–99%`)
   - Minimum surfaced match threshold: `38%` (`>= 74%` `HIGH MATCH`, `>= 54%` `MODERATE MATCH`, `38–53%` `AREA OVERLAP`).
5. **Advisory-Only Policy**: Never deletes or merges rows automatically. Officers and reporters may optionally link a reference tracking ID (`linked_duplicate_of`), keeping both citizen submissions intact and auditable.

### 3. Composite Neighborhood Risk & Emerging Hotspots (`src/lib/analytics.ts`)

- **Composite Risk Score (`0–100`)**:
  - Relative Volume (`28%`): `(areaTotal / maxAreaTotal) * 28`
  - Unresolved Backlog Ratio (`22%`): `(openCount / areaTotal) * 22`
  - Mean Priority Score (`28%`): `(avgPriorityScore / 100) * 28`
  - Critical Hazard Density (`22%`): `min(22, openCritical * 8 + totalCritical * 2)`
- **Risk Tiers**: `CRITICAL` (`>= 72`), `HIGH` (`>= 52`), `MODERATE` (`>= 30`), `LOW` (`< 30`).
- **Emerging Hotspot Detection**: Flags an area when any of the following hold:
  - `openCritical >= 1` and `last7Days >= 2`
  - `last7Days >= 3` and `trendDelta >= 2` (7-day volume minus prior 7-day volume)
  - `open >= 3` and `riskScore >= 62`

---

## Security & Data Integrity Controls

- **Strict Input Validation**: All API request bodies are validated with `zod` schemas (`src/lib/validation.ts`), enforcing explicit enum whitelists for categories, neighborhoods, statuses, priorities, footfall, and departments, plus strict tracking-ID and safe image-path validation.
- **SQL Injection Protection**: 100% parameterized queries via **Drizzle ORM** (`drizzle-orm/node-postgres`) with wildcard escaping (`%`, `_`) on search inputs.
- **Hardened Image Upload & Serving** (`src/app/api/upload/route.ts`, `src/app/api/uploads/[filename]/route.ts`):
  - Binary **magic-byte inspection** accepting only genuine `JPEG`, `PNG`, and `WEBP` files (rejects spoofed extensions and MIME types).
  - Enforces a strict `5 MB` file-size ceiling.
  - Stores uploads in `data/uploads/` under server-generated UUID filenames (`^[a-f0-9-]{36}\.(jpg|png|webp)$`).
  - Enforces resolved-path boundary checks against directory traversal and serves responses with `X-Content-Type-Options: nosniff`.
- **CSV Formula-Injection Neutralization (OWASP CWE-1236)**: `sanitizeCsvCell()` prefixes cells starting with `=`, `+`, `-`, `@`, `\t`, or `\r` with a single quote (`'`) and escapes embedded quotes before export.
- **Immutable Audit Trail**: Every creation, status change, department assignment, priority override, priority recalculation, duplicate reference link, and officer note appends a timestamped row to `case_history`.
- **Safe Demo Isolation**: Resetting or clearing demonstration data executes strictly on `WHERE is_simulated = true`, returning the exact count of preserved real citizen reports.

---

## Peshawar Domain Coverage

### Issue Categories & Default Routing

| Category | Base Weight | Intrinsic Safety | Default Municipal Department |
| :--- | :---: | :---: | :--- |
| Open Manholes | `24` | `12` | WSSP Peshawar |
| Drainage Problems | `19` | `8` | WSSP Peshawar |
| Water Leakage | `18` | `7` | Water & Sewerage Directorate |
| Damaged Roads | `17` | `8` | TMA Roads & Works |
| Broken Streetlights | `14` | `6` | PESCO Streetlight Wing |
| Garbage Problems | `13` | `5` | Municipal Sanitation Wing |
| Other Infrastructure | `11` | `4` | PDA (Peshawar Dev. Authority) |

*Additional dispatchable unit:* **Rescue 1122 Safety Unit** (7 municipal departments total).

### Monitored Peshawar Neighborhoods (16)

| Neighborhood | Zone | Default Footfall | Neighborhood | Zone | Default Footfall |
| :--- | :--- | :---: | :--- | :--- | :---: |
| Hayatabad Phase 1–3 | West Zone | `HIGH` | Ring Road | Peripheral Belt | `HIGH` |
| Hayatabad Phase 4–7 | West Zone | `MEDIUM` | Gulbahar | East-Central | `MEDIUM` |
| University Town | Central-West | `HIGH` | Tehkal Bala | Central-West | `MEDIUM` |
| Saddar Cantonment | Central Core | `HIGH` | Dalazak Road | North-East | `MEDIUM` |
| Qissa Khwani Bazaar | Old City | `HIGH` | Hashtnagri | Old City | `HIGH` |
| Board Bazaar | West-Central | `HIGH` | Kohat Road | South Corridor | `HIGH` |
| Karkhano Market | West Corridor | `HIGH` | Charsadda Road | North Corridor | `MEDIUM` |
| Warsak Road | North-West | `MEDIUM` | Abdara Road | Central-West | `LOW` |

### Case Workflow Lifecycle

```text
NEW  ──►  UNDER REVIEW  ──►  ASSIGNED  ──►  IN PROGRESS  ──►  RESOLVED
```

---

## Database Schema (`src/db/schema.ts`)

| Table | Key Columns | Indexes / Constraints |
| :--- | :--- | :--- |
| **`reports`** | `id` (PK), `tracking_id` (`SL-PSH-XXXX`, UNIQUE), `title`, `category`, `description`, `neighborhood`, `landmark`, `footfall_level`, `severity`, `priority_score`, `priority_level`, `priority_override`, `priority_reason`, `priority_breakdown` (`jsonb`), `status`, `department`, `reporter_name`, `reporter_contact`, `image_url`, `resolution_notes`, `linked_duplicate_of`, `similar_count`, `is_simulated`, `created_at`, `updated_at`, `resolved_at` | Indexed on `neighborhood`, `category`, `status`, `priority_level`, `is_simulated`, and `created_at`. |
| **`case_history`** | `id` (PK), `report_id` (FK → `reports.id`), `action`, `actor`, `previous_value`, `new_value`, `note`, `created_at` | `ON DELETE CASCADE`; indexed on `report_id`. |
| **`system_meta`** | `key` (PK), `value`, `updated_at` | Tracks idempotent first-run demo initialization (`demo_initialized_v1`). |

---

## REST API Reference

| Method | Endpoint | Description |
| :---: | :--- | :--- |
| `GET` | `/api/health` | PostgreSQL connectivity health check (`{ ok: true }`). |
| `GET` | `/api/dashboard?source=all\|real\|simulated&days=14\|30` | Computes live KPIs, category breakdown, status/priority distribution, top neighborhoods, daily trend series, recent reports, and active critical alerts. |
| `GET` | `/api/intelligence?source=all\|real\|simulated` | Computes the 16-area risk leaderboard, emerging hotspots, Neighborhood × Category heatmap matrix, department workload, and 21-day reporting trend. |
| `GET` | `/api/reports` | Lists and filters reports (`q`, `status`, `priority`, `category`, `neighborhood`, `department`, `source`, `sort`). |
| `POST` | `/api/reports` | Validates and persists a new `REAL` citizen report, runs duplicate detection and 6-factor priority scoring, generates a unique `SL-PSH-XXXX` ID, and logs initial `case_history`. |
| `GET` | `/api/reports/[id]` | Fetches a single report (by numeric ID or `SL-PSH-XXXX`), its full `case_history`, and detected similar reports. |
| `PATCH` | `/api/reports/[id]` | Updates status, department, resolution notes, linked duplicate reference, manual priority override, or triggers `recalculatePriority: true` with automatic audit logging. |
| `DELETE` | `/api/reports/[id]` | Permanently deletes a single report and cascades its `case_history` records. |
| `POST` | `/api/reports/preview-priority` | Live debounced preview returning calculated priority score/breakdown, similar reports, and recommended department prior to submission. |
| `POST` | `/api/reports/check-duplicates` | Runs local NLP + spatial duplicate scan against persisted reports. |
| `GET` | `/api/reports/export` | Streams a filtered, UTF-8 BOM, formula-injection-sanitized `.csv` export (`shehrilens-peshawar-reports-YYYY-MM-DD.csv`). |
| `POST` | `/api/demo/reset` | Accepts `{ "action": "reset" \| "seed" \| "clear" }`. Resets or clears **only** `is_simulated = true` records while preserving all real citizen submissions. |
| `POST` | `/api/upload` | Validates image magic bytes (`JPEG`/`PNG`/`WEBP`, max `5 MB`) and saves locally under `data/uploads/<uuid>.<ext>`. |
| `GET` | `/api/uploads/[filename]` | Safely serves verified uploaded images with strict filename regex and `X-Content-Type-Options: nosniff`. |

---

## Project Structure

```text
├── drizzle.config.json                    # Drizzle Kit PostgreSQL configuration
├── eslint.config.mjs                      # ESLint configuration
├── next.config.ts                         # Next.js configuration
├── package.json                           # Dependencies and npm scripts
├── tsconfig.json                          # TypeScript compiler configuration
├── public/
│   └── images/
│       ├── peshawar-banner.jpg            # Command dashboard twilight banner
│       ├── evidence-manhole.jpg           # Local civic inspection evidence assets
│       ├── evidence-road.jpg
│       ├── evidence-water.jpg
│       ├── evidence-drainage.jpg
│       ├── evidence-streetlight.jpg
│       └── evidence-garbage.jpg
└── src/
    ├── db/
    │   ├── index.ts                       # Pooled PostgreSQL Drizzle client
    │   ├── schema.ts                      # reports, case_history, system_meta tables
    │   └── bootstrap.ts                   # Idempotent table bootstrap, demo seed & safe reset
    ├── lib/
    │   ├── types.ts                       # Shared TypeScript DTOs and domain interfaces
    │   ├── constants.ts                   # Peshawar neighborhoods, categories, departments, author info
    │   ├── priority-engine.ts             # Explainable 6-factor priority scoring engine
    │   ├── duplicate-engine.ts            # Local TF-IDF + Jaccard + bigram duplicate detector
    │   ├── analytics.ts                   # Dashboard KPIs, risk leaderboard, heatmap & hotspots
    │   ├── validation.ts                  # Zod schemas & OWASP CSV formula-injection sanitizer
    │   ├── demo-data.ts                   # 44 realistic simulated Peshawar civic reports
    │   ├── prompt-content.ts              # Official Codex prompts, demo script, Q&A & roadmap
    │   └── utils.ts                       # Serializers, formatting helpers & badge styles
    ├── components/
    │   ├── AppShell.tsx                   # Responsive dark sidebar, mobile drawer & quick ID search
    │   ├── Badges.tsx                     # Priority/Status/Source badges, icons & safe EvidenceImage
    │   ├── SourceSwitcher.tsx             # All / Real Only / Simulated filter segmented control
    │   ├── PriorityBreakdownPanel.tsx     # Interactive 6-factor score visualization & rationale
    │   ├── DashboardClient.tsx            # Command Dashboard charts, KPIs & Demo Mode modal
    │   ├── SmartReportClient.tsx          # Citizen intake form, live preview & confirmation receipt
    │   ├── IntelligenceClient.tsx         # Hotspots, heatmap matrix, leaderboard & department load
    │   ├── CasesClient.tsx                # Searchable, filterable registry & CSV export
    │   ├── CaseDetailClient.tsx           # Case inspector, action console & audit trail timeline
    │   ├── TrackClient.tsx                # Public complaint tracking lookup & stepper
    │   └── SpecClient.tsx                 # Copyable Codex prompt, pitch script & author profile
    └── app/
        ├── layout.tsx                     # Root layout with Inter & JetBrains Mono fonts
        ├── globals.css                    # Executive midnight-navy & teal design system
        ├── page.tsx                       # Command Dashboard (/)
        ├── report/page.tsx                # Smart Report (/report)
        ├── intelligence/page.tsx          # Civic Intelligence (/intelligence)
        ├── cases/page.tsx                 # Case Management Registry (/cases)
        ├── cases/[id]/page.tsx            # Case Inspector (/cases/[id])
        ├── track/page.tsx                 # Complaint Tracker (/track)
        ├── spec/page.tsx                  # Codex Prompt & System Spec (/spec)
        └── api/                           # 11 REST route handlers (14 endpoints) listed above
```

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Framework** | Next.js `16.4.6` (App Router, Server & Client Components, Turbopack) |
| **Language** | TypeScript `5.9.3` |
| **UI & Styling** | React `19.2.6`, Tailwind CSS `4.1.17`, `clsx`, `tailwind-merge`, `lucide-react` |
| **Data Visualization** | Recharts `3.11.3` (responsive area, stacked bar, vertical bar, and donut charts) |
| **Database & ORM** | PostgreSQL (`pg` `8.20.0`) + Drizzle ORM `0.45.2` + Drizzle Kit `0.31.10` |
| **Validation** | Zod `4.6.7` |
| **Typography** | `Inter` (UI) & `JetBrains Mono` (tracking IDs, scores, KPIs) |

---

## Local Setup & Commands

### Prerequisites
- Node.js `20+`
- PostgreSQL `14+`

### 1. Configure Environment
Create a `.env` file in the project root:

```env
DATABASE_URL=postgresql://<username>:<password>@127.0.0.1:5432/app_db
```

### 2. Install Dependencies & Push Schema

```bash
npm install
npx drizzle-kit push
```

> On the first request against an empty database, `ensureDatabaseReady()` (`src/db/bootstrap.ts`) automatically guarantees table existence and seeds the **44 simulated Peshawar reports** (`SL-PSH-1001` through `SL-PSH-1044`) along with their initial `case_history` audit entries.

### 3. Run the Application

```bash
# Development server
npm run dev

# Type checking & linting
npm run typecheck
npm run lint

# Production build & start
npm run build
npm run start
```

---

## Demonstration Dataset & Baseline Metrics

The built-in demonstration dataset (`src/lib/demo-data.ts`) seeds **44 realistic simulated Peshawar complaints** (`SL-PSH-1001` – `SL-PSH-1044`) spanning all 16 neighborhoods and all 7 categories, clearly tagged with `SIMULATED`:

- **Total Reports:** `44` (`4` Critical, `17` High, `31` Pending, `13` Resolved)
- **Baseline Resolution Rate:** `29.5%` (`40.2h` average closure time)
- **Active Emerging Hotspots:** `4` (`Board Bazaar`, `Qissa Khwani Bazaar`, `Saddar Cantonment`, `Hayatabad Phase 1–3`)
- **Audit History Rows:** `119` linked entries across `case_history`
- **Reset Safety:** Clicking **Demo Mode → Reset / Clear** affects only `is_simulated = true` records. Any complaint submitted through `/report` is stored with `is_simulated = false` (`REAL`) and remains preserved.

---

## Live Demonstration Walkthrough (2–3 Minutes)

1. **Submit a Civic Complaint (`/report`)** — Enter an `Open Manholes` issue in `Qissa Khwani Bazaar` near `Kabuli Gate` referencing an uncovered sewer manhole endangering school children (or click **Fill Sample Case**).
2. **Observe Live Duplicate Detection** — Before submitting, review the right-hand panel highlighting `SL-PSH-1001` and `SL-PSH-1002` with similarity percentages, matched keywords, and recommended actions.
3. **Inspect Explainable Priority Scoring** — Review the 6-factor score breakdown, submit the report, and copy the newly issued `SL-PSH-XXXX` tracking ID.
4. **Analyze Civic Intelligence (`/intelligence`)** — Explore emerging hotspots, the composite risk leaderboard, and click any cell in the **Neighborhood × Category Heatmap** to drill down into matching cases.
5. **Assign & Resolve (`/cases/[id]`)** — Assign the newly created `REAL` case to `WSSP Peshawar`, advance its status to `RESOLVED` with field closure notes, and verify the immutable audit trail.
6. **Track Public Status (`/track`)** — Look up the `SL-PSH-XXXX` ID in the citizen tracker to inspect the completed 5-stage stepper.
7. **Export CSV & Verify Safe Demo Reset (`/cases`, `/`)** — Download the formula-sanitized CSV, run **Reset 44 Simulated Peshawar Reports**, and toggle **Real Only** to confirm the real submission remains untouched.

---

## Planned Roadmap

- Role-based access control (RBAC) for department-scoped officer queues and authenticated sessions.
- Multilingual complaint intake (Urdu & Pashto) for broader citizen accessibility across Peshawar.
- Automated SLA escalation warnings for `CRITICAL` hazards left unassigned past 4 hours.
- Optional SMS / WhatsApp notifications triggered by case lifecycle updates.
- Verified municipal GeoJSON boundary overlays once official district GIS shapefiles are supplied.

---

## Author & Ownership

**Muhammad Ishaq (IB Afridi)**  
*Cybersecurity Enthusiast | Python Tool Developer | Full-Stack Developer*  
Peshawar, Pakistan · Saylani Mass IT Training (SMIT)

- **Email:** [ib.afridi.cs@gmail.com](mailto:ib.afridi.cs@gmail.com)
- **Phone:** `+92 333 2149829`
- **Portfolio:** [ib-afridi.netlify.app](https://ib-afridi.netlify.app)
- **GitHub:** [github.com/afridi017](https://github.com/afridi017)
- **LinkedIn:** [linkedin.com/in/ishaqafridi017](https://linkedin.com/in/ishaqafridi017)
