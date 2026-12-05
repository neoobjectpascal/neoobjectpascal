# Componenti DesktopInk

Tutti i componenti seguono la convenzione `Componente(#{ props }, figli)`. I figli possono essere una lista di componenti o un testo; un valore semplice passato come argomento diventa il testo del componente.

Qualsiasi componente accetta `visible: false` (resta fuori dal layout) e `width`/`height` per fissarne la dimensione.

## Layout

| Componente | Props principali |
| --- | --- |
| `Window`, `Container`, `Section`, `Col`, `Form` | `gap` (spazio verticale tra i figli, default 10) |
| `Row` | `gap` (spazio orizzontale, default 16) |
| `Grid` | `cols` (o `columns`, default 2), `gap` |
| `Card` | `gap`; disegna un pannello con bordo |
| `Sidebar` | `width` (default 220) |
| `Divider`, `Spacer` | `Spacer` accetta `width` e `height` |

```npas
Row(#{ gap: 24 }, [
    Sidebar(#{ width: 220 }, [
        Heading(#{ level: 3 }, "Menu"),
        Button(#{ variant: "primary" }, "Home"),
        Button(#{ variant: "secondary" }, "Impostazioni")
    ]),
    Grid(#{ cols: 2, gap: 16 }, [
        Card(#{}, [ StatCard(#{ label: "Ricavi", value: "50k €" }) ]),
        Card(#{}, [ StatCard(#{ label: "Obiettivo", value: "78%" }) ])
    ])
])
```

## Testo e stato

| Componente | Props principali |
| --- | --- |
| `Heading` | `level` (1 è il più grande) |
| `Text` | il testo viene dai figli |
| `Badge` | testo breve in evidenza |
| `Alert` | `variant`: `"info"` (default), `"error"` o `"destructive"` |
| `StatCard` | `label`, `value` |
| `ProgressBar` | `value` (da 0 a 100), `showValue` |
| `Spinner` | indicatore di attività |

```npas
Heading(#{ level: 1 }, "Dashboard")
Text(#{}, "Riepilogo del periodo.")
Alert(#{ variant: "error" }, "Connessione non riuscita.")
ProgressBar(#{ value: 60, showValue: true })
```

## Input

| Componente | Props | Evento |
| --- | --- | --- |
| `Button` | `variant` (`"primary"` o `"secondary"`), `disabled`, `closeModal` | `onClick()` |
| `TextInput`, `PasswordInput` | `value`, `placeholder`, `autoFocus` | `onChange(testo)` |
| `TextArea` | `value`, `rows` | `onChange(testo)` |
| `Select` | `options` (lista), `value`, `disabled` | `onChange(opzione)` |
| `Checkbox` | `checked`; l'etichetta viene dai figli | `onChange(spuntato)` |

```npas
Text(#{}, "Nome completo"),
TextInput(#{ value: nome, placeholder: "Il tuo nome", onChange: aggiornaNome }),
Select(#{ options: ["Admin", "Editor", "Lettore"], value: profilo, onChange: aggiornaProfilo }),
Checkbox(#{ checked: accetto, onChange: aggiornaConsenso }, "Accetto i termini")
```

L'`onChange` di `Select` e di `Checkbox` ridisegna la finestra subito dopo l'handler. L'`onChange` di `TextInput`, `PasswordInput` e `TextArea` aggiorna lo stato senza ridisegnare, così il campo mantiene il focus e il cursore mentre scrivi.

## Dati

| Componente | Props | Eventi |
| --- | --- | --- |
| `Table` | `columns` (o `headers`), `rows` (lista di liste), `selectedRow`, `editable`, `editors` | `onRowClick(riga)`, `onChange(riga, colonna, precedente, nuovo)`, `onSave(dati)` |
| `List` | `options` (lista); senza `options` usa il testo dei figli | nessuno |

Con `editable: true` le celle si possono modificare. `editors` definisce un editor per colonna; oggi è supportata una lista di opzioni, per esempio `#{ Stato: #{ options: ["Attivo", "Inattivo"] } }`. Ogni modifica di una cella chiama `onChange` e poi ridisegna la finestra. Con `onSave`, la tabella mostra un pulsante "Salvar alteracoes" che consegna le righe come testo, una per riga, con le colonne separate da ` | `.

```npas
Table(#{
    columns: ["Nome", "Ruolo", "Stato"],
    rows: [["Ana", "Admin", "Attivo"], ["Bruno", "Editor", "Inattivo"]],
    editable: true,
    editors: #{
        Ruolo: #{ options: ["Admin", "Editor", "Lettore"] },
        Stato: #{ options: ["Attivo", "Inattivo"] }
    },
    onChange: suModificaCella,
    onSave: suSalva
}),
List(#{ options: ["Primo", "Secondo", "Terzo"] })
```

## Modal

```npas
Modal(#{ open: modalAperto, title: "Conferma", onClose: chiudiModal, closeOnEscape: true }, [
    Text(#{}, "Vuoi continuare?"),
    Button(#{ closeModal: true }, "Annulla")
])
```

- Il modal compare sopra la finestra, con uno sfondo scurito che blocca clic e scorrimento.
- Viene mostrato solo quando `open` è vero. Se ci sono più modal aperti, compare l'ultimo.
- Esc chiude il modal quando `closeOnEscape` è vero (default). Anche i pulsanti con `closeModal: true` lo chiudono.
- Alla chiusura viene chiamato `onClose` e la finestra viene ridisegnata; di solito l'handler esegue `modalAperto := false`.

Il contratto `open`, `onClose` e `closeOnEscape` è lo stesso di TerminalInk e WebInk.

## Integrazione con l'editor visivo

L'editor `.xnpas` di VS Code supporta DesktopInk come terzo target, accanto a WebInk e TerminalInk, e genera il codice `.npas` corrispondente. Il comando **New UI Builder File (.xnpas)** offre anche il modello *vuoto* per DesktopInk. L'interprete non legge i file `.xnpas` direttamente: esegue il `.npas` generato.

Vedi la guida [Editor visivo di interfacce (.xnpas)](../features/ui-builder).
