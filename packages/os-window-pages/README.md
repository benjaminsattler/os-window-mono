# OS-Window Website
[![push-trigger](https://github.com/benjaminsattler/os-window-mono/actions/workflows/trigger-push.yml/badge.svg)](https://github.com/benjaminsattler/os-window-mono/actions/workflows/trigger-push.yml)
![MIT License](https://img.shields.io/github/license/benjaminsattler/os-window-mono)

> The source behind the website for [os-window] at https://os-window.benjaminsattler.net

## Structure

This website is built with Vanilla HTML, ES Modules JavaScript, [Pico CSS](https://picocss.com/), and the core `os-window` Web Component, and runs on GitHub Pages from this repository:
- [packages/os-window-pages/](./) holds the source files and static site builder
- [docs/](../../docs/) holds the generated static site served by GitHub Pages

During each monorepo release, `deploy.sh` builds the static site into `dist/` and copies it into `docs/`.

## Development

Install dependencies from the monorepo root with `pnpm`:

```shell
pnpm install
```

Start the local static dev server (builds to `dist/`, watches `src/` and `static/` for changes, and serves on `http://localhost:3000`):

```shell
pnpm --filter os-window-pages dev
```

Build the static site into `dist/`:

```shell
pnpm --filter os-window-pages build
```

## Linting & Testing

Run ESLint:

```shell
pnpm --filter os-window-pages lint-all
```

Run the Playwright smoke test against `dist/`:

```shell
pnpm --filter os-window-pages test
```

## Deploying

To build and copy a release (or preview) into `docs/`:

```shell
./packages/os-window-pages/deploy.sh <version-or-preview>
```

## Contributing
If you have any ideas, just [open an issue][issues] and tell me what you think.

If you find any bugs, just [open an issue][issues] and let me know. Or go right ahead and create a [pull request][pulls].

If you'd like to contribute, please fork the repository and make changes as
you'd like. Pull requests are warmly welcome.

## Licensing

This project is licensed under MIT license. You'll find a copy of the MIT license in the file [LICENSE](LICENSE).

[issues]:https://github.com/benjaminsattler/os-window-mono/issues/new
[pulls]:https://github.com/benjaminsattler/os-window-mono/pulls
[os-window]:https://github.com/benjaminsattler/os-window-mono
