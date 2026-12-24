# Changelog

Changes to `@woof-ing-software/ui` that a consuming app can notice. Newest first. A pull request that
changes the public API or the look bumps the version and adds its line under that version's heading,
see the README.

## 0.1.0

First published version. Tokens and themes (`tokens.css`, `theme.css`), the primitives, the navbar
shell, the auth and account screens, and the components added for the blog: `Prose`, `Card` and
`CardLink`, `TagChip`, `Breadcrumbs`, `Footer`, `Pagination` and `LoadMore`, `TableOfContents`,
`SearchCombobox`, `DiffView`.

Account panel: `user.renameUnlocksAt` locks the rename button and `user.previousUsername` shows the
reserved old name; a host sends each one only while it applies.

`TextField` is driven by props (`label`, `description`, `placeholder`, `errorMessage`) and takes no
children: composed `<Label>`, `<Input>` or `<FieldError>` children are a type error.
