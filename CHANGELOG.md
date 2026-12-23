# Changelog

Changes to `@woof-ing-software/ui` that a consuming app can notice. Newest first. A pull request that
changes the public API or the look bumps the version and adds its line under that version's heading,
see the README.

## 0.1.0

First published version. Tokens and themes (`tokens.css`, `theme.css`), the primitives, the navbar
shell, the auth and account screens, and the components added for the blog: `Prose`, `Card` and
`CardLink`, `TagChip`, `Breadcrumbs`, `Footer`, `Pagination` and `LoadMore`, `TableOfContents`,
`SearchCombobox`, `DiffView`.

Account panel: one rename every 30 days, with the old name held for 90. The rename button is locked
by `user.renameUnlocksAt` alone, no longer by the presence of `user.previousUsername`, so a host has
to supply that date while the cooldown runs.
