# Bibliothèques internes

NeoObjectPascal est livré avec cinq bibliothèques prêtes à l'emploi, empaquetées dans l'interpréteur lui-même. Elles couvrent des tâches courantes de **texte, mathématiques, dates, fichiers et collections**. Chargez-en n'importe laquelle avec le préfixe `internal.` :

```npas
uses internal.string, internal.math, internal.datetime;

begin
    WriteLn(toUpperCase("neo"));
    WriteLn(factorial(5));
    WriteLn(getMonthName(7));
end.
```

<Output>
NEO
120
Julho
</Output>

Comme elles sont chargées depuis l'intérieur du JAR (Java ARchive) de l'interpréteur, elles sont toujours disponibles, quel que soit le répertoire du projet. Consultez [Modules et uses](./modules) pour la mécanique de `uses`.

## `internal.string`

Fonctions pour inspecter, formater et transformer des chaînes.

| Fonction | Description |
| ------ | --------- |
| `isEmpty(s)` / `isNotEmpty(s)` | Vérifie si la chaîne est (ou non) vide |
| `strLength(s)` | Longueur de la chaîne |
| `toUpperCase(s)` / `toLowerCase(s)` | Convertit en majuscules / minuscules |
| `trim(s)` | Supprime les espaces aux extrémités |
| `repeat(s, count)` | Répète la chaîne `count` fois |
| `join(sep, s1, s2)` | Joint 2 chaînes avec un séparateur |
| `join3(sep, s1, s2, s3)` / `join4(...)` | Joint 3 ou 4 chaînes |
| `quote(s)` / `singleQuote(s)` | Entoure de guillemets doubles / simples |
| `bracket(s)` / `parenthesize(s)` | Entoure de crochets / parenthèses |
| `inStr(haystack, needle)` | Position de la sous-chaîne (base 1 ; 0 si absente) |
| `contains(haystack, needle)` | Si elle contient la sous-chaîne |
| `startsWith(s, prefix)` / `endsWith(s, suffix)` | Si elle commence / termine par le fragment |
| `subString(s, from, len)` | Extrait `len` caractères à partir de `from` (base 1) |
| `replaceStr(s, from, to)` | Remplace toutes les occurrences de `from` par `to` |
| `intToStr(n)` / `strToInt(s)` | Convertit entre entier et chaîne |

```npas
uses internal.string;

begin
    WriteLn(quote("NeoObjectPascal"));
    WriteLn(repeat("*", 3));
    WriteLn(contains("NeoObjectPascal", "Pascal"));
    WriteLn(join(" ", "João", "Silva"));
end.
```

<Output>
"NeoObjectPascal"
***
true
João Silva
</Output>

## `internal.math`

Fonctions mathématiques pour les entiers.

| Fonction | Description |
| ------ | --------- |
| `abs(x)` | Valeur absolue |
| `max(a, b)` / `min(a, b)` | Plus grand / plus petit entre deux valeurs |
| `square(x)` / `cube(x)` | Carré / cube |
| `factorial(n)` | Factorielle de `n` |
| `fibonacci(n)` | N-ième nombre de Fibonacci |
| `isEven(n)` / `isOdd(n)` | Si pair / impair |
| `gcd(a, b)` / `lcm(a, b)` | Plus grand commun diviseur / plus petit commun multiple |
| `sign(x)` | Signe du nombre (-1, 0 ou 1) |
| `clamp(value, minVal, maxVal)` | Borne `value` à l'intervalle `[minVal, maxVal]` |

```npas
uses internal.math;

begin
    WriteLn(abs(-15));
    WriteLn(factorial(5));
    WriteLn(gcd(24, 36));
    WriteLn(clamp(120, 0, 100));
end.
```

<Output>
15
120
12
100
</Output>

## `internal.datetime`

Fonctions pour obtenir, valider, formater et calculer des dates et des heures.

| Catégorie | Fonctions |
| --------- | ------- |
| Date/heure actuelle | `getCurrentYear`, `getCurrentMonth`, `getCurrentDay`, `getCurrentHour`, `getCurrentMinute`, `getCurrentSecond` |
| Formatage | `formatDate(y, m, d)`, `formatTime(h, m, s)`, `getCurrentDate`, `getCurrentTime`, `getCurrentDateTime` |
| Validation | `isLeapYear(year)`, `isValidDate(y, m, d)`, `isValidTime(h, m, s)` |
| Calcul | `getDaysInMonth(y, m)`, `getAge(ano, mes, dia)`, `addDays(...)`, `addMonths(...)`, `addYears(...)` |
| Noms | `getMonthName`, `getMonthNameEn`, `getDayOfWeekName`, `getDayOfWeekNameEn` |

```npas
uses internal.datetime;

begin
    WriteLn("Ano atual: ", getCurrentYear());
    WriteLn("2024 é bissexto? ", isLeapYear(2024));
    WriteLn("Dias em fevereiro/2024: ", getDaysInMonth(2024, 2));
    WriteLn("Nome do mês 10: ", getMonthName(10));
end.
```

<Output>
Ano atual: 2026
2024 é bissexto? true
Dias em fevereiro/2024: 29
Nome do mês 10: Outubro
</Output>

## `internal.file`

Fonctions pour travailler avec les chemins et les fichiers.

| Catégorie | Fonctions |
| --------- | ------- |
| Composants du chemin | `getFileExtension`, `getFileName`, `getFileNameWithoutExtension`, `getParentDirectory`, `joinPath` |
| Normalisation | `normalizePath`, `isAbsolutePath`, `isRelativePath` |
| Validation de nom | `isValidFilename`, `sanitizeFilename`, `createTempFilename` |
| Système de fichiers | `fileExists`, `directoryExists`, `isFile`, `isDirectory`, `getFileSize` |
| Classification | `isTextFile`, `isBinaryFile`, `formatFileSize` |

```npas
uses internal.file;

begin
    WriteLn(getFileExtension("relatorio.pdf"));
    WriteLn(getFileName("/docs/notas.txt"));
    WriteLn(joinPath("docs", "notas.txt"));
    WriteLn(isTextFile("dados.csv"));
end.
```

<Output>
.pdf
notas.txt
docs/notas.txt
true
</Output>

## `internal.collections`

Fonctions pour manipuler les tableaux natifs du langage. Les indices commencent à 0, comme dans `a[0]`, et aucune fonction ne modifie le tableau reçu : celles qui transforment renvoient toujours un **nouveau** tableau. Un argument du mauvais type (par exemple un nombre à la place d'un tableau) lève une erreur que vous pouvez capturer avec `try/catch`.

| Fonction | Description |
| ------ | --------- |
| `createArray()` | Crée un tableau vide |
| `arraySize(arr)` | Nombre d'éléments |
| `arrayIsEmpty(arr)` / `arrayIsNotEmpty(arr)` | Si le tableau est (ou non) vide |
| `arrayFirst(arr)` / `arrayLast(arr)` | Premier / dernier élément (valeur nulle, affichée `null`, si le tableau est vide) |
| `arrayContains(arr, v)` | Si `v` est présent |
| `arrayIndexOf(arr, v)` | Indice de la première occurrence de `v` (`-1` si absent) |
| `arrayCount(arr, v)` | Nombre d'occurrences de `v` |
| `arrayReverse(arr)` | Éléments en ordre inverse |
| `arraySlice(arr, start, end)` | Éléments de `start` jusqu'à `end` exclu |
| `arraySort(arr)` / `arraySortDesc(arr)` | Tri croissant / décroissant |
| `arrayUnique(arr)` | Retire les doublons en gardant la première occurrence |
| `arrayConcat(a, b)` | Éléments de `a` suivis de ceux de `b` |
| `arrayAppend(arr, v)` | Copie de `arr` avec `v` ajouté à la fin |
| `arraySum(arr)` | Somme (`Integer` si tous les éléments sont entiers, sinon `Real`) |
| `arrayAverage(arr)` | Moyenne en `Real` (erreur si le tableau est vide) |
| `arrayMax(arr)` / `arrayMin(arr)` | Plus grand / plus petit élément |
| `arrayJoin(arr, sep)` | Chaîne avec les éléments séparés par `sep` |
| `arrayMap(arr, f)` | Applique `f` à chaque élément |
| `arrayFilter(arr, f)` | Garde les éléments pour lesquels `f` renvoie `true` |
| `arrayReduce(arr, f, initial)` | Accumule avec `f(acc, item)` à partir de `initial` |
| `arrayForEach(arr, f)` | Appelle `f` pour chaque élément |
| `arrayRange(start, end)` | Entiers de `start` à `end`, bornes incluses |
| `arrayFill(size, value)` | Tableau de `size` éléments valant `value` |
| `arrayZip(a, b)` | Paires `[a[i], b[i]]` |
| `arrayPartition(arr, size)` | Découpe en blocs de `size` éléments |

Les fonctions passées à `arrayMap`, `arrayFilter`, `arrayReduce` et `arrayForEach` sont des fonctions ordinaires, désignées par leur nom sans parenthèses :

```npas
uses internal.collections;

function dobro(n: Integer): Integer
begin
    return n * 2;
end;

function ehPar(n: Integer): Boolean
begin
    return n mod 2 = 0;
end;

function somar(acc: Integer, item: Integer): Integer
begin
    return acc + item;
end;

var notas: Array;
var ordenadas: Array;

begin
    notas := [7, 3, 9, 3, 5];
    ordenadas := arraySort(notas);
    WriteLn("Original: ", arrayJoin(notas, ", "));
    WriteLn("Ordenadas: ", arrayJoin(ordenadas, ", "));
    WriteLn("Sem repetição: ", arrayJoin(arrayUnique(notas), ", "));
    WriteLn("Primeira e última: ", arrayFirst(notas), " e ", arrayLast(notas));
    WriteLn("Posição do 9: ", arrayIndexOf(notas, 9));
    WriteLn("Quantos 3: ", arrayCount(notas, 3));
    WriteLn("Fatia [1, 3): ", arrayJoin(arraySlice(notas, 1, 3), ", "));
    WriteLn("Dobros: ", arrayJoin(arrayMap(notas, dobro), ", "));
    WriteLn("Pares de 1 a 10: ", arrayJoin(arrayFilter(arrayRange(1, 10), ehPar), ", "));
    WriteLn("Soma: ", arraySum(notas), " | Média: ", arrayAverage(notas));
    WriteLn("Reduce: ", arrayReduce(notas, somar, 0));
    WriteLn("Máximo: ", arrayMax(notas), " | Mínimo: ", arrayMin(notas));
    WriteLn("Blocos de 2: ", arraySize(arrayPartition(notas, 2)));
end.
```

<Output>
Original: 7, 3, 9, 3, 5
Ordenadas: 3, 3, 5, 7, 9
Sem repetição: 7, 3, 9, 5
Primeira e última: 7 e 5
Posição do 9: 2
Quantos 3: 2
Fatia [1, 3): 3, 9
Dobros: 14, 6, 18, 6, 10
Pares de 1 a 10: 2, 4, 6, 8, 10
Soma: 27 | Média: 5.4
Reduce: 27
Máximo: 9 | Mínimo: 3
Blocos de 2: 3
</Output>

Remarquez que `notas` garde son ordre d'origine après `arraySort` : le tableau trié est un nouveau tableau.

::: tip Tableaux natifs
Dans la plupart des cas, les tableaux natifs du langage (`[10, 20, 30]`, index `a[0]`, `for x in a do`) suffisent. Voir [Tableaux](../language/arrays). La bibliothèque `internal.collections` les complète avec des utilitaires nommés.
:::

## Combiner les bibliothèques

Rien n'empêche de charger plusieurs bibliothèques à la fois et de les combiner librement :

```npas
uses internal.string, internal.math;

begin
    WriteLn(quote(intToStr(square(8))));
end.
```

<Output>
"64"
</Output>

---

Ensuite, assurez la qualité de votre code avec [Tests unitaires](../testing/unit-testing).
