# DesktopInk Components

All DesktopInk components follow the convention `Component(#{ props }, children)`. The props are a [record literal](../language/variables-and-types) `#{ ... }`. The children can be a list of components or a text; a simple value passed as an argument becomes the text of the component.

Any component accepts `visible: false` (it is left out of the layout) and `width`/`height` to fix its size.

## Layout

| Component                                  | Main props                                         |
|--------------------------------------------|----------------------------------------------------|
| `Window`, `Container`, `Section`, `Col`, `Form` | `gap` (vertical space between children, default 10) |
| `Row`                                      | `gap` (horizontal space, default 16)               |
| `Grid`                                     | `cols` (or `columns`, default 2), `gap`            |
| `Card`                                     | `gap`; draws a panel with a border                 |
| `Sidebar`                                  | `width` (default 220)                              |
| `Divider`, `Spacer`                        | `Spacer` accepts `width` and `height`              |

```npas
Row(#{ gap: 24 }, [
    Sidebar(#{ width: 220 }, [
        Heading(#{ level: 3 }, "Menu"),
        Button(#{ variant: "primary" }, "Home"),
        Button(#{ variant: "secondary" }, "Settings")
    ]),
    Container(#{ width: 700 }, [
        Grid(#{ cols: 2, gap: 16 }, [
            Card(#{}, [ StatCard(#{ label: "Revenue", value: "$50k" }) ]),
            Card(#{}, [ StatCard(#{ label: "Goal", value: "78%" }) ])
        ])
    ])
])
```

## Text and status

| Component     | Main props                                              |
|---------------|---------------------------------------------------------|
| `Heading`     | `level` (1 is the largest)                              |
| `Text`        | the text comes from the children                        |
| `Badge`       | short highlighted text                                  |
| `Alert`       | `variant`: `"info"` (default), `"error"` or `"destructive"` |
| `StatCard`    | `label`, `value`                                        |
| `ProgressBar` | `value` (0 to 100), `showValue`                         |
| `Spinner`     | activity indicator                                      |

```npas
Heading(#{ level: 1 }, "Dashboard")
Text(#{}, "Period summary.")
StatCard(#{ label: "Revenue", value: "$128k" })
Alert(#{ variant: "error" }, "Could not save.")
```

## Data entry

| Component                    | Props                                                        | Event              |
|------------------------------|--------------------------------------------------------------|--------------------|
| `Button`                     | `variant` (`"primary"` or `"secondary"`), `disabled`, `closeModal` | `onClick()`   |
| `TextInput`, `PasswordInput` | `value`, `placeholder`, `autoFocus`                          | `onChange(text)`   |
| `TextArea`                   | `value`, `rows`                                              | `onChange(text)`   |
| `Select`                     | `options` (list), `value`, `disabled`                        | `onChange(option)` |
| `Checkbox`                   | `checked`; the label comes from the children                 | `onChange(checked)` |

`onClick` of `Button`, and `onChange` of `Select` and of `Checkbox`, redraw the window with the new state. Text fields (`TextInput`, `PasswordInput`, `TextArea`) are the exception: their `onChange` updates the state **without** redrawing the window, so the field keeps its focus and caret while you type. The new value shows up on the next event that redraws.

```npas
Text(#{}, "Full name"),
TextInput(#{ value: nome, placeholder: "Your name", onChange: mudarNome }),
Select(#{
    options: ["Admin", "Editor", "Reader"],
    value: perfil,
    onChange: mudarPerfil
}),
Checkbox(#{ checked: aceito, onChange: mudarAceite }, "I accept the terms")
```

## Data

| Component | Props                                                                 | Events |
|-----------|-----------------------------------------------------------------------|--------|
| `Table`   | `columns` (or `headers`), `rows` (list of lists), `selectedRow`, `editable`, `editors` | `onRowClick(row)`, `onChange(row, column, previous, new)`, `onSave(data)` |
| `List`    | `options` (list); without `options`, it uses the text of the children | none   |

With `editable: true`, the cells can be edited, and each cell edit calls `onChange` and redraws the window. `editors` defines one editor per column; currently the supported editor is a list of options. With `onSave`, the table gets a save button that delivers the rows as text, one per line, with the columns separated by ` | `.

```npas
Table(#{
    columns: ["Name", "Role", "Status"],
    rows: [["Ana", "Admin", "Active"], ["Bruno", "Editor", "Pending"]],
    editable: true,
    editors: #{
        Role: #{ options: ["Admin", "Editor", "Reader"] },
        Status: #{ options: ["Active", "Pending", "Inactive"] }
    },
    onChange: mudarCelula,
    onSave: salvar
})
```

## Modal

| Property        | Type     | Default | Description                                   |
|-----------------|----------|---------|-----------------------------------------------|
| `open`          | Boolean  | `false` | The modal is shown only when it is true       |
| `title`         | String   | (none)  | Modal title                                   |
| `onClose`       | Callback | (none)  | Called when the modal closes; the window is redrawn afterward |
| `closeOnEscape` | Boolean  | `true`  | Close with Esc                                |

```npas
Modal(#{ open: modalAberto, title: "Confirm", onClose: fecharModal, closeOnEscape: true }, [
    Text(#{}, "Do you want to continue?"),
    Button(#{ closeModal: true }, "Cancel")
])
```

- The modal appears on top of the window, with a darkened backdrop that blocks clicks and scrolling.
- If more than one modal is open, the last one is shown.
- Esc closes the modal when `closeOnEscape` is true. Buttons with `closeModal: true` also close it.
- On close, `onClose` is called and the window is redrawn; the handler usually does `modalAberto := false`.

The `open`, `onClose` and `closeOnEscape` contract is the same as in TerminalInk and WebInk.

## Visual editor integration

The `.xnpas` editor in VS Code supports DesktopInk as a third target. You can switch between WebInk, TerminalInk and DesktopInk in the toolbar, or start from the *DesktopInk - blank* template of **New UI Builder File (.xnpas)**, and the editor generates the corresponding `.npas` code. The interpreter does not read `.xnpas` files directly: run the generated `.npas`.

See the [Visual UI Builder (.xnpas)](../features/ui-builder) guide.
