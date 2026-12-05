# Interne Bibliotheken

NeoObjectPascal wird mit fünf einsatzbereiten Bibliotheken ausgeliefert, die im Interpreter selbst eingebettet sind. Sie decken gängige Aufgaben rund um **Text, Mathematik, Datumsangaben, Dateien und Sammlungen** ab. Laden Sie eine beliebige davon mit dem Präfix `internal.`:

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

Da sie aus dem JAR (Java Archive) heraus geladen werden, sind sie unabhängig vom Projektverzeichnis immer verfügbar. Siehe [Module und uses](./modules) für die Funktionsweise von `uses`.

## `internal.string`

Funktionen zum Inspizieren, Formatieren und Umwandeln von Zeichenketten.

| Funktion | Beschreibung |
| ------ | --------- |
| `isEmpty(s)` / `isNotEmpty(s)` | Prüft, ob die Zeichenkette (nicht) leer ist |
| `strLength(s)` | Länge der Zeichenkette |
| `toUpperCase(s)` / `toLowerCase(s)` | Wandelt in Groß- / Kleinbuchstaben um |
| `trim(s)` | Entfernt Leerzeichen an den Rändern |
| `repeat(s, count)` | Wiederholt die Zeichenkette `count`-mal |
| `join(sep, s1, s2)` | Verbindet 2 Zeichenketten mit einem Trennzeichen |
| `join3(sep, s1, s2, s3)` / `join4(...)` | Verbindet 3 oder 4 Zeichenketten |
| `quote(s)` / `singleQuote(s)` | Umschließt mit doppelten / einfachen Anführungszeichen |
| `bracket(s)` / `parenthesize(s)` | Umschließt mit eckigen Klammern / runden Klammern |
| `inStr(haystack, needle)` | Position der Teilzeichenkette (1-basiert; 0 wenn nicht vorhanden) |
| `contains(haystack, needle)` | Ob die Teilzeichenkette enthalten ist |
| `startsWith(s, prefix)` / `endsWith(s, suffix)` | Ob mit dem Abschnitt beginnt / endet |
| `subString(s, from, len)` | Extrahiert `len` Zeichen ab `from` (1-basiert) |
| `replaceStr(s, from, to)` | Ersetzt alle Vorkommen von `from` durch `to` |
| `intToStr(n)` / `strToInt(s)` | Wandelt zwischen Ganzzahl und Zeichenkette um |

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

Mathematische Funktionen für Ganzzahlen.

| Funktion | Beschreibung |
| ------ | --------- |
| `abs(x)` | Absolutwert |
| `max(a, b)` / `min(a, b)` | Größerer / kleinerer von zwei Werten |
| `square(x)` / `cube(x)` | Quadrat / Kubus |
| `factorial(n)` | Fakultät von `n` |
| `fibonacci(n)` | N-te Fibonacci-Zahl |
| `isEven(n)` / `isOdd(n)` | Ob gerade / ungerade |
| `gcd(a, b)` / `lcm(a, b)` | Größter gemeinsamer Teiler / kleinstes gemeinsames Vielfaches |
| `sign(x)` | Vorzeichen der Zahl (-1, 0 oder 1) |
| `clamp(value, minVal, maxVal)` | Begrenzt `value` auf das Intervall `[minVal, maxVal]` |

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

Funktionen zum Abrufen, Validieren, Formatieren und Berechnen von Datumsangaben und Uhrzeiten.

| Kategorie | Funktionen |
| --------- | ------- |
| Aktuelles Datum/Uhrzeit | `getCurrentYear`, `getCurrentMonth`, `getCurrentDay`, `getCurrentHour`, `getCurrentMinute`, `getCurrentSecond` |
| Formatierung | `formatDate(y, m, d)`, `formatTime(h, m, s)`, `getCurrentDate`, `getCurrentTime`, `getCurrentDateTime` |
| Validierung | `isLeapYear(year)`, `isValidDate(y, m, d)`, `isValidTime(h, m, s)` |
| Berechnung | `getDaysInMonth(y, m)`, `getAge(ano, mes, dia)`, `addDays(...)`, `addMonths(...)`, `addYears(...)` |
| Namen | `getMonthName`, `getMonthNameEn`, `getDayOfWeekName`, `getDayOfWeekNameEn` |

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

Funktionen zum Arbeiten mit Pfaden und Dateien.

| Kategorie | Funktionen |
| --------- | ------- |
| Pfadbestandteile | `getFileExtension`, `getFileName`, `getFileNameWithoutExtension`, `getParentDirectory`, `joinPath` |
| Normalisierung | `normalizePath`, `isAbsolutePath`, `isRelativePath` |
| Namensvalidierung | `isValidFilename`, `sanitizeFilename`, `createTempFilename` |
| Dateisystem | `fileExists`, `directoryExists`, `isFile`, `isDirectory`, `getFileSize` |
| Klassifizierung | `isTextFile`, `isBinaryFile`, `formatFileSize` |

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

Funktionen zum Bearbeiten der nativen Arrays der Sprache. Die Indizes sind nullbasiert wie bei `a[0]`, und jede Funktion, die ein Array liefert, gibt ein **neues** Array zurück: Das übergebene Array wird nie verändert.

| Kategorie | Funktion | Beschreibung |
| --------- | -------- | ------------ |
| Grundlegend | `createArray()` | Erzeugt ein leeres Array |
| | `arraySize(arr)` | Anzahl der Elemente |
| | `arrayIsEmpty(arr)` / `arrayIsNotEmpty(arr)` | Ob das Array (nicht) leer ist |
| | `arrayFirst(arr)` / `arrayLast(arr)` | Erstes / letztes Element (leerer Wert `null`, wenn das Array leer ist) |
| Suche | `arrayContains(arr, v)` | Ob `v` vorkommt |
| | `arrayIndexOf(arr, v)` | Index des ersten Vorkommens (`-1`, wenn nicht vorhanden) |
| | `arrayCount(arr, v)` | Wie oft `v` vorkommt |
| Transformation | `arrayReverse(arr)` | Umgekehrte Reihenfolge |
| | `arraySlice(arr, start, end)` | Ausschnitt von `start` bis `end` (`end` exklusiv) |
| | `arraySort(arr)` / `arraySortDesc(arr)` | Aufsteigend / absteigend sortiert |
| | `arrayUnique(arr)` | Ohne Wiederholungen, in der Reihenfolge des ersten Auftretens |
| | `arrayConcat(a, b)` | Verbindet zwei Arrays |
| | `arrayAppend(arr, v)` | Neues Array mit `v` am Ende |
| Aggregation | `arraySum(arr)` | Summe (`Integer`, wenn alle Elemente ganze Zahlen sind, sonst `Real`) |
| | `arrayAverage(arr)` | Mittelwert als `Real` (Fehler bei leerem Array) |
| | `arrayMax(arr)` / `arrayMin(arr)` | Größtes / kleinstes Element |
| | `arrayJoin(arr, sep)` | Verbindet die Elemente zu einem String mit Trennzeichen `sep` |
| Höhere Ordnung | `arrayMap(arr, f)` | Wendet `f` auf jedes Element an |
| | `arrayFilter(arr, f)` | Behält die Elemente, für die `f` `true` liefert |
| | `arrayReduce(arr, f, inicial)` | Faltet das Array mit `f(acc, item)`, beginnend bei `inicial` |
| | `arrayForEach(arr, f)` | Ruft `f` für jedes Element auf |
| Erzeugung | `arrayRange(start, end)` | Ganze Zahlen von `start` bis `end` (inklusive) |
| | `arrayFill(size, value)` | Array der Länge `size`, gefüllt mit `value` |
| | `arrayZip(a, b)` | Paare `[a[i], b[i]]` |
| | `arrayPartition(arr, size)` | Teilt das Array in Blöcke der Länge `size` |

Die Funktionen für `f` sind gewöhnliche Funktionen, die Sie über ihren Namen übergeben (siehe [Funktionsreferenzen](../language/functions#funktionsreferenzen)):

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
    WriteLn("Ordenada: ", arrayJoin(ordenadas, ", "));
    WriteLn("Sem repetição: ", arrayJoin(arrayUnique(notas), ", "));
    WriteLn("Índice de 9: ", arrayIndexOf(notas, 9));
    WriteLn("Fatia [1, 3): ", arrayJoin(arraySlice(notas, 1, 3), ", "));
    WriteLn("Soma: ", arraySum(notas), " | Média: ", arrayAverage(notas));
    WriteLn("Dobro: ", arrayJoin(arrayMap(notas, dobro), ", "));
    WriteLn("Pares de 1 a 10: ", arrayJoin(arrayFilter(arrayRange(1, 10), ehPar), ", "));
    WriteLn("Reduce: ", arrayReduce(notas, somar, 0));
end.
```

<Output>
Original: 7, 3, 9, 3, 5
Ordenada: 3, 3, 5, 7, 9
Sem repetição: 7, 3, 9, 5
Índice de 9: 2
Fatia [1, 3): 3, 9
Soma: 27 | Média: 5.4
Dobro: 14, 6, 18, 6, 10
Pares de 1 a 10: 2, 4, 6, 8, 10
Reduce: 27
</Output>

Beachten Sie, dass `notas` nach `arraySort` unverändert bleibt. Argumente vom falschen Typ lösen einen Fehler aus, den Sie mit `try/catch` abfangen können, zum Beispiel `Esperava um array no argumento 1, recebeu Integer` bei `arraySize(5)`.

::: tip Native Arrays
Für einfache Fälle reichen die nativen Arrays der Sprache (`[10, 20, 30]`, Index `a[0]`, `for x in a do`) bereits aus. Siehe [Arrays](../language/arrays). Die Bibliothek `internal.collections` ergänzt sie um benannte Hilfsfunktionen.
:::

## Bibliotheken kombinieren

Nichts hindert Sie daran, mehrere Bibliotheken auf einmal zu laden und frei zu kombinieren:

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

Stellen Sie als Nächstes die Qualität Ihres Codes mit [Unit-Tests](../testing/unit-testing) sicher.
