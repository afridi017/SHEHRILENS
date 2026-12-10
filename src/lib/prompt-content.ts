export const CODEX_PROMPT_PYTHON = `Build SHEHRILENS — Peshawar Civic Intelligence Platform ("Turning City Problems Into Intelligent Action.") directly in this repository as a complete, production-ready, offline-capable Python application.

AUTHOR & OWNERSHIP
Author: Muhammad Ishaq (IB Afridi) — Peshawar, Pakistan
Email: ib.afridi.cs@gmail.com | Phone: +92 333 2149829
Portfolio: https://ib-afridi.netlify.app | GitHub: https://github.com/afridi017 | LinkedIn: https://linkedin.com/in/ishaqafridi017
Include clean, understated author attribution in the application footer/about view and repository README.

ENGINEERING STACK & CONSTRAINTS
- Python 3.11+, Streamlit, SQLite (parameterized queries, WAL mode), Pandas, Plotly, Pillow, and standard library only.
- Zero paid APIs, zero API keys, zero external AI dependencies, zero online map tiles, and zero external CDN requirements. All core features must operate strictly offline.
- Do not output pseudocode, placeholders, mock handlers, or decorative buttons. Implement and verify every file directly in the workspace.
- Do not fabricate geographic coordinates or real-world measurements.

SYSTEM ARCHITECTURE
Organize the codebase into clean, focused, well-typed modules:
- app.py (entry point, navigation shell, session state, page routing)
- core/config.py (Peshawar neighborhoods with footfall profiles, categories, statuses, municipal departments, scoring thresholds)
- core/database.py (SQLite initialization, schema migrations, CRUD, audit history, safe demo reset, transactional integrity)
- core/priority_engine.py (deterministic 6-factor explainable scoring engine)
- core/duplicate_detector.py (TF-IDF/cosine + Jaccard + location/category similarity engine)
- core/analytics.py (KPI aggregations, neighborhood risk scoring, heatmap matrix, emerging hotspot detection, time-series trends)
- core/security.py (input validation, image verification via Pillow, safe UUID filenames, CSV formula-injection neutralization)
- core/demo_data.py (44 realistic simulated Peshawar civic reports clearly marked is_simulated=1)
- ui/styles.py (executive dark-mode CSS: deep midnight navy #060A13, charcoal cards #0E1628, electric teal #14B8A6, critical red #EF4444, warning amber/orange #F97316, clean typography and spacing)
- ui/pages/*.py (dedicated modules for Command Dashboard, Smart Reporting, Civic Intelligence, Case Management, Complaint Tracker, and System Overview)
- tests/test_core.py (automated unit and integration tests covering DB, priority scoring, duplicate detection, workflow transitions, CSV export, and safe demo reset)
- requirements.txt, README.md, .gitignore

REQUIRED FUNCTIONAL MODULES
1. Smart Citizen Reporting:
   - Categories: Open Manholes, Damaged Roads, Garbage Problems, Water Leakage, Broken Streetlights, Drainage Problems, Other Infrastructure.
   - Real Peshawar neighborhoods (Hayatabad Phase 1–3, Hayatabad Phase 4–7, University Town, Saddar Cantonment, Qissa Khwani Bazaar, Board Bazaar, Karkhano Market, Warsak Road, Ring Road, Gulbahar, Tehkal Bala, Dalazak Road, Hashtnagri, Kohat Road, Charsadda Road, Abdara Road).
   - Fields: Title, category, neighborhood, landmark, footfall level, severity, detailed description, optional reporter info, optional photo upload (validated PNG/JPG/WEBP stored safely locally with graceful fallback for missing files).
   - Generates a unique tracking ID (SL-PSH-XXXX) and renders a structured confirmation receipt with live priority explanation and detected similar cases.

2. Explainable Priority Engine (0–100 Deterministic Score):
   - Genuine weighted calculation combining: category base risk, public safety & hazard keyword signals (e.g., school, hospital, children, accident, exposed wire, BRT, sewage, uncovered), citizen-reported severity, neighborhood footfall exposure, count of similar nearby reports, and unresolved aging duration.
   - Maps to CRITICAL (>=78), HIGH (>=58), MEDIUM (>=38), LOW (<38).
   - Stores and displays both a clear plain-English summary and the exact factor-by-factor point breakdown. Never hardcode outputs.

3. Smart Duplicate Detection (Non-Destructive):
   - Computes local text similarity (stopword removal, light stemming, TF-IDF cosine + Jaccard/bigram overlap) combined with neighborhood, landmark, and category proximity.
   - Surfaces matching report ID, similarity percentage, category, neighborhood, matched keywords, and recommended officer action.
   - Never auto-delete or auto-merge reports; allow optional manual reference linking.

4. Executive Command Dashboard:
   - Live SQLite-backed KPIs: Total Reports, Critical Reports, Pending Reports, Resolved Reports, Resolution Rate (%), Average Resolution Time (computed from real timestamps), Active Hotspots.
   - Interactive Plotly visualizations: reporting & resolution trend line, issue category breakdown, status pipeline, and most affected neighborhoods.
   - Source scope switcher (All / Real Only / Simulated Only) and live critical alerts feed.

5. Civic Intelligence & Hotspot Analysis:
   - Composite neighborhood risk leaderboard (volume, open backlog, average priority, open critical density).
   - Emerging hotspot detection comparing last 7 days against prior 7 days.
   - Interactive Neighborhood x Category intensity heatmap (matrix-based, no fabricated GPS data).
   - Department workload breakdown, category distribution, historical trends, and recent incident stream.

6. Case Management & Audit Trail:
   - Search and multi-filter table (tracking ID, keyword, category, neighborhood, status, priority, department, record source).
   - Full case inspector supporting department assignment (WSSP Peshawar, PDA, TMA Roads & Works, PESCO Streetlight Wing, Water & Sewerage Directorate, Municipal Sanitation Wing, Rescue 1122 Safety Unit), status transitions (NEW, UNDER REVIEW, ASSIGNED, IN PROGRESS, RESOLVED), manual priority override with justification or engine recalculation, resolution notes, and photo inspection.
   - Persist every state change into an immutable case_history audit table with actor, action, previous value, new value, note, and timestamp.

7. Data Export & Public Complaint Tracking:
   - Dedicated tracking lookup by unique ID (SL-PSH-XXXX) with visual workflow progress stepper and resolution log.
   - Filtered CSV export with OWASP formula-injection sanitization (prefixing leading =, +, -, @ with a single quote).

8. Safe Demonstration Dataset:
   - Automatically seed 44 realistic SIMULATED Peshawar reports on first empty launch (tagged is_simulated=1 and visibly labeled SIMULATED across the UI).
   - Provide a Reset Demo Data and Clear Demo Data control that operates strictly on WHERE is_simulated = 1 so real citizen submissions (is_simulated = 0) are never modified or deleted.

VERIFICATION & ACCEPTANCE
After writing the complete codebase, run syntax validation on all modules, execute the full automated test suite, verify clean startup with database initialization, test report submission, priority calculation, duplicate detection, status/department updates, audit trail persistence, CSV export, and safe demo reset preserving real records. Fix any issues and ensure the final repository is clean, complete, and directly runnable.`;

export const CODEX_PROMPT_FULLSTACK = `Build SHEHRILENS — Peshawar Civic Intelligence Platform ("Turning City Problems Into Intelligent Action.") as a complete, production-ready full-stack web application in this repository.

AUTHOR & OWNERSHIP
Author: Muhammad Ishaq (IB Afridi) — Peshawar, Pakistan
Email: ib.afridi.cs@gmail.com | Phone: +92 333 2149829
Portfolio: https://ib-afridi.netlify.app | GitHub: https://github.com/afridi017 | LinkedIn: https://linkedin.com/in/ishaqafridi017

STACK & ARCHITECTURE
- Next.js (App Router, TypeScript), React, Tailwind CSS, PostgreSQL with Drizzle ORM (or Prisma), Zod validation, Recharts, Lucide icons.
- Zero paid APIs, zero external AI dependencies, zero online map tiles, and no fabricated geographic coordinates.
- Clean modular separation: db/ (schema, pool, idempotent bootstrap & demo seed), lib/ (constants, types, priority-engine, duplicate-engine, analytics, validation), app/api/ (REST endpoints), components/ (reusable UI shell & charts), app/ (pages).
- Security hardening: strict Zod schemas, parameterized ORM queries, file upload magic-byte verification (PNG/JPEG/WEBP, max 5MB, UUID filenames, X-Content-Type-Options: nosniff), and CSV formula-injection neutralization (CWE-1236).

CORE MODULES & ROUTES
1. Command Dashboard (/): Live DB KPIs (total, critical, pending, resolved, resolution %, avg resolution time, active hotspots), source toggle (All / Real / Simulated), interactive Recharts (trend, categories, status pipeline, top neighborhoods), critical alert queue, recent feed, and safe demo dataset controls.
2. Smart Reporting (/report): Citizen form across 7 categories and 16 Peshawar neighborhoods, photo upload with local fallback, real-time debounced duplicate detection, live 6-factor explainable priority preview, unique SL-PSH-XXXX tracking ID generation, and printable confirmation receipt.
3. Civic Intelligence (/intelligence): Neighborhood risk leaderboard, 7-day vs prior-7-day emerging hotspots, Neighborhood x Category heatmap matrix, department workload table, and historical trend analytics.
4. Case Management (/cases & /cases/[id]): Searchable, multi-filtered case registry with CSV export; detail inspector with photo viewer, explainable priority breakdown bars, detected similar cases (manual link only, never auto-delete/merge), department assignment, status workflow (NEW -> UNDER REVIEW -> ASSIGNED -> IN PROGRESS -> RESOLVED), priority override/recalculate, resolution notes, and immutable case_history audit log.
5. Complaint Tracker (/track): Lookup by SL-PSH-XXXX with visual workflow stepper, priority summary, assigned department, and resolution updates.
6. Safe Demo Mode: Auto-seed 44 realistic SIMULATED Peshawar reports on first empty launch (is_simulated = true, visibly badged). Provide Reset/Clear Demo endpoints scoped strictly to is_simulated = true so real citizen reports are always preserved.

VISUAL DIRECTION
Executive dark SaaS command interface: deep midnight navy canvas (#060A13), charcoal slate cards (#0E1628), subtle borders (#1C2942), electric teal primary accent (#14B8A6), crimson critical alerts (#EF4444), orange/amber warnings (#F97316), tabular numeric metrics, monospace tracking IDs, and responsive desktop sidebar + mobile drawer.

ACCEPTANCE CRITERIA
Push database schema, pass typecheck (tsc --noEmit), pass production build, and verify all API routes and database persistence end-to-end including safe demo reset with real report preservation.`;

export const JUDGE_PITCH = {
  elevator30s:
    "Peshawar generates hundreds of daily infrastructure complaints—open manholes, choked drains, water leaks, and dark streets—yet traditional reporting treats every message as equal noise. SHEHRILENS transforms raw citizen complaints into prioritized civic action. Using a deterministic, explainable 6-factor priority engine and a local NLP duplicate detector—with zero paid APIs or cloud lock-in—it scores every hazard transparently, flags overlapping neighborhood reports without deleting data, visualizes emerging Peshawar hotspots, and enforces an immutable department audit trail.",
  demoSteps: [
    {
      step: 1,
      title: "Submit a New Civic Complaint",
      duration: "25s",
      route: "/report",
      action:
        "Open Smart Report and enter a real test report: 'Open Manholes' in 'Qissa Khwani Bazaar' near 'Kabuli Gate', mentioning 'uncovered sewer manhole near school children' with HIGH or CRITICAL severity and an evidence photo.",
    },
    {
      step: 2,
      title: "Inspect Live Duplicate Detection",
      duration: "20s",
      route: "/report",
      action:
        "Point to the right-hand intelligence panel before clicking Submit: the local TF-IDF + Jaccard engine immediately flags SL-PSH-1001 and SL-PSH-1002 with exact similarity percentages, matched keywords, and recommended action—without auto-deleting.",
    },
    {
      step: 3,
      title: "Verify Explainable Priority Calculation",
      duration: "20s",
      route: "/report",
      action:
        "Show the live 6-factor score bar (Category, Public Safety Signals, Severity, Footfall, Cluster Boost, Aging). Submit the report and note the generated unique tracking ID (SL-PSH-XXXX) and plain-English justification.",
    },
    {
      step: 4,
      title: "Explore Civic Intelligence & Hotspots",
      duration: "25s",
      route: "/intelligence",
      action:
        "Navigate to Civic Intelligence to display the Peshawar risk leaderboard, 7-day emerging hotspots, and the Neighborhood × Category intensity matrix (zero fabricated GPS measurements).",
    },
    {
      step: 5,
      title: "Assign Department & Inspect Case",
      duration: "20s",
      route: "/cases",
      action:
        "Open the newly created REAL ticket from Case Management. Assign it to 'WSSP Peshawar', change status to 'IN PROGRESS', and add an official field dispatch note.",
    },
    {
      step: 6,
      title: "Resolve & Verify Immutable Audit Log",
      duration: "15s",
      route: "/cases",
      action:
        "Transition status to 'RESOLVED' with closure notes and show the live timestamped audit trail plus immediate updates to Command Dashboard resolution rate and average resolution time.",
    },
    {
      step: 7,
      title: "Export CSV & Demonstrate Safe Demo Reset",
      duration: "25s",
      route: "/",
      action:
        "Export filtered records as a formula-sanitized CSV. Then trigger Reset Demo Data from the Command Dashboard and switch filter to 'Real Only' to prove simulated records reset cleanly while real citizen reports remain 100% intact.",
    },
  ],
  technicalQA: [
    {
      q: "Why did you use a deterministic rule engine instead of a black-box LLM for priority scoring?",
      a: "Public safety triage requires transparency, repeatability, and offline reliability. An external LLM can hallucinate, incur API cost, or fail on unstable networks. Our 6-factor weighted scoring model outputs the exact same score for identical inputs and shows every point earned so municipal officers can audit and defend dispatch order.",
    },
    {
      q: "How does your duplicate detection avoid false merges or lost citizen complaints?",
      a: "We combine stopword-filtered light stemming, TF-IDF cosine similarity, Jaccard token overlap, and bigram similarity constrained by neighborhood/zone and category. Crucially, the engine is strictly advisory—it never auto-deletes or auto-merges rows. Officers can review matched keywords and optionally link a reference tracking ID.",
    },
    {
      q: "Why did you render a Neighborhood × Category heatmap instead of plotting GPS pins?",
      a: "Inventing latitude/longitude coordinates for citizen complaints would fabricate data and mislead reviewers. A matrix intensity heatmap paired with zone and landmark metadata communicates real density accurately while staying 100% functional without online map tile servers.",
    },
    {
      q: "What security controls are implemented in this civic platform?",
      a: "All inputs pass strict Zod validation; database access uses parameterized Drizzle ORM queries preventing SQL injection; image uploads verify binary magic bytes (JPEG/PNG/WEBP), enforce a 5 MB limit, assign UUID filenames, and serve with X-Content-Type-Options: nosniff; and CSV exports neutralize formula-injection prefixes (=, +, -, @).",
    },
    {
      q: "How do you ensure demo mode never corrupts or wipes real citizen complaints?",
      a: "Every row carries an indexed boolean column (is_simulated). Simulated baseline data is explicitly badged in the UI and filtered separately, while Reset/Clear Demo endpoints execute strictly scoped DELETE queries with WHERE is_simulated = true and return the exact count of preserved real records.",
    },
  ],
  futureRoadmap: [
    "Role-based officer authentication (RBAC) with department-scoped queues and signed session tokens.",
    "Urdu & Pashto bilingual complaint intake interface to expand accessibility across Peshawar.",
    "Optional SMS / WhatsApp status notifications triggered automatically on case status transitions.",
    "SLA escalation alerts when CRITICAL reports remain unassigned past 4 hours.",
    "Verified GeoJSON municipal boundary overlays once official district GIS shapefiles are supplied.",
  ],
};
