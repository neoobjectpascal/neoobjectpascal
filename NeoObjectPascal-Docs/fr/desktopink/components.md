# Composants DesktopInk

Tous les composants suivent la convention `Composant(#{ props }, enfants)`, où les props forment un [littéral d'enregistrement](../language/variables-and-types) `#{ ... }`. Les enfants peuvent être une liste de composants ou un texte ; une valeur simple passée en argument devient le texte du composant.

N'importe quel composant accepte `visible: false` (il sort alors de la mise en page) ainsi que `width` et `height` pour fixer sa taille.

## Disposition

| Composant | Props principales |
| --- | --- |
| `Window`, `Container`, `Section`, `Col`, `Form` | `gap` (espace vertical entre les enfants, 10 par défaut) |
| `Row` | `gap` (espace horizontal, 16 par défaut) |
| `Grid` | `cols` (ou `columns`, 2 par défaut), `gap` |
| `Card` | `gap` ; dessine un panneau avec bordure |
| `Sidebar` | `width` (220 par défaut) |
| `Divider`, `Spacer` | `Spacer` accepte `width` et `height` |

```npas
Row(#{ gap: 24 }, [
    Sidebar(#{ width: 220 }, [
        Heading(#{ level: 3 }, "Menu"),
        Button(#{ variant: "primary" }, "Accueil"),
        Button(#{ variant: "secondary" }, "Paramètres")
    ]),
    Grid(#{ cols: 2, gap: 16 }, [
        Card(#{}, [ StatCard(#{ label: "Chiffre d'affaires", value: "50 k€" }) ]),
        Card(#{}, [ StatCard(#{ label: "Objectif", value: "78 %" }) ])
    ])
])
```

## Texte et état

| Composant | Props principales |
| --- | --- |
| `Heading` | `level` (1 est le plus grand) |
| `Text` | le texte vient des enfants |
| `Badge` | texte court mis en évidence |
| `Alert` | `variant` : `"info"` (par défaut), `"error"` ou `"destructive"` |
| `StatCard` | `label`, `value` |
| `ProgressBar` | `value` (de 0 à 100), `showValue` |
| `Spinner` | indicateur d'activité |

```npas
Heading(#{ level: 1 }, "Tableau de bord")
Text(#{}, "Résumé de la période.")
Alert(#{ variant: "error" }, "Connexion impossible.")
ProgressBar(#{ value: 60, showValue: true })
```

## Saisie

| Composant | Props | Événement |
| --- | --- | --- |
| `Button` | `variant` (`"primary"` ou `"secondary"`), `disabled`, `closeModal` | `onClick()` |
| `TextInput`, `PasswordInput` | `value`, `placeholder`, `autoFocus` | `onChange(texte)` |
| `TextArea` | `value`, `rows` | `onChange(texte)` |
| `Select` | `options` (liste), `value`, `disabled` | `onChange(option)` |
| `Checkbox` | `checked` ; le libellé vient des enfants | `onChange(coché)` |

```npas
Text(#{}, "Nom complet"),
TextInput(#{ value: nom, placeholder: "Votre nom", onChange: majNom }),
Select(#{ options: ["Admin", "Éditeur", "Lecteur"], value: profil, onChange: majProfil }),
Checkbox(#{ checked: actif, onChange: majActif }, "Compte actif")
```

::: tip Quand la fenêtre est redessinée
Le `onChange` d'un `Select` ou d'un `Checkbox` redessine la fenêtre, comme un `onClick`. Le `onChange` de `TextInput`, `PasswordInput` et `TextArea` met l'état à jour **sans** redessiner, pour que le champ garde le focus et la position du curseur pendant la frappe.
:::

## Données

| Composant | Props | Événements |
| --- | --- | --- |
| `Table` | `columns` (ou `headers`), `rows` (liste de listes), `selectedRow`, `editable`, `editors` | `onRowClick(ligne)`, `onChange(ligne, colonne, ancien, nouveau)`, `onSave(données)` |
| `List` | `options` (liste) ; sans `options`, utilise le texte des enfants | aucun |

Avec `editable: true`, les cellules sont modifiables. `editors` définit un éditeur par colonne ; aujourd'hui, seul l'éditeur à liste d'options est pris en charge. Chaque modification de cellule appelle `onChange`, puis la fenêtre est redessinée. Avec `onSave`, la table reçoit un bouton « Salvar alteracoes » qui transmet les lignes sous forme de texte, une par ligne, avec les colonnes séparées par ` | `.

```npas
Table(#{
    columns: ["Nom", "Profil", "Statut"],
    rows: [["Ana", "Admin", "Actif"], ["Bruno", "Éditeur", "Inactif"]],
    editable: true,
    editors: #{ Statut: #{ options: ["Actif", "Inactif"] } },
    onChange: surChangementCellule,
    onSave: surEnregistrement
})

List(#{ options: ["Pommes", "Poires", "Prunes"] })
```

## Modal

```npas
Modal(#{ open: modalOuvert, title: "Confirmer", onClose: fermerModal, closeOnEscape: true }, [
    Text(#{}, "Voulez-vous continuer ?"),
    Button(#{ closeModal: true }, "Annuler")
])
```

- Le modal s'affiche par-dessus la fenêtre, sur un fond assombri qui bloque les clics et le défilement.
- Il n'est affiché que si `open` est vrai. Si plusieurs modaux sont ouverts, c'est le dernier qui apparaît.
- Échap ferme le modal quand `closeOnEscape` est vrai (valeur par défaut). Les boutons avec `closeModal: true` le ferment aussi.
- À la fermeture, `onClose` est appelé et la fenêtre est redessinée ; le handler fait en général `modalOuvert := false`.

Le contrat `open`, `onClose` et `closeOnEscape` est le même que dans TerminalInk et WebInk.

## Intégration avec l'éditeur visuel

L'éditeur `.xnpas` de VS Code prend en charge DesktopInk comme troisième cible, à côté de WebInk et TerminalInk, et génère le code `.npas` correspondant. La commande **New UI** propose aussi un modèle « DesktopInk - vierge » pour partir d'une fenêtre vide.

Consultez le guide [Éditeur visuel d'interfaces (.xnpas)](../features/ui-builder).
