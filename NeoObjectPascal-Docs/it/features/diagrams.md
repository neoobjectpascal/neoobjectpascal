# Diagrammi (.draw)

L'estensione per VS Code apre i file **`.draw`** in un editor di diagrammi con il tratto disegnato a mano, lo stesso di [Excalidraw](https://excalidraw.com). Disegni rettangoli, rombi, ellissi, frecce, linee, testo e tratti a mano libera, e il diagramma resta salvato nel progetto accanto al codice.

![Editor di diagrammi](/screenshots/diagram-editor.jpg)

## Creare un diagramma

1. Fai clic con il tasto destro su una cartella in Explorer e scegli **"New Diagram (.draw)"**, oppure esegui il comando dalla palette (`Cmd/Ctrl+Shift+P`).
2. Dai un nome al file. Il diagramma si apre direttamente nell'editor.

Qualsiasi file `.draw` esistente si apre nell'editor di diagrammi quando ci fai clic.

## Il file `.draw`

Un file `.draw` è JSON (JavaScript Object Notation) nello stesso formato dei file `.excalidraw`: un elenco di elementi, il colore di sfondo e le immagini incollate nel disegno. Di conseguenza:

- puoi portare un diagramma su excalidraw.com e riportarlo indietro (basta cambiare l'estensione del file);
- il file funziona bene con Git, perché l'editor scrive sempre lo stesso formato e non riscrive il file quando non è cambiato nulla;
- zoom, posizione di scorrimento e selezione non vengono salvati: appartengono alla vista, non al diagramma.

Salvataggio, annullamento delle modifiche non salvate e salvataggio automatico funzionano come per qualsiasi file di VS Code. Se il file `.draw` cambia fuori dall'editor (dopo un `git pull`, per esempio), l'editor mostra la nuova versione.

## Esportare

Il menu dell'editor (l'icona ☰ in alto a sinistra) offre **Esporta come SVG…** ed **Esporta come PNG…**. Gli stessi comandi sono nella palette come **"Export Diagram as SVG"** ed **"Export Diagram as PNG"**, e quello per SVG (Scalable Vector Graphics) compare anche in cima all'editor. VS Code chiede dove salvare l'immagine.

## Tema e lingua

- Il tema segue quello di VS Code (chiaro o scuro). Per fissarne uno, imposta `neoobjectpascal.draw.theme` su `light` o `dark`; il valore predefinito è `auto`.
- La lingua dell'interfaccia segue l'impostazione `neoobjectpascal.uiBuilder.language` (portoghese, inglese, tedesco, francese o italiano).

## Limiti

- L'editor funziona offline, quindi le librerie di forme del sito di Excalidraw non sono disponibili.
- Il testo in cinese, giapponese o coreano usa il carattere di sistema invece di quello scritto a mano.
- Le immagini incollate sono salvate dentro il file `.draw`, quindi immagini grandi rendono il file grande.

L'editor usa la libreria `@excalidraw/excalidraw`, distribuita con licenza MIT (Massachusetts Institute of Technology).
