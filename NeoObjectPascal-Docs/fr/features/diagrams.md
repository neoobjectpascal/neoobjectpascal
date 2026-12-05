# Diagrammes (.draw)

L'extension VS Code ouvre les fichiers **`.draw`** dans un éditeur de diagrammes au trait dessiné à la main, le même que celui d'[Excalidraw](https://excalidraw.com). Vous dessinez des rectangles, des losanges, des ellipses, des flèches, des lignes, du texte et des traits libres, et le diagramme est enregistré dans le projet, à côté du code.

![Éditeur de diagrammes](/screenshots/diagram-editor.jpg)

## Créer un diagramme

1. Faites un clic droit sur un dossier de l'explorateur et choisissez **"New Diagram (.draw)"**, ou lancez la commande depuis la palette (`Cmd/Ctrl+Shift+P`).
2. Donnez un nom au fichier. Le diagramme s'ouvre directement dans l'éditeur.

Tout fichier `.draw` existant s'ouvre dans l'éditeur de diagrammes quand vous cliquez dessus.

## Le fichier `.draw`

Un fichier `.draw` est du JSON (JavaScript Object Notation) au même format que les fichiers `.excalidraw` : une liste d'éléments, la couleur de fond et les images collées dans le dessin. Par conséquent :

- vous pouvez emporter un diagramme sur excalidraw.com et le rapporter (il suffit de changer l'extension du fichier) ;
- le fichier s'accorde bien avec Git, car l'éditeur écrit toujours le même format et ne réécrit pas le fichier quand rien n'a changé ;
- le zoom, la position de défilement et la sélection ne sont pas enregistrés : ils appartiennent à l'affichage, pas au diagramme.

L'enregistrement, l'annulation des modifications non enregistrées et l'enregistrement automatique fonctionnent comme pour tout fichier de VS Code. Si le fichier `.draw` change en dehors de l'éditeur (après un `git pull`, par exemple), l'éditeur affiche la nouvelle version.

## Exporter

Le menu de l'éditeur (l'icône ☰ en haut à gauche) propose **Exporter en SVG…** et **Exporter en PNG…**. Les mêmes commandes figurent dans la palette sous les noms **"Export Diagram as SVG"** et **"Export Diagram as PNG"**, et celle du SVG (Scalable Vector Graphics) apparaît aussi en haut de l'éditeur. VS Code demande où enregistrer l'image.

## Thème et langue

- Le thème suit celui de VS Code (clair ou sombre). Pour en imposer un, réglez `neoobjectpascal.draw.theme` sur `light` ou `dark` ; la valeur par défaut est `auto`.
- La langue de l'interface suit le réglage `neoobjectpascal.uiBuilder.language` (portugais, anglais, allemand, français ou italien).

## Limites

- L'éditeur fonctionne hors ligne : les bibliothèques de formes du site d'Excalidraw ne sont donc pas disponibles.
- Le texte en chinois, en japonais ou en coréen utilise la police du système au lieu de la police manuscrite.
- Les images collées sont stockées dans le fichier `.draw` ; de grandes images donnent un gros fichier.

L'éditeur utilise la bibliothèque `@excalidraw/excalidraw`, distribuée sous la licence MIT (Massachusetts Institute of Technology).
