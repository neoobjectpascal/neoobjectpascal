# Visueller UI-Builder (.xnpas)

Die VS-Code-Erweiterung enthält einen **visuellen Editor** nach dem Prinzip WYSIWYG (What You See Is What You Get), um Oberflächen **ohne Code** zu erstellen: für das Web (**WebInk**), für das Terminal (**TerminalInk**) und für native Desktop-Fenster (**DesktopInk**). Sie bauen den Bildschirm per Drag-and-drop zusammen, passen Eigenschaften und Ereignisse an, und der Editor erzeugt automatisch die passende `.npas`-Datei.

## Die `.xnpas`-Datei

Der Editor arbeitet mit **`.xnpas`**-Dateien. Eine solche Datei ist ein JSON-Dokument (JavaScript Object Notation), das das Bildschirmdesign enthält. Beim Speichern von `test.xnpas` **(re)generiert** der Editor die zugehörige `test.npas`. Die Synchronisierung läuft **in beide Richtungen**: Beim Speichern aktualisiert die neuere Datei die andere. Die generierte `.npas` trägt einen Hinweis, der sie als Datei des visuellen Editors kennzeichnet.

## Einen Bildschirm erstellen

1. Öffnen Sie die Befehlspalette (`Cmd/Strg+Umschalt+P`) und führen Sie **„New UI Builder File (.xnpas)"** aus.
2. Wählen Sie eine Vorlage: *WebInk - leer*, *WebInk - Dashboard*, *TerminalInk - leer*, *TerminalInk - Formular* oder *DesktopInk - leer* (ein natives Fenster mit Titel und Text).
3. Die Datei öffnet sich direkt im visuellen Editor.

## Aufbau des Editors

- **Palette** (links): die Komponenten des gewählten Ziels, gruppiert. Ziehen Sie eine auf die Arbeitsfläche.
- **Arbeitsfläche** (Mitte): eine originalgetreue Vorschau. Klicken zum Auswählen; eine platzierte Komponente ziehen, um sie **neu anzuordnen** (oder in einen anderen Container zu verschieben). Leere Container (etwa ein frisch eingefügtes `Grid`) zeigen eine gestrichelte Fläche mit dem Hinweis *Komponente hier ablegen*, breit genug zum Ablegen.
- **Inspektor** (rechts): Reiter **Eigenschaften**, **Zustand** und **Ereignisse**.
- **Symbolleiste**: der Umschalter zwischen **WebInk**, **TerminalInk** und **DesktopInk**, die Bildschirm-/Routenauswahl und **Live ausführen** (erzeugt und startet die `.npas`).

## Zustand und Ereignisse

- **Zustand**: Deklarieren Sie globale Variablen (Name, Typ und Anfangswert), die von Bildschirmen und Ereignissen gemeinsam genutzt werden.
- **Bibliotheken**: Listen Sie im selben Tab **Zustand** die Bibliotheken auf, die der Code der Ereignisse verwendet, etwa `internal.collections` (für `arraySize`, `arrayAppend` und `arraySlice`). Jede wird zu einer `uses`-Zeile direkt nach der Oberflächenbibliothek.
- **Ereignisse**: Für Props wie `onClick`, `onChange`, `onSubmit`, `onConfirm` und `onCancel` nutzen Sie den **hybriden Editor**: eine **No-Code-Aktion** (Variable erhöhen, Variable setzen, zu einem Bildschirm navigieren, den eingegebenen Wert verwenden) **oder** wechseln Sie zu **Code** und schreiben Sie NeoObjectPascal frei. Die generierte Funktion wird dort als Vorschau angezeigt.

## Ziele: WebInk, TerminalInk oder DesktopInk

Eine `.xnpas` ist vollständig **WebInk**, **TerminalInk** oder **DesktopInk**. Der Umschalter wechselt das Ziel (setzt den Baum zurück, da sich die Komponentensätze unterscheiden).

- **WebInk**: `Page`, `Container`, `Grid`, `Card`, `Navbar`, `Heading`, `Text`, `Badge`, `StatCard`, `Button`, `TextInput`, `Select`, `Checkbox`, `Table`, `List`, `Chart`, `Alert`, `ProgressBar` …
- **TerminalInk**: `VBox`, `HBox`, `Box`, `Text`, `Badge`, `TextInput`, `Select`, `MultiSelect`, `ConfirmInput`, `ProgressBar`, `StatusMessage`, `Alert`, Listen …
- **DesktopInk**: `Window`, `Container`, `Sidebar`, `Section`, `Grid`, `Row`, `Col`, `Card`, `Modal`, `Heading`, `Text`, `Badge`, `StatCard`, `Alert`, `Button`, `TextInput`, `PasswordInput`, `TextArea`, `Select`, `Checkbox`, `Form`, `Table`, `List`, `ProgressBar`, `Spinner` … (siehe [DesktopInk-Komponenten](../desktopink/components))

## Synchronisierung zwischen `.xnpas` und `.npas`

Beide Dateien bleiben in beide Richtungen synchron, und der Änderungszeitpunkt entscheidet: Die neuere Datei aktualisiert die andere. Die Regel gilt für das, was Sie in VS Code speichern, und auch für Änderungen außerhalb davon, etwa durch ein `git pull`, einen anderen Editor oder ein Skript.

- `test.xnpas` gespeichert? Die `test.npas` wird aus dem Design neu erzeugt.
- Eine generierte `test.npas` gespeichert? Die Änderungen fließen zurück in die `test.xnpas` und erscheinen im visuellen Editor.
- Hat sich eine der beiden außerhalb von VS Code geändert? Die neuere aktualisiert die andere, sobald die Änderung auf der Festplatte ankommt.
- Den visuellen Editor oder die `test.npas` geöffnet? Vor allem anderen werden die Zeitstempel verglichen, und die neuere Datei aktualisiert die andere.
- Hat der visuelle Editor ungespeicherte Änderungen? Der Import wird zurückgestellt: Der Editor warnt und wartet auf Speichern oder Rückgängig, statt Arbeit zu verwerfen, die nie auf der Festplatte ankam.
- Ist die `test.npas` mit ungespeicherten Änderungen geöffnet? Sie wird nicht überschrieben: Der Editor warnt, und was Sie speichern, gilt.

Bei Gleichstand gewinnt die `.xnpas` als kanonische Quelle des Designs.

### Was der Rückweg versteht

Das Zurücklesen einer `.npas` in das Design deckt genau das ab, was der Editor erzeugt: die `uses`-Klauseln (die der Oberflächenbibliothek und die der zusätzlichen Bibliotheken), die Zustandsvariablen, die Ereignisfunktionen, die Bildschirmfunktionen und den `render`-Aufruf. Daher die drei folgenden Regeln.

- Nur eine `.npas` mit der Kopfzeile einer generierten Datei wird zurückgelesen. Eine von Hand geschriebene Datei überschreibt die `.xnpas` nie.
- Wurde die Datei über diese Form hinaus verändert, warnt der Editor, lässt die `.xnpas` unberührt und bietet an, die `.npas` neu zu erzeugen.
- Kommentare und Code außerhalb der generierten Form überstehen den Rückweg nicht.

::: tip
Eine `test.xnpas` erzeugt eine `test.npas`. Führen Sie die `.npas` normal aus (Schaltfläche *Run*) oder nutzen Sie **Live ausführen** direkt im visuellen Editor.
:::

### Zurück zur Einbahnstraße

Die Einstellung **`neoobjectpascal.uiBuilder.sync`** nimmt `bidirectional` (Standard) oder `xnpasFirst`, womit die `.xnpas` die einzige Quelle bleibt und die `.npas` immer überschrieben wird.

## Sichtbarkeit, dynamische Daten und Fokus

Drei Funktionen lassen Bildschirme zur Laufzeit auf den Zustand reagieren.

### Die Eigenschaft `visible`

Jede Komponente hat im Inspektor das Steuerelement **Sichtbar**: *Immer* (Standard) oder *Bedingung (fx)*. Im Modus *Bedingung* geben Sie einen booleschen Ausdruck ein; die Komponente (und ihr Teilbaum) erscheint nur, wenn er wahr ist. Beispiel: ein `ConfirmInput`, das erst erscheint, nachdem der Name ausgefüllt wurde, mit der Bedingung `nome <> ""`.

### Daten aus Variablen (fx)

Datenfelder (`options` (Select/MultiSelect), `columns`/`rows` (Table), das Diagramm (Chart), `value` (ProgressBar), `items` (List) und die Wertfelder) haben eine **fx**-Schaltfläche. Aktiviert, nimmt das Feld keinen festen Wert mehr an, sondern bindet an den Namen einer **Variablen oder eines Ausdrucks**. So können Sie eine Komponente z. B. mit Daten aus einer API füllen statt mit von Hand eingegebenen Werten.

### Fokus in TerminalInk

TerminalInk-Eingabekomponenten (`TextInput`, `PasswordInput`, `EmailInput`, `ConfirmInput`, `Select`, `MultiSelect`) erhalten zwei Felder:

- **Schlüssel** (`key`): ein stabiler Bezeichner der Komponente.
- **Anfangsfokus** (`autoFocus`): setzt den Fokus bereits im ersten Frame darauf.

Außerdem bietet der Ereignis-Editor die Aktion **Komponente fokussieren**, die `focus("schlüssel")` erzeugt, praktisch, um z. B. den Fokus auf ein Feld zurückzugeben, wenn eine Bestätigung abgebrochen wird.

## Editorsprache

Der visuelle Editor ist **mehrsprachig**, in denselben 5 Sprachen wie die Dokumentation: **Português, English, Deutsch, Français, Italiano**. Ein Sprachauswahlfeld (Globus-Symbol) in der oberen Leiste schaltet die gesamte Editoroberfläche sofort um: Palette, Eigenschaften, Ereignisse, Hinweise und Meldungen.

Die Einstellung liegt unter **`neoobjectpascal.uiBuilder.language`** (global, dauerhaft). Der Standard ist **`auto`**, das der Anzeigesprache von VS Code folgt und auf Portugiesisch zurückfällt, wenn diese keine der fünf ist. Die Auswahl im Selektor schreibt diese Einstellung.
