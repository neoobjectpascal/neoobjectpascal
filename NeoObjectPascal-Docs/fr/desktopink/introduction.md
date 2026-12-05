# DesktopInk : introduction

**DesktopInk** crée des fenêtres de bureau natives à partir d'un programme NeoObjectPascal. C'est le troisième framework d'interface du langage, à côté de TerminalInk (terminal) et de WebInk (navigateur), et il suit le même modèle : l'état vit dans des variables globales, les handlers sont des fonctions ordinaires et l'écran est une fonction qui renvoie un arbre de composants. La fenêtre est dessinée avec Swing, sans dépendance externe.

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
        Heading(#{ level: 1 }, "Compteur"),
        Text(#{}, "Clics : " + cliques),
        Button(#{ onClick: contar }, "Ajouter")
    ]);
end;

begin
    cliques := 0;
    render(#{ principal: tela }, #{ title: "Compteur", width: 480, height: 320, centered: true });
end.
```

- `uses desktopink;` enregistre les composants et la fonction `render`.
- `render(écrans, options)` ouvre la fenêtre et bloque jusqu'à sa fermeture. La première fonction de `écrans` est l'écran affiché.
- Dans un environnement sans écran (par exemple un serveur de CI (Continuous Integration)), `render` n'ouvre rien, affiche un avertissement dans le terminal et rend la main.

::: tip TerminalInk, WebInk et DesktopInk ne se mélangent pas
Un programme utilise un seul framework d'interface. Combiner `desktopink` avec `terminalink` ou `webink` produit une erreur.
:::

## Options de rendu

Le deuxième argument de `render` accepte ces options :

| Option | Défaut | Effet |
| --- | --- | --- |
| `title` | `"DesktopInk"` | Titre de la fenêtre |
| `width`, `height` | `960`, `720` | Taille initiale en pixels |
| `centered` | `true` | Centre la fenêtre à l'écran (ignoré avec `maximized`) |
| `maximized` | `false` | Ouvre la fenêtre maximisée |
| `theme` | `"auto"` | `"light"`, `"dark"`, `"system"` ou `"auto"` |

## Thème

Le thème définit 13 couleurs sémantiques (fond, texte, primaire, secondaire, bordure, destructive, etc.), en version claire et en version sombre. `"light"` et `"dark"` imposent l'une des deux. `"system"` et `"auto"` suivent l'apparence du système : ils choisissent entre les deux selon la luminosité du fond du Look and Feel actif. `"auto"` est la valeur par défaut.

Le thème est fixé à l'ouverture de la fenêtre ; il ne change pas pendant l'exécution.

## Composants

DesktopInk propose des composants de mise en page, de texte, de saisie, de données et une fenêtre modale. Consultez la [liste complète des composants](./components).

## Cycle de mise à jour

1. L'utilisateur interagit avec un composant.
2. Swing appelle le handler NeoObjectPascal correspondant, qui modifie l'état global.
3. Le runtime redessine : il rappelle la fonction de l'écran et remplace le contenu de la fenêtre par le nouvel arbre.

Ces événements redessinent la fenêtre : `onClick` de `Button`, `onChange` de `Select`, de `Checkbox` et d'une cellule de `Table`, `onRowClick`, `onSave` et le `onClose` du modal.

Le `onChange` de `TextInput`, `PasswordInput` et `TextArea` ne redessine pas la fenêtre, et c'est voulu : remplacer le champ à chaque frappe lui ferait perdre le focus et la position du curseur. La nouvelle valeur est déjà dans l'état et apparaît au prochain événement qui redessine.

Les handlers s'exécutent sur l'EDT (Event Dispatch Thread), le thread d'événements de Swing. Un handler lent fige la fenêtre jusqu'à ce qu'il se termine.

## Limites connues

- Il n'y a ni navigation entre écrans (`navigate`) ni changement de thème pendant l'exécution (`setTheme`), qui existent dans TerminalInk et WebInk.
- Il n'y a pas de graphiques (`Chart`), qui existent dans WebInk.
- Chaque événement reconstruit tout l'arbre de composants ; les écrans très chargés peuvent devenir lents.
- L'éditeur visuel génère des programmes DesktopInk à partir de fichiers `.xnpas` ; l'interpréteur ne lit pas les `.xnpas` directement.

Ensuite, découvrez tous les [composants DesktopInk](./components).
