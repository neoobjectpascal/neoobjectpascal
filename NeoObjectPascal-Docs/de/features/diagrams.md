# Diagramme (.draw)

Die VS-Code-Erweiterung öffnet **`.draw`**-Dateien in einem Diagrammeditor im handgezeichneten Stil, demselben wie [Excalidraw](https://excalidraw.com). Sie zeichnen Rechtecke, Rauten, Ellipsen, Pfeile, Linien, Text und Freihandstriche, und das Diagramm wird im Projekt neben dem Code gespeichert.

![Diagrammeditor](/screenshots/diagram-editor.jpg)

## Ein Diagramm anlegen

1. Klicken Sie im Explorer mit der rechten Maustaste auf einen Ordner und wählen Sie **"New Diagram (.draw)"**, oder führen Sie den Befehl über die Befehlspalette aus (`Cmd/Ctrl+Shift+P`).
2. Geben Sie der Datei einen Namen. Das Diagramm öffnet sich direkt im Editor.

Jede vorhandene `.draw`-Datei öffnet sich beim Anklicken im Diagrammeditor.

## Die Datei `.draw`

Eine `.draw`-Datei ist JSON (JavaScript Object Notation) im selben Format wie `.excalidraw`-Dateien: eine Liste von Elementen, die Hintergrundfarbe und die in die Zeichnung eingefügten Bilder. Daraus folgt:

- Ein Diagramm lässt sich zu excalidraw.com und zurück bringen (nur die Dateiendung ändern).
- Die Datei verträgt sich gut mit Git, weil der Editor immer dasselbe Format schreibt und die Datei nicht neu schreibt, wenn sich nichts geändert hat.
- Zoom, Bildlaufposition und Auswahl werden nicht gespeichert: Sie gehören zur Ansicht, nicht zum Diagramm.

Speichern, Verwerfen ungespeicherter Änderungen und automatisches Speichern funktionieren wie bei jeder Datei in VS Code. Ändert sich die `.draw`-Datei außerhalb des Editors (etwa nach einem `git pull`), zeigt der Editor die neue Fassung.

## Exportieren

Das Editormenü (das Symbol ☰ oben links) enthält **Als SVG exportieren…** und **Als PNG exportieren…**. Dieselben Befehle stehen in der Befehlspalette als **"Export Diagram as SVG"** und **"Export Diagram as PNG"**; der SVG-Befehl (Scalable Vector Graphics) erscheint auch oben im Editor. VS Code fragt, wo das Bild gespeichert werden soll.

## Design und Sprache

- Das Design folgt VS Code (hell oder dunkel). Um eines festzulegen, setzen Sie `neoobjectpascal.draw.theme` auf `light` oder `dark`; Standard ist `auto`.
- Die Sprache der Oberfläche folgt der Einstellung `neoobjectpascal.uiBuilder.language` (Portugiesisch, Englisch, Deutsch, Französisch oder Italienisch).

## Einschränkungen

- Der Editor arbeitet offline, daher sind die Formbibliotheken der Excalidraw-Website nicht verfügbar.
- Chinesischer, japanischer und koreanischer Text verwendet die Systemschrift statt der Handschrift.
- Eingefügte Bilder werden in der `.draw`-Datei gespeichert; große Bilder machen die Datei groß.

Der Editor verwendet die Bibliothek `@excalidraw/excalidraw` unter der MIT-Lizenz (Massachusetts Institute of Technology).
