# Librerie interne

NeoObjectPascal include cinque librerie pronte all'uso, impacchettate all'interno dell'interprete stesso. Coprono attività comuni di **testo, matematica, date, file e collezioni**. Carica una qualsiasi con il prefisso `internal.`:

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

Poiché vengono caricate dall'interno del JAR (Java ARchive) dell'interprete, sono sempre disponibili, indipendentemente dalla directory del progetto. Consulta [Moduli e uses](./modules) per il funzionamento di `uses`.

## `internal.string`

Funzioni per ispezionare, formattare e trasformare le stringhe.

| Funzione | Descrizione |
| ------ | --------- |
| `isEmpty(s)` / `isNotEmpty(s)` | Verifica se la stringa è (o non è) vuota |
| `strLength(s)` | Lunghezza della stringa |
| `toUpperCase(s)` / `toLowerCase(s)` | Converte in maiuscolo / minuscolo |
| `trim(s)` | Rimuove gli spazi alle estremità |
| `repeat(s, count)` | Ripete la stringa `count` volte |
| `join(sep, s1, s2)` | Unisce 2 stringhe con un separatore |
| `join3(sep, s1, s2, s3)` / `join4(...)` | Unisce 3 o 4 stringhe |
| `quote(s)` / `singleQuote(s)` | Racchiude tra virgolette doppie / singole |
| `bracket(s)` / `parenthesize(s)` | Racchiude tra parentesi quadre / tonde |
| `inStr(haystack, needle)` | Posizione della sottostringa (1-based; 0 se assente) |
| `contains(haystack, needle)` | Se contiene la sottostringa |
| `startsWith(s, prefix)` / `endsWith(s, suffix)` | Se inizia / termina con il segmento |
| `subString(s, from, len)` | Estrae `len` caratteri a partire da `from` (1-based) |
| `replaceStr(s, from, to)` | Sostituisce tutte le occorrenze di `from` con `to` |
| `intToStr(n)` / `strToInt(s)` | Converte tra intero e stringa |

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

Funzioni matematiche per gli interi.

| Funzione | Descrizione |
| ------ | --------- |
| `abs(x)` | Valore assoluto |
| `max(a, b)` / `min(a, b)` | Maggiore / minore tra due valori |
| `square(x)` / `cube(x)` | Quadrato / cubo |
| `factorial(n)` | Fattoriale di `n` |
| `fibonacci(n)` | N-esimo numero di Fibonacci |
| `isEven(n)` / `isOdd(n)` | Se è pari / dispari |
| `gcd(a, b)` / `lcm(a, b)` | Massimo comune divisore / minimo comune multiplo |
| `sign(x)` | Segno del numero (-1, 0 o 1) |
| `clamp(value, minVal, maxVal)` | Limita `value` all'intervallo `[minVal, maxVal]` |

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

Funzioni per ottenere, validare, formattare e calcolare date e orari.

| Categoria | Funzioni |
| --------- | ------- |
| Data/ora corrente | `getCurrentYear`, `getCurrentMonth`, `getCurrentDay`, `getCurrentHour`, `getCurrentMinute`, `getCurrentSecond` |
| Formattazione | `formatDate(y, m, d)`, `formatTime(h, m, s)`, `getCurrentDate`, `getCurrentTime`, `getCurrentDateTime` |
| Validazione | `isLeapYear(year)`, `isValidDate(y, m, d)`, `isValidTime(h, m, s)` |
| Calcolo | `getDaysInMonth(y, m)`, `getAge(ano, mes, dia)`, `addDays(...)`, `addMonths(...)`, `addYears(...)` |
| Nomi | `getMonthName`, `getMonthNameEn`, `getDayOfWeekName`, `getDayOfWeekNameEn` |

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

Funzioni per lavorare con percorsi e file.

| Categoria | Funzioni |
| --------- | ------- |
| Componenti del percorso | `getFileExtension`, `getFileName`, `getFileNameWithoutExtension`, `getParentDirectory`, `joinPath` |
| Normalizzazione | `normalizePath`, `isAbsolutePath`, `isRelativePath` |
| Validazione del nome | `isValidFilename`, `sanitizeFilename`, `createTempFilename` |
| File system | `fileExists`, `directoryExists`, `isFile`, `isDirectory`, `getFileSize` |
| Classificazione | `isTextFile`, `isBinaryFile`, `formatFileSize` |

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

Funzioni per manipolare gli array nativi del linguaggio. Gli indici sono in base 0, come in `a[0]`, e ogni funzione che produce un array restituisce un **nuovo** array: quello passato come argomento non viene mai modificato. Argomenti di tipo sbagliato (per esempio una `String` al posto di un array) generano un errore catturabile con `try/catch`.

| Funzione | Descrizione |
| ------ | --------- |
| `createArray()` | Crea un array vuoto |
| `arraySize(arr)` | Numero di elementi |
| `arrayIsEmpty(arr)` / `arrayIsNotEmpty(arr)` | Se l'array è (o non è) vuoto |
| `arrayFirst(arr)` / `arrayLast(arr)` | Primo / ultimo elemento (`nil` se l'array è vuoto) |
| `arrayContains(arr, v)` | Se `v` è presente |
| `arrayIndexOf(arr, v)` | Indice di `v` (`-1` se assente) |
| `arrayCount(arr, v)` | Quante volte compare `v` |
| `arrayReverse(arr)` | Elementi in ordine inverso |
| `arraySlice(arr, start, end)` | Elementi da `start` a `end` (`end` escluso) |
| `arraySort(arr)` / `arraySortDesc(arr)` | Ordine crescente / decrescente |
| `arrayUnique(arr)` | Rimuove i duplicati mantenendo la prima occorrenza |
| `arrayConcat(a, b)` | Unisce due array |
| `arrayAppend(arr, v)` | Nuovo array con `v` aggiunto in fondo |
| `arraySum(arr)` | Somma (`Integer` se sono tutti interi, altrimenti `Real`) |
| `arrayAverage(arr)` | Media come `Real` (errore se l'array è vuoto) |
| `arrayMax(arr)` / `arrayMin(arr)` | Valore massimo / minimo |
| `arrayJoin(arr, sep)` | Unisce gli elementi in una stringa con il separatore `sep` |
| `arrayMap(arr, f)` | Applica `f` a ogni elemento |
| `arrayFilter(arr, f)` | Mantiene gli elementi per cui `f` restituisce `true` |
| `arrayReduce(arr, f, initial)` | Accumula con `f(acc, item)` partendo da `initial` |
| `arrayForEach(arr, f)` | Chiama `f` per ogni elemento |
| `arrayRange(start, end)` | Interi da `start` a `end` (inclusi) |
| `arrayFill(size, value)` | Array di `size` elementi uguali a `value` |
| `arrayZip(a, b)` | Array di coppie `[a[i], b[i]]` |
| `arrayPartition(arr, size)` | Divide l'array in blocchi di `size` elementi |

Le funzioni `arrayMap`, `arrayFilter`, `arrayReduce` e `arrayForEach` ricevono un [riferimento a funzione](../language/functions#riferimenti-a-funzioni): basta passare il nome della funzione senza parentesi.

```npas
uses internal.collections;

function dobro(n: Integer): Integer
begin
    return n * 2;
end;

function par(n: Integer): Boolean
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
    WriteLn("Ordenadas: ", arrayJoin(ordenadas, ", "));
    WriteLn("Original: ", arrayJoin(notas, ", "));
    WriteLn("Sem repetição: ", arrayJoin(arrayUnique(notas), ", "));
    WriteLn("Índice do 9: ", arrayIndexOf(notas, 9));
    WriteLn("Soma: ", arraySum(notas), ", média: ", arrayAverage(notas));
    WriteLn("Dobros: ", arrayJoin(arrayMap(notas, dobro), ", "));
    WriteLn("Pares de 1 a 10: ", arrayJoin(arrayFilter(arrayRange(1, 10), par), ", "));
    WriteLn("Reduce: ", arrayReduce(notas, somar, 0));
    WriteLn("Fatia [1, 3): ", arrayJoin(arraySlice(notas, 1, 3), ", "));
end.
```

<Output>
Ordenadas: 3, 3, 5, 7, 9
Original: 7, 3, 9, 3, 5
Sem repetição: 7, 3, 9, 5
Índice do 9: 2
Soma: 27, média: 5.4
Dobros: 14, 6, 18, 6, 10
Pares de 1 a 10: 2, 4, 6, 8, 10
Reduce: 27
Fatia [1, 3): 3, 9
</Output>

Nota che `arraySort` non ha toccato `notas`: la seconda riga mostra ancora l'ordine originale.

::: tip Array nativi
Nella maggior parte dei casi, gli array nativi del linguaggio (`[10, 20, 30]`, indice `a[0]`, `for x in a do`) sono già sufficienti. Vedi [Array](../language/arrays). La libreria `internal.collections` li completa con utility con nome.
:::

## Combinare le librerie

Nulla impedisce di caricare più librerie in una volta sola e combinarle liberamente:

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

Di seguito, garantisci la qualità del tuo codice con i [Test di unità](../testing/unit-testing).
