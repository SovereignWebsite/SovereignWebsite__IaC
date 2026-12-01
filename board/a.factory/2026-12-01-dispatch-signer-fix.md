# Signer step on runs started by hand: the one-line change per repository

For security.aws.a's finding (1 Dec 2026): `.github/workflows/pages.yml` runs the signer step only on a push, so a run started by hand (workflow_dispatch) builds and deploys dev's head without any signer check.

Option 2, per repository (Site__Platform__AWS and Site__Platform__AWS__Roles; their pages.yml is the seeded site template). In `.github/workflows/pages.yml`, delete one line under the step "Who signed the new commits":

```diff
       - name: Who signed the new commits (published agent keys, or a person's verified commit)
-        if: github.event_name == 'push'
         env:
```

The keeper (aws.a) makes it, signed. It changes .github, so it needs Dinis's yes under each repository's ABP. With the R-031 signers.mjs, a run started by hand checks every commit since the last deployed commit (or the whole history), so no push range is needed.

Option 1, managed: branch work/factory.a-dispatch-signers makes pages.yml a managed seed file with the line removed in every template that has the step. Org apply then refreshes each site listed in org/repos.json refresh_managed whose pages.yml is exactly an earlier seeded version; both AWS repositories are, so both would be refreshed.
