# Prioritized backlog

This is Roost's root backlog and source of truth for delivery priority. Detailed historical product notes remain in `docs/PRODUCT_BACKLOG.md`.

| Priority | Item | Customer / operator value | Status |
| --- | --- | --- | --- |
| P0 | Saved searches / search preferences | Lets guests reuse high-intent searches without rebuilding filters | Completed — PR #53 |
| P0 | Repository standards adoption | Keeps development, documentation, badges, release policy, and validation consistent | Completed — PR #54 |
| P1 | Admin reservation reporting | Gives small operators visibility into volume, status, cancellations, and booking value | Completed — PR #55 |
| P1 | Critical-path automated tests | Reduces regression risk in reservation, auth, search, upload, and host workflows | In progress — reservation, auth, session, saved-search, audit, pricing, logging, listing-upload coverage |
| P1 | Structured observability | Speeds diagnosis while protecting credentials/tokens | Initial secure logging merged — PR #56 |
| P1 | Moderation audit history | Improves accountability for admin actions | Completed — PR #58 |
| P1 | SMB host pilot package | Creates the shortest path to real demand/willingness-to-pay feedback | Pilot-ready baseline complete — CI image smoke + LAN smoke verified |
| P1 | Customer-controlled white-label branding | Lets operators sell and present a cohesive direct-booking experience under their own identity | In progress — settings and images merged; customer communications in review |
| P1 | Select an explicit open-source license | Clarifies reuse/contribution rights and enables an accurate license badge | Blocked — maintainer decision |
| P2 | Account security hardening | Adds optional MFA/recovery/rate-limit/security-event improvements | In progress — login protection + bounded session retention |
| P2 | Host multi-listing workflow polish | Reduces repetitive work for small property managers | Current slice complete — property reservation/calendar filters + listing search/status filters |
| P3 | Payments discovery and state model | Defines safe authorization/capture/refund/webhook behavior before implementation | Backlog |
| P3 | Host economics / payout reporting | Adds revenue reporting only after payment records become authoritative | Blocked by payments |

## Commercialization backlog

**Target customer hypothesis:** independent vacation-rental hosts and property managers with approximately 1–20 properties.

**Pain hypothesis:** reservation coordination, availability management, guest communication, and operational reporting are fragmented across tools or handled manually.

**Value hypothesis:** a simpler direct-booking/host-operations workflow can save coordination time and reduce reservation mistakes without requiring an enterprise PMS.

**Pricing hypothesis to validate:** begin customer interviews around a low monthly SaaS price or managed-hosting fee. No price is considered validated until prospects demonstrate willingness to pay.

**Fastest path to first customer:**

1. Finish admin/operator reporting and critical-path tests.
2. Run the Docker/LAN demo through end-to-end host and guest workflows.
3. Create a short pilot onboarding/runbook.
4. Recruit a small operator for a time-boxed pilot.
5. Measure manual steps saved, defects, missing workflows, and willingness to pay before building payments.

## Completed recent backlog items

- Reservation lifecycle visibility — merged.
- Reservation email notifications — merged.
- Reservation status filters — merged.
- Consolidated reservation detail — merged.
- Host calendar overview — merged in PR #50.
- First-party listing photo uploads — merged in PR #51.
- Review sorting/pagination and host responses — merged in PR #52.
- Saved searches — merged in PR #53.
- Repository standards adoption — merged in PR #54.
- Admin reservation reporting and initial test suite — merged in PR #55.
- Structured/redacted logging security fix — merged in PR #56.
- Moderation audit history — merged in PR #58.
- Docker/local artifact hygiene — merged in PR #59.
- Pinned container Yarn/OpenSSL tooling — merged in PR #60.
- Reservation lifecycle/access test coverage — merged in PR #61.
- Saved-search normalization/scoping test coverage — merged in PR #62.
- Corrected container Yarn pinning — merged in PR #63.
- Database-backed application/container health monitoring — merged in PR #64.
- SMB pilot runbook and smoke tooling — merged in PR #65.
- Production Docker image CI smoke validation — complete.
- LAN pilot smoke validation at `http://192.168.0.155:8031` — complete.

## White-label implementation

- Installation-wide database-backed business name, tagline and primary color, admin editor and shared shell — merged #77.
- Next: logo/favicon uploads, remaining page copy, email branding, reporting and alternate-brand end-to-end tests.

## Brand asset delivery

- Business name, tagline, primary color and shared shell — merged #77.
- Database-backed PNG logo/favicon upload, preview, removal and shared rendering — merged #78.
- Customer-branded transactional email and authentication/account controls — in review.
- Next: remaining application theme, sender configuration, reports and alternate-brand deployment verification.

## Email configuration

- Customer-branded transactional content — merged #79.
- Admin-managed sender name, address and reply-to — in review.
- Next: secure database-backed SMTP transport configuration and explicit-recipient test delivery; retain legacy deployment fallback.

## SMTP transport

- Customer email identity — merged #80.
- Admin SMTP transport override, AES-256-GCM encryption, mandatory TLS and legacy fallback — in review.
- Next: explicit-recipient test email, connection verification and network egress restrictions for hosted installations.

## Current reliability work

- Reservation transition concurrency guard and regression tests — merged #74.
- PostgreSQL integration test for simultaneous host decisions — implemented, CI verification pending.

## Prioritization rules

- Broken builds, failed CI, migration failures, security regressions, and unusable test deployments outrank feature work.
- Prefer thin vertical slices that can be deployed and demonstrated.
- Defer features that do not materially improve customer value, reliability, commercialization, or product-market-fit learning.
- Never claim market validation, revenue, customer demand, or willingness to pay without evidence.
