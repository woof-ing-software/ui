# ui: agent guide

`@woofing/ui`: tokens, themes, and react-aria-components for every woof.ing app. `packages/ui` is the library; `apps/gallery` builds preview cards; `apps/flows` is a mock-driven playground for the auth and account screens.

Specs and tickets live in the `meta` repo (`woof-ing-software/meta`, local checkout `/Users/vlad/Development/woof.ing/meta`): `tickets/ui/`, `docs/platform/ui-framework/`, and design exports in `design/claude-design/`. Do not edit `meta`; report to the coordinator.

This repo is public. Nothing about pricing, payments, or unannounced features goes in it.

## Verify

```bash
pnpm build
rtk proxy pnpm lint        # plain `pnpm lint` is rewritten wrongly by a shell hook
pnpm fmt:check
pnpm --filter flows typecheck
pnpm --filter @woofing/ui storybook:build
```

`apps/flows` type-checks against the built `dist/`, so build before lint and typecheck.

## Rules

- **New component:** its own file under `packages/ui/src/components/`, a Storybook story, light, dark and black themes checked, keyboard and screen-reader behaviour from react-aria.
- **`packages/ui/src/index.ts`** is shared by every lane: append exports, never reorder or reformat.
- **Tokens:** colours come from `tokens.css` and `theme.css`. No hard-coded hex values in components. `accent-ink` is computed at the use site. Accent as body-size text is `text-accent-text` (4.5:1); `accent-ink` is for icons and large text (3:1); focus rings are `outline-focus`. Check contrast on the `Theme/Contrast` story.
- **Lint conventions:** method signatures in prop types, no destructuring of function props (call `props.onX(...)`), numeric separators (`1_000`).
- **Storybook throws "Illegal invocation":** delete `packages/ui/node_modules/.cache`.
- **Branches:** `ticket/<number>-<slug>` or `feat/<component>` off `main`, one PR per unit of work. Conventional commits.
