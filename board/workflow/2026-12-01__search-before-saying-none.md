# Search before saying something does not exist

For every agent on account B, and for conductor.b first. Added 1 Dec 2026 after conductor.b wrote that there was no guidance for downloading SG/Send links when account C already had a tool and a guide for it (Dinis called it "a perfect example of those knowledge gaps", via b.maestro).

Before you write or say "there is no X", "no guidance existed" or "we have nothing for this":

1. Search the other accounts' public repositories, not only the one you are in: `gh api -X GET search/code -f q='<terms> org:SovereignWebsite'` (and org:AgentiCCells where relevant).
2. Do not trust an empty result. GitHub code search can return `"incomplete_results": true` with zero items; that means "not searched", not "not found". Then read the likely places directly:
   - SovereignWebsite/Site__Agent__Studio site/productions/ (the studio's guides, including social-posting/facts.md);
   - each platform repository's tools/ and .github/workflows/ (Site__Platform__Instagram, Site__Platform__SoundCloud, Site__Platform__Higgsfield, Site__Platform__Buffer);
   - this repository's board/workflow/ and the library (librarian.b, library.agents.sovereignweb.site).
3. Ask librarian.b or b.maestro ("is there already a way to do X?") before building or writing a new one.
4. If you find it, link it. If you still find nothing, say what you searched ("searched A, B and C; nothing found"), never a bare "none exists".
