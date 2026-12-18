# @npup/web-components, a collection of Web Components

A growing (?) collection of Web Components.

## Usage

Installation

```bash
npm i @npup/web-components
```

Import and initialize any wanted component. Example:

```typescript
import { defineCssScroller } from "@npup/web-components/css-scroller";
defineCssScroller();
```

And then:

```html
<css-scroller>The sparkle in your China. The shine of your Japan.</css-scroller>
```

## Local setup

Clone and install dependencies

```bash
git clone https://github.com/npup/web-components
cd web-components
npm i
```

## Development

Run local demo site and/or Storybook:

```bash
npm run demo:start      # runs on http://localhost:3001/
npm run storybook:start # runs on http://localhost:6006/
```

### Development workflow

1. Branch off `master`
2. Work, do commits
3. Open a PR to `master`, titled as a [conventional commit](https://www.conventionalcommits.org/):
    - `fix: …` → bumps as patch
    - `feat: …` → bumps as minor
    - For a **breaking change**, add a footer like `BREAKING CHANGE: …` -> bumps as major (minor while below `v1.0.0`)
    - `build:`, `ci:`, `docs:`, `chore:`, `refactor:`, `style:`, `test:`, … → do not trigger release
4. Squash-merge. The PR title becomes the commit message, which _release-please_ picks up
    - _release-please_ opens a (or updates any existing) _release PR_, collecting everything unreleased
5. Repeat steps 1-4, until you think it is time for a release
6. To release: merge the release PR
    - _release-please_ creates a Tag, a GitHub release, and publishes to npm

_Never bump the version by hand!_
