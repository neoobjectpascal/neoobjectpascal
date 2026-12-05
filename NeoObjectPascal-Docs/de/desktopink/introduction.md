# DesktopInk: Einführung

**DesktopInk** erzeugt native Desktop-Fenster aus einem NeoObjectPascal-Programm. Es ist neben TerminalInk (Terminal) und WebInk (Browser) das dritte Oberflächen-Framework der Sprache und folgt demselben Modell: Der Zustand liegt in globalen Variablen, die Handler sind gewöhnliche Funktionen, und ein Bildschirm ist eine Funktion, die einen Komponentenbaum zurückgibt.

Anders als TerminalInk und WebInk öffnet DesktopInk ein **echtes Swing-Fenster**, ohne externe Abhängigkeiten. Jede Komponente wird vom Framework gezeichnet, in einem hellen oder dunklen Design.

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
    render(#{ principal: tela }, #{ title: "Contador", width: 480, height: 320, centered: true });
end.
```

- `uses desktopink;` registriert die Komponenten und `render`.
- `render(telas, opcoes)` öffnet das Fenster und blockiert, bis es geschlossen wird. Die erste Funktion in `telas` ist der angezeigte Bildschirm.
- In einer Umgebung ohne Bildschirm (zum Beispiel auf einem Server für CI (Continuous Integration)) öffnet `render` nichts, gibt im Terminal einen Hinweis aus und kehrt zurück.

::: tip TerminalInk, WebInk und DesktopInk mischen sich nicht
Ein Programm verwendet nur ein Oberflächen-Framework. Werden `desktopink` und `terminalink` oder `webink` im selben Programm geladen, gibt es einen Fehler.
:::

## Optionen für `render`

Das zweite Argument von `render` akzeptiert diese Optionen:

| Option | Standard | Wirkung |
| --- | --- | --- |
| `title` | `"DesktopInk"` | Fenstertitel |
| `width`, `height` | `960`, `720` | Anfangsgröße in Pixeln |
| `centered` | `true` | Zentriert das Fenster auf dem Bildschirm (wird bei `maximized` ignoriert) |
| `maximized` | `false` | Öffnet das Fenster maximiert |
| `theme` | `"auto"` | `"light"`, `"dark"`, `"system"` oder `"auto"` (die beiden letzten folgen dem Erscheinungsbild des Systems) |

```npas
render(#{ principal: tela }, #{
    title: "Dashboard",
    width: 1100,
    height: 720,
    centered: true,
    maximized: false,
    theme: "dark"
});
```

## Design

DesktopInk hat ein helles und ein dunkles Design mit jeweils 13 semantischen Farben (Hintergrund, Text, Primär- und Sekundärfarbe, Rahmen, Warnfarbe für destruktive Aktionen und weitere). `"system"` und `"auto"` sind gleichwertig: Sie wählen zwischen hell und dunkel anhand der Helligkeit des Hintergrunds im aktiven Swing-Look-and-Feel. `"auto"` ist der Standard, wenn Sie `theme` weglassen.

Das Design wird beim Öffnen des Fensters festgelegt. Ein Wechsel zur Laufzeit ist nicht möglich; die Funktion `setTheme` von TerminalInk und WebInk gibt es in DesktopInk nicht.

## Aktualisierungszyklus

1. Der Benutzer interagiert mit einer Komponente.
2. Swing ruft den passenden NeoObjectPascal-Handler auf, der den globalen Zustand ändert.
3. Die Laufzeit zeichnet das Fenster neu: Sie ruft die Bildschirmfunktion erneut auf und ersetzt den Inhalt des Fensters durch den neuen Baum.

Neu gezeichnet wird nach `onClick` von `Button`, nach `onChange` von `Select`, `Checkbox` und einer Zelle von `Table`, nach `onRowClick`, nach `onSave` und nach dem `onClose` eines Modals.

::: info Textfelder behalten Fokus und Cursor
Das `onChange` von `TextInput`, `PasswordInput` und `TextArea` zeichnet das Fenster absichtlich **nicht** neu: Würde das Feld bei jedem Tastendruck ersetzt, verlöre es Fokus und Cursor. Der neue Wert steht bereits im Zustand und erscheint beim nächsten Ereignis, das neu zeichnet.
:::

Die Handler laufen im EDT (Event Dispatch Thread), dem Ereignis-Thread von Swing. Ein langsamer Handler friert das Fenster ein, bis er fertig ist.

## Bekannte Einschränkungen

- Es gibt keine Navigation zwischen Bildschirmen (`navigate`) und keinen Designwechsel zur Laufzeit (`setTheme`); beides existiert in TerminalInk und WebInk.
- Es gibt keine Diagramme (`Chart`); diese existieren in WebInk.
- Jedes Ereignis baut den gesamten Komponentenbaum neu auf. Sehr große Bildschirme können dadurch langsam werden.

Sehen Sie sich als Nächstes alle [DesktopInk-Komponenten](./components) an.
