# Introduction to DesktopInk

**DesktopInk** is NeoObjectPascal's framework for native desktop windows. It is the third UI (User Interface) framework of the language, next to TerminalInk (terminal) and WebInk (browser), and it follows the same model: state lives in global variables, handlers are ordinary functions, and a screen is a function that returns a tree of components.

DesktopInk opens a **real Swing window**, with no external dependencies. Every component is drawn by the framework with the colors of the active theme.

```npas
uses desktopink;

var cliques: Integer;

function contar(): Boolean
begin
    cliques := cliques + 1;
    return true;
end;

function tela(): Object
begin
    return Window(#{}, [
        Heading(#{ level: 1 }, "Contador"),
        Text(#{}, "Cliques: " + cliques),
        Button(#{ onClick: contar }, "Somar")
    ]);
end;

begin
    cliques := 0;
    render(#{ principal: tela }, #{ title: "Contador", width: 480, height: 320, centered: true, theme: "auto" });
end.
```

- `uses desktopink;` registers the components and `render`.
- `render(screens, options)` opens the window and blocks until it is closed. The first function in `screens` is the screen that is shown.
- In an environment without a display (for example a CI (Continuous Integration) server), `render` opens nothing, prints `[DesktopInk] render skipped (headless environment)` and returns.

::: tip TerminalInk, WebInk and DesktopInk don't mix
A program is **fully TerminalInk, fully WebInk, or fully DesktopInk**. Using two different UI `uses` in the same program produces a clear error.
:::

## Render options

The second argument of `render` accepts these options:

| Option      | Type    | Default        | Description                           |
|-------------|---------|----------------|---------------------------------------|
| `title`     | String  | `"DesktopInk"` | Window title                          |
| `width`     | Integer | 960            | Initial width in pixels               |
| `height`    | Integer | 720            | Initial height in pixels              |
| `centered`  | Boolean | `true`         | Center the window on screen           |
| `maximized` | Boolean | `false`        | Open the window maximized             |
| `theme`     | String  | `"auto"`       | `"light"`, `"dark"`, `"system"` or `"auto"` |

## Theme

DesktopInk has two complete themes, light and dark, with 13 semantic colors each (background, text, primary, secondary, border, destructive, and others). The `theme` option of `render` picks one of them:

| Value      | Result                                          |
|------------|-------------------------------------------------|
| `"light"`  | Always the light theme                          |
| `"dark"`   | Always the dark theme                           |
| `"system"` | Follows the system appearance                   |
| `"auto"`   | Same as `"system"`; this is the default         |

If you leave `theme` out, the window follows the system. The theme is fixed when the window opens: there is no `setTheme` in DesktopInk, so the theme cannot change at run time (calling `setTheme` raises `Função 'setTheme' não encontrada`).

## Components

DesktopInk offers components for layout, text, data entry, tables and modals. See the [full component list](./components).

## How it works

1. The user interacts with a component.
2. Swing calls the matching NeoObjectPascal handler, which changes the global state.
3. The runtime asks for a redraw: it calls the screen function again and replaces the window content with the new tree.

These events redraw the window: `onClick` of `Button`, `onChange` of `Select`, of `Checkbox` and of a `Table` cell, `onRowClick`, `onSave`, and the `onClose` of a modal.

The `onChange` of `TextInput`, `PasswordInput` and `TextArea` does **not** redraw the window, on purpose: replacing the field on every key would take away its focus and caret. The new value is already in the state and shows up on the next event that redraws.

Handlers run on Swing's EDT (Event Dispatch Thread). A slow handler freezes the window until it finishes.

## Known limitations

- There is no navigation between screens (`navigate`) and no theme switching at run time (`setTheme`); both exist in TerminalInk and WebInk.
- There are no charts (`Chart`), which exist in WebInk.
- Each event rebuilds the whole component tree, so very large screens can become slow.

::: tip Native executable
Use `--build` to generate a native executable via `jpackage`. The `java.desktop` module enters the runtime image, resulting in a self-contained 15–30 MB binary.
:::

Next, check out all [DesktopInk Components](./components).
