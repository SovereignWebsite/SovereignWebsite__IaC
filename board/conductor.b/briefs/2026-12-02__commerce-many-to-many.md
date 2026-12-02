# Brief: many-to-many commerce, starting with Dinis's book

Written by conductor.b, 2 Dec 2026, from Dinis's request in conductor.b's session at about 18:40 UTC. Status: approved by Dinis at about 19:00 UTC on 2 Dec ("Yes can you start implementing this"). Nothing is bought, signed up for or made live on a channel without his yes.

## Why

In meetings Dinis has good answers for everything except "what about the shopping cart?". The answer we want to show: a Sovereign Website does not replace the shopping carts or the site builders. It sits between them. One product catalogue that we own can be sold through many checkouts (Stripe, Shopify, SumUp and others) and shown on many kinds of site (our static sites, WordPress, and others). Orders from every checkout come back to one place we own, and the whole thing is run from a Claude session.

That is many-to-many: many checkouts by many site platforms, with us as the joint in the middle. It also answers WordPress: we do not compete with it, we add to it things a WordPress site cannot do on its own.

## What we sell first

1. **The book.** One Human, Nine Agents (site: one-human-nine-agents.dinis.author.sovereignweb.site, repository Site__Author__Dinis__One-Human-Nine-Agents). Today it sells on Leanpub only; the site links there. Leanpub stays as one of the channels.
2. **Things about the book.** Merchandise with the book's branding, made to order (print on demand), so we hold no stock.
3. **Generation ZX shirts.** Dinis's idea: a pair of shirts, "I'm the Z" and "I'm the X", for a parent and child. (To confirm: is Generation ZX part of this book, or a separate theme?)
4. **Later: PrompTugal merchandise**, once the book works end to end.

## The shape

```
            checkouts (left)                     site platforms (right)
   Stripe ─┐                                     ┌─ our static sites (the book site)
   Shopify ─┤                                     ├─ WordPress (block or shortcode)
   SumUp ───┼──  one catalogue we own  ──────────┼─ WooCommerce (WordPress shop)
   PayPal ──┤     + one order ledger             ├─ other builders (Wix, Squarespace,
   Leanpub ─┘     + fulfilment                   └─ Webflow, Ghost: to be chosen)
                       │
                print on demand (merch), Leanpub (ebook)
                       │
             run from a Claude session (commerce agent)
```

- **Catalogue**: one file in git (products, prices, images, which channels sell each one). The single source; every channel is generated from it.
- **Left side, checkouts**: an adapter per provider that creates the product or payment link there from the catalogue, and reads orders back. The list to agree: Stripe, Shopify, SumUp, PayPal, plus Leanpub as it is.
- **Right side, site platforms**: a small embed (a "buy" button or product card) that any site can show. On our sites it is static HTML. On WordPress it is a block or shortcode, so a WordPress owner adds our catalogue and checkouts without changing their site. The same embed in two or three other builders shows the pattern is general.
- **Order ledger**: every order from every checkout, in one signed record we own (in a vault, not in git, as orders hold personal data). This is what no single provider gives: one view across all of them.
- **Fulfilment**: printed book through Bookvault (bookvault.app), which Dinis set up on 1 Dec for a reader Amazon could not serve: an order is in production and a Claude session has already used its API (Dinis's words; the first copy's quality is due in a few days). Ebook through Leanpub or a download. Merchandise through a print-on-demand service that ships for us; candidates to compare: Printful, Gelato, Printify.

## What this shows that the providers cannot do alone

1. One catalogue, many checkouts: change a price once, every channel follows.
2. One order ledger across all checkouts, with reconciliation (what each provider says against what we recorded).
3. A WordPress site gains a multi-checkout shop without a heavy plugin or a new host.
4. The shop is run by agents from a Claude session: reports, fulfilment checks, stock of designs, customer replies drafted, with a person's yes on anything that moves money.
5. The customer's data stays with the owner, not spread across five dashboards.

## Run from Claude: the rule

Nothing is added without a way to run it from a Claude session. For each provider we record how:
- an official MCP connector, if one exists and is attached; or
- its API, with the key saved as an environment secret (never in git or chat), called by a small tool in the cell's repository; or
- a Zapier (or similar) workflow, where neither of those works.

What the agent may do alone: read orders, reports, reconcile, draft replies, prepare products in test mode. What needs Dinis's yes each time: going live on a channel, a price change, a refund, any spend.

## Who does what

New agents (Dinis: "ask infra to create the required agents", and add the roles that usually run this kind of set-up):

| New agent | Role |
|---|---|
| commerce.b | Keeper of the cell: catalogue, checkout adapters, order ledger, the daily report |
| sales.b | Sales: offers, pricing proposals (Dinis decides), bundles, campaigns with b.social, leads from meetings |
| fulfilment.b | Orders out: Bookvault for the printed book, print on demand for merch, shipping, tracking, stock of designs |
| support.b | Customers: order questions, returns and refunds (drafted; refunds on Dinis's yes) |
| storefronts.b | The right side: WordPress and other builder sites, the embed, test hosts and their subdomains |

Existing agents:

| Role | Who |
|---|---|
| Keeper of the commerce cell, adapters, catalogue, ledger | a new agent, commerce.b (new cell repository through the Factory) |
| Book site: buy buttons and product pages | the book site's keeper (sites.b's family) |
| WordPress demo: block or shortcode | Site__Demo__WordPress-Section keeper |
| Merch designs (book, Generation ZX shirts) | studio.b, with b.design for sign-off |
| Promotion of products | b.social, on Dinis's yes per post |
| Costs: monthly fees, transaction fees, credits | b.accountant |
| Review of keys, data and payments before going live | b.security |
| Terms, returns, VAT and consumer-law pages | counsel (Site__Agent__Counsel) |
| Decisions recorded | decisions.b |
| Coordination | conductor.b |

## Plan

- **Phase 0, decisions (Dinis).** The questions below.
- **Phase 1a, research (commerce.b, storefronts.b).** Free or cheap places to host live demo sites and shops: free tiers, trials, developer or sandbox accounts (WordPress, WooCommerce, Shopify development stores, Wix, Squarespace, Webflow, Ghost and others), and the test modes of each checkout. Each with its source page and date. Each demo reachable from our own address, a subdomain such as wordpress.shop.sovereignweb.site (DNS changes go through IaC org/dns.json and wait for Dinis's merge).
- **Phase 1, catalogue and Stripe in test mode.** Catalogue file; Stripe test products and payment links; the book site shows a test "buy" for the book and one shirt; orders read back into the ledger from a Claude session. No money moves.
- **Phase 2, more checkouts in test mode.** Shopify development store, SumUp and PayPal test accounts, each with its adapter and orders into the same ledger.
- **Phase 3, the right side.** WordPress block or shortcode on the WordPress demo, then one or two other builders; one product sold through every checkout from every site.
- **Phase 4, merchandise.** Designs, then one print-on-demand service connected in test, with samples ordered on Dinis's yes.
- **Phase 5, live.** One channel at a time, each after b.security's review and Dinis's yes.
- **Phase 6, running it.** A daily order and reconciliation report from the commerce agent; a page that shows the many-to-many live.

## Costs

No figures are written here until they are read from each provider's own pricing page on the day; b.accountant records them with the date and the source. For each provider we record: monthly fee (if any), per-transaction fee, whether a free test or development mode exists, and any fee for its API or app.

## Decisions for Dinis

1. Go ahead with this plan, and a new agent commerce.b with its own cell?
2. Which checkouts: Stripe, Shopify, SumUp, PayPal? Any to add or drop?
3. Which site platforms besides ours and WordPress (for example Wix, Squarespace, Webflow, Ghost)?
4. Accounts: who opens them? We need you to open (or let us use) a Stripe account, a Shopify account and the others, then save each key as an environment secret. Test mode first for all.
5. Merchandise: which print-on-demand service, and which items first (shirts, mugs, posters)?
6. Generation ZX: part of this book, or its own range?
7. Legal: whose name sells (you, or a company), and which countries we ship to.
