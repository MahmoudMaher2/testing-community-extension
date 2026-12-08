# Contributing

Changes reach `main` only through a pull request that the code owner approves. Direct pushes, force pushes and branch deletion are blocked for contributors.

## Before you start

- For anything bigger than a small fix, open an issue first.
- Read [LICENSE](LICENSE): this project is not open source in the usual sense. By opening a pull request you accept its contribution clause.

## Workflow

1. Fork the repository and create a branch from `main`.
2. Make the change.
3. Run the tests.
4. Load `extension/` with **Load unpacked** and try the change.
5. Open a pull request and fill in the template.

## Tests

You need Node.js 20 or newer.

```bash
npm ci
```

```bash
npm test
```

## Where things live

| File | What it does |
| --- | --- |
| `extension/background.js` | The only code that talks to the Test Genius API |
| `extension/content.js`, `content.css` | The button and the message on LinkedIn |
| `extension/extractor.js` | All LinkedIn selectors. If LinkedIn changes its page, fix it here |
| `extension/popup.*` | The popup |
| `extension/screens.js` | The popup's wording and colours for each state |
| `extension/lib.js` | Pure helpers and API response mapping |
| `tests/` | Vitest tests and HTML fixtures |

There is no build step.

## Rules

- No real people's names, posts, profile links or photos in fixtures, screenshots or issues. Use sample content.
- No tokens, passwords or personal data in code, tests or logs.
- Do not add permissions to `manifest.json` without saying why in the pull request.
- Do not add a font whose license forbids redistributing its files.
- Add a line to `CHANGELOG.md` for any change a user can see.

## Releasing (maintainer)

1. Update `version` in `extension/manifest.json`, `package.json` and `CHANGELOG.md`, through a pull request.
2. Build the zip from the merged `main`:

```bash
sh scripts/package.sh
```

3. Create a GitHub Release `vX.Y.Z` and attach the zip from `dist/`.
4. After the release is published, set `EXTENSION_LATEST_VERSION=X.Y.Z` in the site's server configuration. Installed copies learn about the release from `GET /api/extension/version`. Raise `EXTENSION_MIN_SUPPORTED_VERSION` only when older versions can no longer work.

## Security problems

Do not open a public issue. Use **Security → Report a vulnerability** on the repository page.
