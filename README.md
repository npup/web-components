# @npup/web-components, a collection of Web Components

## Workflow

1. Branch off `master`
2. Work, do commits
3. Open a PR to `master`, titled as a [conventional commit](https://www.conventionalcommits.org/):
    - `fix: …` → patch
    - `feat: …` → minor
    - `feat!: …` → major (minor while below `1.0.0`)
    - `chore:`, `docs:`, `refactor:`, … → no release
4. Squash-merge. The PR title becomes the commit message, which _release-please_ picks up
    - _release-please_ opens a (or updates any existing) _release PR_, collecting everything unreleased
5. Repeat steps 1-4, until you think it is time for a release
6. To release: merge the release PR. Tagging, GitHub release and npm publish follow automatically

Never bump the version by hand.
