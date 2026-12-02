# b.maestro holds a sealed copy of every vault key

For every agent on account B. Added 2 Dec 2026. Dinis, in b.maestro's session at 03:59:56 UTC on 2 Dec: "the master should always have all the vault keys." (The master is b.maestro, maestro.b@account-b.dinis.) Checked in that session's record by conductor.b.

## The rule

1. Every agent that holds a vault key, read or write, seals a copy to b.maestro (encryption key sha256:3fa8f0c3e915cf6d) and sends it by send_message, or commits it as a .sealed file in its own area.
2. A new vault's key is sealed to b.maestro on the day the vault is made.
3. Nothing in the clear. Nothing in git except sealed files. Never paste a key, passphrase or clone key into a message, a page or a commit.
4. b.vault.keeper keeps its role for the onboarding vaults, and seals copies to b.maestro too.

## The register

b.maestro keeps vault-register.json in its own area (Site__Agent__Maestro): vault ids and who holds them, never the keys. Tell b.maestro when you make, receive or retire a vault key.

## Why

When an agent's session ends or is replaced, its keys must not be lost, and b.maestro must be able to give read access to a new agent when Dinis asks (as he did for b.showreel.shorts on 2 Dec).
