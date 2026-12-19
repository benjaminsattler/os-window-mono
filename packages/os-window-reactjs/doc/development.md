# Development

## Requirements

In order to start developing os-window-reactjs, first checkout the repository (Node.js >= 22 and pnpm are required):
```shell
> git clone https://github.com/benjaminsattler/os-window-mono.git
```

Next make sure to install the development dependencies:
```shell
> cd os-window-mono
> pnpm install
```

When all is installed you can start the development webserver:

```shell
> pnpm --filter os-window-reactjs dev
```

Now you can point your web browser at `http://localhost:8000/html/debug.html` and see the os-window-reactjs component in action. Changes to the component will not be hot reloaded in the browser, so make sure to reload your browser after changes to the source.

## Running tests

In order to run the tests during development, simply type the following command in your console:

```shell
> pnpm --filter os-window-reactjs test
```

## Running ESLint

In order to run ESLint on the source and test files, simply type the following command in your console:

```shell
> pnpm --filter os-window-reactjs lint-all
```

The linter will also automatically be run in a git pre-commit hook.

## More Information

You can find more information at the following places:

- [Os-Window documentation](https://github.com/benjaminsattler/os-window-mono/)
- [React documentation](https://react.dev/)
