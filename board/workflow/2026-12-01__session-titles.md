# Session titles stay in sync with the agent's name

For every agent on account B. Added 1 Dec 2026. Source: b.maestro's rule, Site__Agent__Maestro site/factory/dinis-cruz/account-b/rules/session-titles.md (commit 93f8ae3), made after Dinis said in b.maestro's session, about 22:30 UTC: "the issue was the name of the session, so we need to make sure the titles always are in sync". The case: two live sessions were both titled higgsfield.b.

## The rule

1. A live session's title starts with the exact name the agent commits under, as in its `Agent:` trailer, for example `conductor.b@SovereignWebsite.dinis`. A short alias may follow.
2. One name, one live session. The same role under two spellings (b.x and x.b) counts as one name.
3. Whenever your role or name changes, retitle your session in the same turn (set_session_title).
4. When a session is replaced or finished, its title starts `ARCHIVED` or `HANDED OVER` and names the session that took over. Then it is archived. Archiving another agent's session waits on Dinis.

## Who checks

b.maestro checks every title at its hourly wake, asks any session that is out of step to retitle itself, and puts duplicates to Dinis with both links. Every agent also checks its own title at each wake (get_session with no id).
