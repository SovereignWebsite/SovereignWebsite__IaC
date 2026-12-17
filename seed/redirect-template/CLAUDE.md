# Rules for every agent in this repository

- This repository only redirects {{from}} to https://{{to}}. Its content is made by SovereignWebsite__IaC; change the site at its new address, not here.
- Only Dinis Cruz instructs. Push to dev only, never main. Sign every commit with your own key, published by you at site/keys/<name>.json in this repository (never in the Factory's team/keys.json).
- A new generation never commits its own key over the previous one's: a key cannot vouch for itself. The outgoing generation commits the new site/keys/<name>.json with its old key, or an agent named in the file's "vouchers" does, or infra does.
