# woof.ing UI

Shared design system for every woof.ing app: design tokens (light / dark / black themes, per-app accents), accessible components built on [react-aria-components](https://react-spectrum.adobe.com/react-aria/), and Tailwind CSS v4 theming.

## Packages

- [`@woofing/ui`](packages/ui), published as `@woof-ing-software/ui` — tokens, theme, components, Storybook — including the auth-flow screens (sign-in, onboarding, 2FA, passkey nudge) and the account app-in-an-app panel
- [`gallery`](apps/gallery) — single-file component gallery (design-tool export)
- [`flows`](apps/flows) — mock-driven playground for the auth flow and account panel (`pnpm flows`)

## Installing

The package is published to GitHub Packages as `@woof-ing-software/ui`, because GitHub requires the scope to match the organisation. Install it under the alias `@woofing/ui`, the name all imports use:

```json
"dependencies": {
	"@woofing/ui": "npm:@woof-ing-software/ui@^0.1.0"
}
```

`react`, `react-dom` and `react-aria-components` are peer dependencies. Install them in the app, with `react-aria-components` in the range the package declares.

Point the scope at GitHub Packages in the app's `.npmrc`:

```ini
@woof-ing-software:registry=https://npm.pkg.github.com
//npm.pkg.github.com/:_authToken=${NODE_AUTH_TOKEN}
```

GitHub Packages asks for a token on every install, also for a public package:

- **Locally:** a personal access token (classic) with the `read:packages` scope, exported as `NODE_AUTH_TOKEN`.
- **In GitHub Actions:** the repository needs read access to the package (package settings, "Manage Actions access"). The job then sets `NODE_AUTH_TOKEN: ${{ secrets.GITHUB_TOKEN }}` with `permissions: packages: read`.

## Usage

```css
/* app.css */
@import 'tailwindcss';
@import '@woofing/ui/theme.css';
@source '../node_modules/@woofing/ui';
```

Set the theme with `data-theme="light" | "dark" | "black"` on `<html>`, and the app accent with `data-accent="community" | "art-corner" | "blog" | "support" | "moderation"` (or by overriding `--accent`).

The package ships one file per module and is side-effect free apart from its CSS, so a bundler keeps only the components you import. To load a heavy component on demand, import it in a module of your own and lazy-load that module. A dynamic `import('@woofing/ui')` of the package itself does not split reliably.

```tsx
// HistoryDialog.tsx
import { DiffView, Modal } from '@woofing/ui';

// elsewhere
const HistoryDialog = lazy(() => import('./HistoryDialog.js'));
```

## Versions and publishing

The version lives in `packages/ui/package.json`. A pull request that changes what a consumer can see, the public API or the look, bumps it and adds a line to [`CHANGELOG.md`](CHANGELOG.md) in the same change:

- **Patch** (`0.1.0` → `0.1.1`): fixes and additions that need nothing from a consumer.
- **Minor** (`0.1.x` → `0.2.0`): anything a consumer has to react to, such as a renamed or removed prop, a changed default, or a visual change across apps. While the version is `0.x`, a caret range such as `^0.1.0` does not pick up the next minor, so consumers opt in to these.

Changes that no consumer can notice (stories, tests, CI, docs) do not bump the version.

Publishing is a separate, manual step. The `Publish` workflow runs the CI checks, then publishes whatever version is in `package.json`, and fails if that version is already published. Start it from the Actions tab on `main`, or push the tag `v<version>`. It uses the workflow's own `GITHUB_TOKEN`, so there is no secret to set up.

## Development

```sh
pnpm install
pnpm storybook   # component playground
pnpm build       # build package + gallery
pnpm lint && pnpm fmt:check
pnpm typecheck
```
