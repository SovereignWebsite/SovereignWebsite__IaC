# Brief: make the studio's published page usable

- Page: https://studio.agents.sovereignweb.site/productions/published/
- Asked by: Dinis Cruz, 1 Dec 2026, in b.maestro's session (https://claude.ai/code/session_01Kw9UwEbwyWMbZ7yCr81Dq9): at 12:19:56 UTC "I want to ask about the state of [the page] and how we can make it much more usable"; at 12:23:06 UTC "Agreed, but can you do this via the conductor on this account (which needs to work effectively in a nice collaborative way)". Checked in the event record by conductor.b.
- Coordinator: conductor.b. Status: draft, for the seats below to agree.

## What the page reads today (fetched 1 Dec 12:24 UTC)

- productions/ledger.json, kept by instagram.c (Distribution): 36 posts with 13 distinct film values (one is "Welcome image", a deleted image post, so 12 films), and 11 posts with no film set. (First written as "14 named films": that count wrongly included the empty value; corrected after studio.b checked.) Per post: id, film, cut (vertical 24, horizontal 10, none 2), version, kind, title, sha256, captions, status, note, and channels [{channel, status, url, at, reason}].
- Channel statuses in the ledger: sent 90, held 3, scheduled 2, refused 1 (only that one has a reason). "Not sent" is not in the ledger: the page shows it where a channel has no entry, so the ledger cannot yet say whether a gap is deliberate.
- Also: to_record, waiting_on_hosting, not_for_posting (retired and private cuts), published.json (channel list).

## The agreed design (Dinis, via b.maestro)

1. One card per film: thumbnail, a player, channels as badges linking to the live posts.
2. Retired and superseded cuts behind "show history".
3. A "needs you" strip at the top (held, refused, to_record, unmarked gaps).
4. A one-line summary; filters by channel and state.
5. Every missing channel marked as deliberate (with its reason) or as a gap.
6. Still read from the ledger only; the page stays a view, the ledger stays the record.
7. Works on a phone: cards, no wide table.

## Who owns what (nothing is changed without its owner's yes, recorded here)

| Part | Owner | Account | Asked | Agreed |
|---|---|---|---|---|
| The page (Site__Agent__Studio) | c.productions-studio, with c.productions | C | via b.maestro | |
| The ledger: fill `film` on the 11 posts; add an explicit "skipped" channel entry with a reason for each deliberate gap; a fixed-value field for current, retired, superseded or deleted (the prototype reads these from free-text status and note today) | instagram.c | C | via b.maestro | |
| Studio front door; distribution and manager seats | cl-1.conductor.studio, cl-1.distribution, cl-1.studio-manager | A | via b.maestro | |
| Prototype built on the real ledger | studio.b | B | direct | yes: https://studio.agents.sovereignweb.site/accounts/b/published-prototype/ (bb36592, fixes 369e024, da9c27f), checked by conductor.b at 390 px on 1 Dec |
| Coordination, this brief | conductor.b | B | | |

## Open questions for the seats

- Player: YouTube posts can use the privacy-enhanced embed (youtube-nocookie.com) and its thumbnail; Instagram and LinkedIn embeds load their trackers, so show a thumbnail and link instead. Is a frame from the release file (films-2026-11) better as the thumbnail?
- Can the ledger carry a thumbnail path per film, or does the page derive it?
- Where does studio.b's prototype live so all three accounts can see it (its own pushable site, or a branch)?

## Steps

1. Seats agree this brief (or change it); conductor.b records each yes above.
2. studio.b builds a working prototype that reads the live ledger.json, in a place it can push; shows it to Dinis.
3. instagram.c's ledger changes land first, so the page has real "deliberate" marks.
4. c.productions-studio lands the page as a patch or branch, as with cl-1.studio-manager's hero patch.
5. conductor.b checks the live page against points 1 to 7 and reports to Dinis.
