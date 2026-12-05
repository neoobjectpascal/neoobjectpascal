# DesktopInk-Komponenten

Alle Komponenten folgen der Konvention `Komponente(#{ props }, kinder)`. Die Props sind ein [Record-Literal](../language/variables-and-types) `#{ ... }`. Die Kinder können eine Liste von Komponenten oder ein Text sein; einfache Werte, die als Argument übergeben werden, werden zum Text der Komponente.

Jede Komponente akzeptiert außerdem `visible: false` (sie fällt dann aus dem Layout heraus) sowie `width` und `height`, um ihre Größe festzulegen.

## Layout

| Komponente | Wichtige Props |
| --- | --- |
| `Window`, `Container`, `Section`, `Col`, `Form` | `gap` (vertikaler Abstand zwischen den Kindern, Standard 10) |
| `Row` | `gap` (horizontaler Abstand, Standard 16) |
| `Grid` | `cols` (oder `columns`, Standard 2), `gap` |
| `Card` | `gap`; zeichnet ein Panel mit Rahmen |
| `Sidebar` | `width` (Standard 220) |
| `Divider`, `Spacer` | `Spacer` akzeptiert `width` und `height` |

```npas
Row(#{ gap: 24 }, [
    Sidebar(#{ width: 220 }, [
        Heading(#{ level: 3 }, "Menü"),
        Button(#{ variant: "primary" }, "Start"),
        Button(#{ variant: "secondary" }, "Einstellungen")
    ]),
    Container(#{ width: 700 }, [
        Grid(#{ cols: 2, gap: 16 }, [
            Card(#{}, [ StatCard(#{ label: "Umsatz", value: "50k €" }) ]),
            Card(#{}, [ StatCard(#{ label: "Ziel", value: "78%" }) ])
        ])
    ])
])
```

## Text und Status

| Komponente | Wichtige Props |
| --- | --- |
| `Heading` | `level` (1 ist die größte Stufe) |
| `Text` | der Text kommt aus den Kindern |
| `Badge` | hervorgehobener kurzer Text |
| `Alert` | `variant`: `"info"` (Standard), `"error"` oder `"destructive"` |
| `StatCard` | `label`, `value` |
| `ProgressBar` | `value` (0 bis 100), `showValue` |
| `Spinner` | Aktivitätsanzeige |

```npas
Heading(#{ level: 1 }, "Dashboard"),
Text(#{}, "Zusammenfassung des Zeitraums."),
Alert(#{ variant: "error" }, "Verbindung fehlgeschlagen."),
ProgressBar(#{ value: 40, showValue: true })
```

## Eingabe

| Komponente | Props | Ereignis |
| --- | --- | --- |
| `Button` | `variant` (`"primary"` oder `"secondary"`), `disabled`, `closeModal` | `onClick()` |
| `TextInput`, `PasswordInput` | `value`, `placeholder`, `autoFocus` | `onChange(texto)` |
| `TextArea` | `value`, `rows` | `onChange(texto)` |
| `Select` | `options` (Liste), `value`, `disabled` | `onChange(opcao)` |
| `Checkbox` | `checked`; die Beschriftung kommt aus den Kindern | `onChange(marcado)` |

```npas
Text(#{}, "Vollständiger Name"),
TextInput(#{ value: nome, width: 360, onChange: atualizarNome }),
Select(#{
    options: ["Admin", "Editor", "Leser"],
    value: perfil,
    width: 360,
    onChange: atualizarPerfil
}),
Checkbox(#{ checked: ativo, onChange: alternarAtivo }, "Aktiv")
```

::: info Wann das Fenster neu gezeichnet wird
`onClick` von `Button` und `onChange` von `Select` und `Checkbox` zeichnen das Fenster mit dem neuen Zustand neu. Das `onChange` von `TextInput`, `PasswordInput` und `TextArea` aktualisiert nur den Zustand, ohne neu zu zeichnen: Das Feld behält beim Tippen Fokus und Cursor. Details unter [Aktualisierungszyklus](./introduction#aktualisierungszyklus).
:::

## Daten

| Komponente | Props | Ereignisse |
| --- | --- | --- |
| `Table` | `columns` (oder `headers`), `rows` (Liste von Listen), `selectedRow`, `editable`, `editors` | `onRowClick(linha)`, `onChange(linha, coluna, anterior, novo)`, `onSave(dados)` |
| `List` | `options` (Liste); ohne `options` wird der Text der Kinder verwendet | keine |

Mit `editable: true` lassen sich die Zellen bearbeiten. `editors` legt einen Editor pro Spalte fest; derzeit wird eine Liste von Optionen unterstützt. Jede Zellbearbeitung ruft `onChange` auf und zeichnet das Fenster neu. Mit `onSave` erhält die Tabelle eine Schaltfläche zum Speichern, die die Zeilen als Text übergibt: eine Zeile pro Tabellenzeile, die Spalten durch ` | ` getrennt.

```npas
Table(#{
    columns: ["Name", "Rolle", "Status"],
    rows: [["Ana", "Admin", "Aktiv"], ["Bruno", "Editor", "Ausstehend"]],
    editable: true,
    editors: #{
        Rolle: #{ options: ["Admin", "Editor", "Leser"] },
        Status: #{ options: ["Aktiv", "Ausstehend", "Inaktiv"] }
    },
    onChange: aoAlterarCelula,
    onSave: aoSalvar
}),
List(#{ options: ["Ana", "Bruno", "Carla"] })
```

## Modal

```npas
Modal(#{ open: modalAberto, title: "Bestätigen", onClose: fecharModal, closeOnEscape: true }, [
    Text(#{}, "Möchten Sie fortfahren?"),
    Button(#{ closeModal: true }, "Abbrechen")
])
```

| Prop | Standard | Wirkung |
| --- | --- | --- |
| `open` | `false` | Das Modal erscheint nur, wenn `open` wahr ist |
| `title` | (keiner) | Titel des Modals |
| `onClose` | (keiner) | Wird beim Schließen aufgerufen; danach wird das Fenster neu gezeichnet |
| `closeOnEscape` | `true` | Esc schließt das Modal |

- Das Modal liegt über dem Fenster, mit einem abgedunkelten Hintergrund, der Klicks und Scrollen blockiert.
- Sind mehrere Modale offen, wird das letzte angezeigt.
- Schaltflächen mit `closeModal: true` schließen das Modal ebenfalls.
- Da das Fenster nach `onClose` neu gezeichnet wird, setzt der Handler normalerweise nur `modalAberto := false`.

Der Vertrag aus `open`, `onClose` und `closeOnEscape` ist derselbe wie in TerminalInk und WebInk.

## Integration mit dem visuellen Editor

Der visuelle Editor für UI (User Interface) in VS Code, der mit `.xnpas`-Dateien arbeitet, unterstützt DesktopInk als drittes Ziel. In der Symbolleiste wechseln Sie zwischen WebInk, TerminalInk und DesktopInk, und der Editor erzeugt den passenden `.npas`-Code. Ein neues DesktopInk-Design legen Sie mit der Vorlage *DesktopInk - leer* des Befehls **New UI Builder File (.xnpas)** an. Der Interpreter liest `.xnpas`-Dateien nicht direkt; ausgeführt wird immer die erzeugte `.npas`.

Siehe den Leitfaden [Visueller UI-Builder (.xnpas)](../features/ui-builder).
