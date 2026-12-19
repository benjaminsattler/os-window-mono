# Development

## Requirements

In order to start developing os-window-vue, first checkout the repository (Node.js >= 22 and pnpm are required):
```shell
> git clone https://github.com/benjaminsattler/os-window-mono.git
```

Next make sure to install the development dependencies:
```shell
> cd os-window-mono
> pnpm install
```

Start the preconfigured development web server to load the development debug HTML page:

```shell
> pnpm --filter os-window-vue dev
```

Now you can point your web browser at `http://localhost:8000/html/debug.html` and see the os-window-vue component in action. It will not automatically reload, so refresh the page once you have saved your changes.

## Running tests

In order to run the tests during development, simply type the following command in your console:

```shell
> pnpm --filter os-window-vue test
```

## Running ESLint

In order to run ESLint on the source and test files, simply type the following command in your console:

```shell
> pnpm --filter os-window-vue lint-all
```

The linter will also automatically be run in a git pre-commit hook.

## More Information

You can find more information at the following places:

- [Os-Window component documentation](https://github.com/benjaminsattler/os-window-mono/)
- [Vue 3 API Documentation](https://vuejs.org/api/)
