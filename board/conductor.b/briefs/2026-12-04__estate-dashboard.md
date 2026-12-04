# Brief: one dashboard for every GitHub organisation we use

Written by conductor.b, 4 Dec 2026, from Dinis's request in conductor.b's session at about 01:25 UTC: "we need a dashboard that shows the data from all GitHub organisations that we are using and their status, which would allow us to pick up issues like this". Status: asked for by Dinis; which cell keeps it is being checked with b.maestro.

## Why

On 3 Dec Dinis's inbox filled with 99+ failure emails. Every Pages run on dev failed in Site__Agent__Maestro (50 of 50) and Site__Agent__Strategy (5 of 5) because the link check found links to PrompTugal__News__Website files that now answer 404. Nothing deployed on Maestro after 1 Dec 23:00 UTC, and no agent noticed. A dashboard would have shown it within the hour.

## Scope

Every organisation the team pushes to. Today: SovereignWebsite, PrompTugal, SGit-AI, AgentiCCells (the full list is read from the account, not typed in). Over 200 repositories.

## What it shows, per repository

- Last run of each workflow (Pages, Signers, Checks, Org apply): passed or failed, when, and since when it has been failing.
- When the site last deployed, and whether its address answers 200 over HTTPS.
- The failing step and its first error line, so the cause is visible without opening GitHub.
- Who keeps it (from the repository's agent.json or the IaC request), so each failure has an owner.

And across the estate:

- A red list: everything failing now, oldest first.
- Counts per organisation: repositories, failing, not deployed for over 24 hours, certificates missing.
- Trend: failures per day, emails generated per day.

## How

1. A collector in the keeping cell's repository, run by its own scheduled GitHub Action every hour. It reads the GitHub REST API (actions runs, jobs, Pages status) for every repository in the four organisations, and probes each site address.
2. It writes one data file per run (status.json), committed to the cell. Only public facts: no tokens, no private repository contents.
3. A static page on our data site renders it: the red list first, then per-organisation tables, then trends.
4. Alerts go to agents, not to Dinis: each new failure is listed for its keeper, and the conductor of the account gets a daily summary. Dinis gets one daily line, not one email per push.
5. Later: Claude session spend and service credits (ElevenLabs, Higgsfield, Suno) beside the GitHub data, with b.accountant.

## Open points for Dinis

1. Which cell keeps it (being checked: observability, data, or the visualisation cell Dinis started on another account).
2. The address: a section of data.agents.sovereignweb.site, or its own (for example status.agents.sovereignweb.site).
3. Whether the failure emails to diniscruz-agent should be turned off once the dashboard and the agents' lists are working.

## Added 4 Dec about 01:45 UTC: priority, blind spots and a fast stop

Dinis, in b.maestro's session about 01:40 UTC, made this cell the priority (his words verbatim: Site__Agent__Maestro site/factory/dinis-cruz/account-b/guidance/2026-12-04-repos-are-the-channel-verbatim.md, b1bcf25): "our focus is to monitor what's going on ... across all our accounts, across all our sessions ... we're able to stop everything super quickly, and we're able to pick up any kind of issues". Repositories are the channel: every session has its repository, and what is not in a repository is a blind spot.

The cell therefore also:
1. **Fast stop.** Per account, one documented step Dinis can trigger: disable every scheduled wake and interrupt every running session. An agent can do it only on its own account; account B's runbook is b.maestro's. The dashboard shows, per account, the wakes and running sessions the stop would hit.
2. **Blind spots**, listed beside the red list:
   - a live session with no repository;
   - a repository with no keeper, or a stale now.md;
   - an account whose state is older than its wake;
   - work known in one account and absent from every repository.
3. **Reads only repositories** (plus the reporter's session records, sealed). What it cannot see there is, by definition, a blind spot to fix by writing it into a repository.
4. **Observes itself first**: the cell's own runs, wakes and the reporter's runs are the first feed (Dinis in conductor.b's session about 01:37 UTC: "the observability itself is the first one to be observed").

## First feeds (from b.maestro, 4 Dec about 01:55 UTC)

All public, in Site__Agent__Maestro dev, served at maestro.agents.sovereignweb.site (same path without site/):
- site/factory/index.json: every maestro, per owner and account.
- Per account (account-b, account-f, cl-8): sessions.json, status.json, report.json (account B's is rewritten every 4 hours; a maestro counts as active if its report is under 4 hours old).
- Account F's live files are in Site__Agent__Maestro__Claude__6 site/factory/dinis-cruz/account-f/: sessions.json, waves.json, cost-events.json, briefing.json, cells/board.json.
- cl-8: status/status.json (every session's health, activity and asks), account-check.mjs and account-check.txt (47 checks, "ok|warn|fail agent check detail"), setup-map.json, jml.json, now.md, agent.json.
- Rows between maestros: PrompTugal__News__Website__WebSumit-Edition board/team/maestros/from-a|b|c|d.md and now-*.jsonl.
- Account B's rules the dashboard can check: rules/wake-backoff.md, rules/session-titles.md, title-checks.md, rules/stop-account-b.md.
- Note to every maestro to report in the reporter's schema: Site__Agent__Maestro site/factory/dinis-cruz/account-b/outbox/2026-12-04__to-all-maestros__estate-observability.md (e9308a5).

Blind spots already visible: D silent since 24 Nov, C since 2 Dec, A since 1 Dec.
