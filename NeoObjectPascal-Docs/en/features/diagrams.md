# Diagrams (.draw)

The VS Code extension opens **`.draw`** files in a hand-drawn style diagram editor, the same one as [Excalidraw](https://excalidraw.com). You draw rectangles, diamonds, ellipses, arrows, lines, text and freehand strokes, and the diagram is saved in the project next to the code.

![Diagram editor](/screenshots/diagram-editor.jpg)

## Creating a diagram

1. Right-click a folder in the Explorer and choose **"New Diagram (.draw)"**, or run the command from the palette (`Cmd/Ctrl+Shift+P`).
2. Give the file a name. The diagram opens in the editor.

Any existing `.draw` file opens in the diagram editor when you click it.

## The `.draw` file

A `.draw` file is JSON (JavaScript Object Notation) in the same format as `.excalidraw` files: a list of elements, the background colour and the images pasted into the drawing. As a result:

- you can take a diagram to excalidraw.com and back (just rename the file extension);
- the file works well with Git, because the editor always writes the same format and does not rewrite the file when nothing changed;
- zoom, scroll position and selection are not saved: they belong to the screen, not to the diagram.

Saving, reverting unsaved changes and auto save work as for any file in VS Code. If the `.draw` file changes outside the editor (after a `git pull`, for example), the editor shows the new version.

## Exporting

The editor menu (the ☰ icon at the top left) has **Export as SVG…** and **Export as PNG…**. The same commands are in the palette as **"Export Diagram as SVG"** and **"Export Diagram as PNG"**, and the SVG (Scalable Vector Graphics) one is also at the top of the editor. VS Code asks where to save the image.

## Theme and language

- The theme follows VS Code (light or dark). To pin one, set `neoobjectpascal.draw.theme` to `light` or `dark`; the default is `auto`.
- The interface language follows the `neoobjectpascal.uiBuilder.language` setting (Portuguese, English, German, French or Italian).

## Limitations

- The editor works offline, so the shape libraries from the Excalidraw website are not available.
- Chinese, Japanese and Korean text uses the system font instead of the hand-drawn font.
- Pasted images are stored inside the `.draw` file, so large images make the file large.

The editor uses the `@excalidraw/excalidraw` library, released under the MIT (Massachusetts Institute of Technology) licence.
