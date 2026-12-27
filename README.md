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

`react`, `react-dom`, `react-aria-components` and `tailwindcss` (v4) are peer dependencies. Install them in the app, with `react-aria-components` in the range the package declares.

Point the scope at GitHub Packages in the app's `.npmrc`, which is committed:

```ini
@woof-ing-software:registry=https://npm.pkg.github.com
```

GitHub Packages asks for a token on every install, also for a public package. Keep the token out of the app's `.npmrc`: pnpm does not expand environment variables in auth lines of a project-level file.

- **Locally:** create a personal access token (classic) with the `read:packages` scope and add it to your user-level `~/.npmrc`:

  ```ini
  //npm.pkg.github.com/:_authToken=<your token>
  ```

- **In GitHub Actions:** the repository needs read access to the package (package settings, "Manage Actions access"), and the job needs `permissions: packages: read`. Let `actions/setup-node` write the auth file, and pass the job's token to the install step:

  ```yaml
  - uses: actions/setup-node@<sha>
    with:
      registry-url: https://npm.pkg.github.com
      scope: '@woof-ing-software'
  - run: pnpm install --frozen-lockfile
    env:
      NODE_AUTH_TOKEN: ${{ secrets.GITHUB_TOKEN }}
  ```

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

## Browser support

The last year of releases of Chrome, Edge, Firefox and Safari, including Chrome and Firefox on Android and Safari on iOS, counted from the day a version is published. The package's JavaScript is built for those browsers and carries no polyfills. An app that supports older ones has to transpile the package and add polyfills itself: bundlers do not read a dependency's `browserslist`, so the package has none.

## Versions and publishing

The version lives in `packages/ui/package.json`. A pull request that changes what a consumer can see, the public API or the look, bumps it and adds a line to [`CHANGELOG.md`](CHANGELOG.md) under the new version's heading, in the same change:

- **Patch** (`0.1.0` → `0.1.1`): fixes and additions that need nothing from a consumer.
- **Minor** (`0.1.x` → `0.2.0`): anything a consumer has to react to, such as a renamed or removed prop, a changed default, or a visual change across apps. While the version is `0.x`, a caret range such as `^0.1.0` does not pick up the next minor, so consumers opt in to these.

Changes that no consumer can notice (stories, tests, CI, docs) do not bump the version.

Publishing is a separate, manual step. The `Publish` workflow runs the CI checks, then publishes whatever version is in `package.json`, and fails if that version is already published. Start it from the Actions tab on `main`, or push the tag `v<version>`. It uses the workflow's own `GITHUB_TOKEN`, so there is no secret to set up. A tagged commit has to be on `main`.

The package is private when GitHub first creates it, even though this repository is public. After the first publish, an organisation owner sets its visibility in the package settings and gives each consuming repository read access under "Manage Actions access". Making a package public cannot be undone.

## Development

```sh
pnpm install
pnpm storybook   # component playground
pnpm build       # build package + gallery
pnpm lint && pnpm fmt:check
pnpm typecheck
```
