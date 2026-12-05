# Débogueur et extension VS Code

Au-delà du framework de tests, NeoObjectPascal offre des outils pour investiguer, éditer et exécuter du code : un **débogueur interactif**, avec un mode DAP (Debug Adapter Protocol) pour les éditeurs, et des **extensions pour VS Code**. Ce guide présente les deux.

## Débogueur interactif

Pour déboguer un programme pas à pas, exécutez-le avec le drapeau `-d` (ou `--debug`) :

```bash
java -jar neoobjectpascal.jar -d programa.npas
```

L'interpréteur ouvre un REPL (Read-Eval-Print Loop) interactif où vous contrôlez l'exécution. Les commandes principales :

| Commande | Action |
|---------|------|
| `b <linha>` | ajoute un point d'arrêt sur la ligne |
| `d <linha>` | supprime le point d'arrêt de la ligne |
| `list` | liste les points d'arrêt actifs |
| `c`, `continue` | continue jusqu'au prochain point d'arrêt |
| `s`, `step` | exécute la ligne suivante (step over) |
| `i`, `into` | entre dans la fonction appelée (step into) |
| `o`, `out` | sort de la fonction actuelle (step out) |
| `p <var>` | affiche la valeur d'une variable |
| `vars` | liste toutes les variables de la portée actuelle |
| `w <var>` | surveille (watch) les changements d'une variable |
| `set <var> <valor>` | modifie la valeur d'une variable à l'exécution |
| `stack` | affiche la pile d'appels |
| `q`, `quit` | termine le débogueur et le programme |

### Une session d'exemple

Considérez le programme ci-dessous :

```npas
var x: Integer;
var y: Integer;
var resultado: Integer;

begin
    x := 10;
    y := 20;
    resultado := x + y;
    WriteLn("resultado = ", resultado);
end.
```

Nous plaçons un point d'arrêt sur la ligne de la somme, observons `x`, inspectons des valeurs et modifions même une variable avant de continuer :

<Output>
debug> b 8
✓ Breakpoint adicionado na linha 8

debug> w x
✓ Watching variável: x

debug> c

⏸ PAUSADO na linha 8
  resultado := x + y;

debug> p x
x = 10 (tipo: INTEGER)

debug> vars
Variáveis locais:
  x = 10 (tipo: INTEGER)
  y = 20 (tipo: INTEGER)
  resultado = null (tipo: INTEGER)

debug> set x 50
✓ x = 50 (anterior: 10)

debug> c
resultado = 70
</Output>

::: tip Stratégie de points d'arrêt
Placez des points d'arrêt en début de boucles, sur les conditions `if` importantes, les appels de fonction et les points de retour. Combinez `w` (watch) avec `s` (step) pour suivre exactement quand et où une variable change.
:::

### Mode DAP pour les éditeurs

Pour un débogage graphique au sein d'un éditeur, l'interpréteur expose un serveur **DAP**, le protocole que VS Code et d'autres éditeurs utilisent pour les points d'arrêt visuels, l'inspection de variables et le contrôle pas à pas :

```bash
java -jar neoobjectpascal.jar --dap
```

Dans ce mode, l'interpréteur n'exécute pas de REPL textuel : il attend qu'un client DAP (comme VS Code) se connecte. Vous définissez des points d'arrêt en cliquant dans la marge de l'éditeur, et vous utilisez les boutons continuer/step/inspecter de l'interface elle-même. Normalement, vous ne lancez pas le mode DAP à la main : l'extension VS Code le fait pour vous.

Le **Step Into (F7)** entre dans le corps des méthodes de classe et des fonctions de votre projet (y compris lorsqu'elles sont définies dans un autre fichier importé via `uses`), en ouvrant le fichier et la ligne corrects. La **Call Stack** affiche chaque frame de la pile (`Classe.metodo`, les fonctions et `main`) avec son fichier et sa ligne ; l'onglet **Variables** affiche les variables locales du frame sélectionné, y compris `self` à l'intérieur d'une méthode. Utilisez **Step Over** pour exécuter un appel sans y entrer et **Step Out** pour revenir à l'appelant.

Pendant une pause, survolez une variable dans l'éditeur pour voir sa valeur. Dans le panneau **Variables**, l'action **Set Value** modifie la valeur d'une variable avant de reprendre l'exécution, comme la commande `set` du débogueur en mode texte.

::: tip Débogage dans VS Code
Lors du débogage depuis VS Code, la sortie du programme (`WriteLn`) apparaît dans la **console de débogage** pendant l'exécution. La résolution des modules est ancrée sur le répertoire du programme, si bien que déboguer un programme qui fait `uses dossier.module` fonctionne comme prévu. En revanche, l'**entrée interactive (`ReadLn`) n'est PAS disponible pendant le débogage** : elle renvoie une valeur par défaut. Pour les programmes interactifs, utilisez **Run** plutôt que le débogueur.
:::

## Extension VS Code

NeoObjectPascal propose trois extensions pour **VS Code** qui transforment l'éditeur en un environnement de développement complet :

### 1. NeoObjectPascal (`alvarobrito.neoobjectpascal`)

L'extension principale inclut :

- **Coloration syntaxique** pour les fichiers `.npas` et `.test.npas`.
- **Interpréteur embarqué** : l'extension embarque le JAR (Java ARchive) de l'interpréteur (dans `VS-Code-Extension/bin/`), vous n'avez donc pas besoin de configurer à la main le chemin de l'interpréteur.
- **Commandes** pour exécuter, tester et déboguer sans quitter l'éditeur.

Les commandes sont disponibles via la palette de commandes (`Cmd/Ctrl+Shift+P`) :

| Commande | Action |
|---------|------|
| `neoobjectpascal.run` | exécute le fichier `.npas` actuel |
| `neoobjectpascal.debug` | démarre le débogueur (via DAP) sur le fichier actuel |
| `neoobjectpascal.runTest` | exécute le fichier `.test.npas` actuel |
| `neoobjectpascal.runAllTests` | exécute tous les tests du projet de manière récursive |
| `neoobjectpascal.build` | génère un exécutable natif (exe/app/bin) du projet ; voir [Créer des exécutables natifs](./building-executables) |

L'exécution dans le cloud, inachevée, a été retirée de l'extension.

### 2. NeoObjectPascal RealCoder (`alvarobrito.neoobjectpascal-realcoder`)

Thème sombre inspiré de Monokai, avec un fond noir pur et des couleurs néon intenses pour la syntaxe.

### 3. NeoObjectPascal RealCoder Icons (`alvarobrito.neoobjectpascal-realcoder-icons`)

Thème d'icônes néon pour VS Code, avec prise en charge des fichiers NeoObjectPascal (`.npas`), inspiré de Material Icon Theme.

::: tip Flux recommandé
Écrivez le code avec la coloration et l'autocomplétion, exécutez `neoobjectpascal.runTest` pour valider le fichier ouvert, et utilisez `neoobjectpascal.debug` pour suivre l'exécution avec des points d'arrêt visuels. Le tout avec le JAR déjà fourni avec l'extension.
:::

## Prochaines étapes

Vous connaissez désormais les outils de débogage et l'extension VS Code de NeoObjectPascal. Pour consulter la syntaxe complète du langage en un seul endroit, poursuivez avec la [Référence du langage](../reference/language-reference).
