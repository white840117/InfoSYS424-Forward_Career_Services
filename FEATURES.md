# Built features: FCS University CRM prototype (Sprint 2)

Copy of README Section 5.1, with where each feature appears in the prototype.
Categories are team assumptions about how each feature would be delivered in the University CRM.

| ID | Feature | Category | Traces to | Where in the prototype |
|---|---|---|---|---|
| R1 | Employer record: contacts, aliases, relationship owner, **Relationship status** (Active / Dormant) and **Recruiting stage** as separate picklists | Configuration | M1 FR, BR (status split), NFR (controlled values) | Employers; Employer record |
| R2 | Activity timeline per employer (calls, tasks, events) in one view | Configuration | M1 FR (unified history) | Employer record; Events (same records) |
| R3 | Advising cases and private notes visible only to the assigned or backup advisor; locked placeholder for everyone else | Configuration (record-level access) | M1 BR, Client Update 1, Client Update 3, M2 Decision Log | Student Notes; Jordan Lee case; Settings → Roles and access |
| R4 | Duplicate detection (basic name/contact match, or flagged by staff) creates a merge review case routed to the Employer Relations Manager, who approves or rejects | Configuration (workflow) | M1 FR. Manager as decider is a team assumption (M2 Decision Log) | Duplicate review; Settings → Import preview |
| R5 | Merge history: who flagged, who decided, when, outcome | Configuration (change history) | M1 FR (audit trail) | Duplicate review → Merge history |
| R6 | Director engagement report: aggregate, de-identified counts only | Configuration (reports) + Integration (event and advising data) | M1 FR, BR (cross-domain reports aggregate or de-identified). Metrics: OPEN ITEM | Engagement report (shows "Metrics pending team decision") |
| R7 | Spreadsheet import preview: the case packet sample spreadsheet rows and the canonical records they become | Configuration (one-time import) | Client Update 3, case packet | Settings → Import preview |
| R8 | Simulated university sign-in (role switcher) | Integration | M1 FR (university login) | Top bar, every page |
| R9 | Employer tasks and advising follow-ups with due date, status, and reminder | Configuration (workflow) | Case packet (Amanda: manageable follow-up), M2 Decision Log | Tasks and follow-ups; Employer record; Student Notes → Jordan Lee |
| R10 | "Active employer" rule panel: the proposed rule, its version, and status "Pending Director approval" | Customization (or a governance process outside the CRM) | M1 BR, Client Update 1 | Settings → Business rules |
| R11 | Integrations panel: University Login Service, University Student System, Event Platform, each marked "Not connected" with its open question | Integration | Client Update 2, M2 context diagram | Settings → Integrations |

## Changes after team feedback (Sprint 2 review)

| Change | Category | Where |
|---|---|---|
| Sidebar shows only the modules the signed-in role can open, always in one fixed order (Employers, Events, Student Notes, Duplicate review, Tasks and follow-ups, Engagement report, Settings). Each role lands on its main module: staff and manager → Employers, advisors → Student Notes, Director → Engagement report, University IT → Settings | Configuration (role-based access) | Every page |
| Removed the duplicate "Workspace / Career Services" heading from the sidebar | (layout only) | Sidebar |
| "Cases" split into **Student Notes** (R3, advising cases only) and **Duplicate review** (R4 merge review cases + R5 merge history) | (reorganization of R3, R4, R5) | Student Notes; Duplicate review |
| **Add note** on an advising case: the assigned or backup advisor can add a session note with an optional follow-up and due date. Saved for the browser session only | Configuration (part of R3; follow-up feeds R9) | Student Notes → Jordan Lee |
| **Settings** area at the bottom of the sidebar, with sub-tabs: About this mock-up (former Overview), Roles and access, Settings access, Import preview (R7, moved from the sidebar), Business rules (R10), Integrations (R11) | (reorganization) | Settings |
| **A1 Settings access**: University IT and Administrator always see Settings; they can grant it to other roles | Configuration (role-based access) | Settings → Settings access |
| Two **demo roles** added to the sign-in switcher: *University IT (demo role)*, sees only Settings; *Administrator (demo role)*, sees every module but contents still follow the access matrix (view only, advising notes locked). Both are labeled as demo roles, not confirmed university roles | Integration (part of R8) | Top bar |

## Notes on the build

- **R6** is shown as two blocks so each carries exactly one badge: "Engagement report" (Configuration) and "Report data sources" (Integration).
- **Roles:** a sixth demo role, *Career Advisor (not assigned)*, sample user "Other advisor (sample)", was added (team decision) so the locked placeholder for Jordan Lee's notes can be demonstrated for an advisor who is neither assigned nor backup.
- **Merge reviews:** the two Sprint 1 merges (MR-0001 Acme, MR-0002 Northstar) appear in merge history as already approved. Decision dates are not in the sample data and are labeled "sample date". New flags and decisions made during a demo last only for the browser session and do not change the records.
- **Sample placeholders:** task and follow-up due dates and reminders are labeled "(sample)", as the README asks.
- Not built (README 5.2 / 5.3): alias search, hiding the Student Notes menu, advisor employer summary, note-open log, fuzzy matching, automatic alias on merge, automatic reassignment to the backup advisor, any backend or real branding.

## Fixes before submission

| Fix | Where |
|---|---|
| ⓘ button next to the role switcher explains that Settings is visible to the University IT and Administrator demo roles, with a "Switch to Administrator" button. Opens on click or keyboard focus, closes with Esc or an outside click | Top bar, every page |
| Repo renamed to `InfoSYS424-Forward_Career_Services`: Vite `base`, README and git remote updated. Live site: https://white840117.github.io/InfoSYS424-Forward_Career_Services/ (the old "Foward" URL no longer works) | vite.config.ts; README.md |
| Access matrix gains a "Spreadsheet import (R7)" row: University IT and Administrator run the import, the Employer Relations Manager reviews the result, all other roles have none. The manager can open Settings → Import preview from Duplicate review without other Settings access; other roles see a locked placeholder. Import roles are a team assumption | Settings → Roles and access; Settings → Import preview; Duplicate review |
| Employers without timeline activity show their latest "Last Activity" from the case packet spreadsheet (Northstar Bank Sep 7, BrightPath Jul 15), labeled "From spreadsheet import". No year, activity type or timeline entry is added. Import preview section 3 shows the same values (Acme Sep 4) | Employers; Settings → Import preview |

## Milestone 3 additions

Added to demonstrate the recommended direction (configure the university's CRM, with integration and data governance). The prototype is presented around one workflow: the shared employer spreadsheet becomes one governed employer record, reviewed by the Employer Relations Manager and reported to the Director; advising-note protection is shown as a guardrail. Every number on the new screens is counted from the sample data; nothing new is invented.

| ID | Feature | Category | Traces to | Where in the prototype |
|---|---|---|---|---|
| R12 | Director dashboard: engagement metrics, active employer rule check, data-quality flags, readiness of the CRM recommendation. Director's landing page | Configuration (rule check block: Customization; event and advising totals: Integration) | M1 FR (reports without manual cleanup); Sprint 2 Review (Thomas) | Director dashboard |
| R13 | Spreadsheet retirement plan: where each column lives, cutover steps, what staff stop doing | Configuration | Client Update 3; M3 evaluation matrix (reduction of parallel manual tracking) | Settings → Import preview |
| R14 | Note access log: who opened, added to, or was blocked from an advising case, and when. Holds no note content | Configuration | M1 NFR (log who accessed advising notes); M3 matrix (protection of private advising notes) | Student Notes → case; Settings → Note access log |

Changes to existing features:

| Change | Where |
|---|---|
| R1: search employers by name, alias or contact, with "Matched by alias" (Sprint 2 Review, Priya) | Employers |
| R6: the report shows engagement metric counts instead of "Metrics pending" | Engagement report |
| R10: the Director can approve version 1 (session only); Business rules shows version history. Approval does not change recorded statuses | Director dashboard; Settings → Business rules |
| Requirements trace page lists R1–R14 and A1 with delivery type, trace and a link to each screen (data in `src/data/features.json`) | Settings → Requirements trace |
| Access matrix gains rows for the Director dashboard and the note access log | Settings → Roles and access |
| Prototype scope and six-step demo path (each step switches role and opens the screen), following the M3 instruction to keep the prototype focused | Settings → About this mock-up |
| Employers shows which active employer rule version Relationship status follows, and whether it is approved | Employers |

Notes:

- **Moved from README 5.2 at the team's request for M3:** alias search and the note access log.
- **Still not built:** advisor employer summary, fuzzy matching, automatic alias on merge, and automatic reassignment to the backup advisor. Since M4 the backup advisor also gets follow-up reminders, but the follow-up stays assigned to the assigned advisor.
- **Rule check:** Northstar Bank and BrightPath show "Needs review" because their last activity came from the spreadsheet without a year.
- **Session only:** rule approval and log entries last for the browser session.

## M4 updates

Built from `M4_UPDATE_SPEC.md`. README Section 2, rule 6 was relaxed for the merge review examples only: the new employers and cases are labeled "Sample (team-created)" and use `.example` email addresses.

| Change | Category | Trace | Where |
|---|---|---|---|
| Two sample employers (team-created): **Northstar Bank N.A.** (Lisa Kim, owner Employer-relations staff member, Active, Event partner; likely duplicate of Northstar Bank) and **Acme Logistics LLC** (Daniel Ortiz, owner Priya Shah, Active, Recruiting; a different organization from Acme Analytics Inc.). No timeline activity. Hidden from Import preview, which shows only records that came from spreadsheet rows | Configuration (part of R1) | Req #2; Sprint 2 Review | Employers; Employer record; Director dashboard |
| **MR-0003** (pending): Northstar Bank / Northstar Bank N.A., flagged by the system on a name and contact match. The Manager can approve or reject it. Approving merges the records: Northstar Bank keeps its owner, status and stage, gains "Northstar Bank N.A." as an alias and any contact it does not already have (Lisa Kim stays once), and Northstar Bank N.A. leaves the employer list. Session only, like other merges | Configuration (workflow, R4) | Req #2; Sprint 2 Review | Duplicate review |
| **MR-0004** (rejected): Acme Analytics Inc. / Acme Logistics LLC, decided by Priya Shah. Merge history shows the reason: different organizations (different contact and email domain) | Configuration (change history, R5) | Req #2; Sprint 2 Review | Duplicate review → Merge history |
| Advising follow-ups show who gets the reminder: the assigned and the backup advisor. The backup advisor sees Jordan Lee's follow-up labeled "Backup advisor". It stays assigned to Amanda Brooks (no automatic reassignment). Other roles still see a locked placeholder | Configuration (workflow, R9). Team assumption | Req #11; Sprint 2 Review | Tasks and follow-ups; Student Notes → Jordan Lee |
| Manager team task list: the Employer Relations Manager sees every employer task across staff with owner, due date, status and reminder, and a filter by owner. Employer tasks only, no advising follow-ups. The sample has one task, so the filter lists one owner | Configuration (workflow, R9) | Req #11; Sprint 2 Review | Tasks and follow-ups (as Employer Relations Manager) |
| Demo path shortened to 4 steps plus a guardrail: Import preview (Administrator), Duplicate review (Manager), Employers search "North Star" (Staff), Director dashboard (Director); guardrail: Jordan Lee's notes as the not-assigned advisor. Each step still switches role and opens the screen | (presentation) | M4 final presentation | Settings → About this mock-up |
| Retirement plan step added before archiving: review the spreadsheet and remove student information (the "Student Notes?" column); the archive is read-only with limited access. The archive step is now step 4 | Configuration (R13) | M4 architecture diagram (security control) | Settings → Import preview |
| **Show feature IDs** switch in the top bar, off on every page load (memory only). When off, feature IDs are hidden everywhere except Settings → Requirements trace. Category badges always show | (presentation only, not in the Requirements trace) | M4 final presentation | Top bar, every page |

Count changes from the two sample employers (team-approved):

| Where | Before | After |
|---|---|---|
| Director dashboard and Engagement report: Active employers | 2 of 3 | 4 of 5 |
| Director dashboard: Employers at events | 1 of 3 | 1 of 5 |
| Employers list count | 3 employers | 5 employers |
| Active employer rule check rows | 3 (1 Matches, 2 Needs review) | 5 (1 Matches, 2 Needs review, 2 Differs: the sample employers are recorded Active with no activity, so the rule gives Dormant) |
| Data-quality flags | 4 | 7 (+2 rule "Differs" flags for the sample employers, +1 "1 possible duplicate waiting for a decision"; the duplicate flag goes away once MR-0003 is decided) |

Unchanged: employer activities in the last 12 months (3), open employer tasks (1), advising cases (1), advising notes (1, 1 open follow-up), features by delivery type, and BrightPath.

### After M4: banner removed

| Change | Category | Trace | Where |
|---|---|---|---|
| Removed the "Reference mock-up, not the real product" banner from the top of every page, at the team's request, so the prototype looks like a real site. The course (Milestones 3 and 4) asks only that assumptions are clearly labeled; every feature still carries its category badge, and Settings → About this mock-up still explains how to read the badges. README rule 3 and its checklist line are updated | (layout only) | Team decision | Every page |

### After M4: Northstar Bank timeline (sample, team-created)

At the team's request, Northstar Bank gets timeline activity so the demo and UAT-05 can show its full history. README Section 2, rule 6 is relaxed for these records only: each is labeled "Sample (team-created)" wherever it appears. Dates follow the case packet spreadsheet rows for Northstar (Sep 1 with L. Kim; Sep 7, Event, with Lisa Kim); the year 2026 is a team assumption.

| Change | Category | Trace | Where |
|---|---|---|---|
| Outreach, Sep 1, 2026: introductory call with Lisa Kim, logged by Priya Shah | Configuration (R2) | Case packet spreadsheet row 3; team sample | Northstar Bank record |
| Employer event, Sep 7, 2026: Fall Career Fair, attended, representative Lisa Kim, source Event platform | Configuration (R2) + Integration (event data) | Case packet spreadsheet row 5; team sample | Northstar Bank record; Events |
| Task: send career fair follow-up to Lisa Kim, Priya Shah, due Dec 15, 2026 (sample date), reminder 1 day before | Configuration (workflow, R9) | Team sample | Northstar Bank record; Tasks and follow-ups |
| Activity counts on the tiles now use plurals ("2 employer events") | (wording) | | Director dashboard; Engagement report |

Count changes (before → after):

| Where | Before | After |
|---|---|---|
| Employer activities, last 12 months | 3 (1 recruiting call · 1 employer event · 1 outreach) | 5 (1 recruiting call · 2 employer events · 2 outreaches) |
| Open employer tasks | 1 | 2 |
| Employers at events | 1 of 5 (1 event participation record) | 2 of 5 (2 event participation records) |
| Rule check, Northstar Bank | Cannot evaluate / Needs review (Sep 7 from the spreadsheet, no year) | Active / Matches (Sep 7, 2026 on the timeline) |
| Data-quality flags | 7 | 6 (the Northstar "Needs review" flag is gone; 5 after MR-0003 is decided) |
| Manager team task list | 1 task | 2 tasks, both Priya Shah (the owner filter still lists one owner) |
| Events page | 1 event | 2 events |

Unchanged: Active employers 4 of 5, advising totals, BrightPath.

### After M4: metrics note removed

| Change | Category | Trace | Where |
|---|---|---|---|
| Removed the 'candidate metrics, not confirmed by the Director' note; the team treats the metrics as confirmed. | (wording) | Team decision | Engagement report; Director dashboard |

### After M4: clean CRM view

- The "Show feature IDs" switch is now **Show project notes**, off on every page load. Off (default) is a clean CRM view: no feature IDs, category badges, feature descriptions, sample tags, project pages (About this mock-up, Requirements trace, readiness card) or session/sample wording. On shows everything as before.
- **Advisor assignment** (Director only, new sidebar page): set or change each advising case's assigned and backup advisor, with an assignment history (session only). Student name only, no notes. Case access, reminders and the note access log follow the current assignment. Access matrix gains an "Advisor assignment" row; the Director still has no access to advising cases and notes. Trace entry A2.
- **Log activity** on the employer record (Employer-Relations Staff and Manager only): Recruiting call, Outreach or Meeting with a date (no future dates), title and optional summary. It goes on the timeline and updates Last engagement, the activities tile and the rule check (session only). Employer events still come only from the Event Platform, and logging never changes recorded Relationship status.
