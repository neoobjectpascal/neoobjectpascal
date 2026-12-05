# Internal Libraries

NeoObjectPascal ships with five ready-to-use libraries, bundled inside the interpreter itself. They cover common tasks involving **text, math, dates, files, and collections**. Load any of them with the `internal.` prefix:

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

Because they are loaded from inside the JAR (Java ARchive), they are always available, regardless of the project directory. See [Modules and uses](./modules) for the mechanics of `uses`.

## `internal.string`

Functions to inspect, format, and transform strings.

| Function | Description |
| ------ | --------- |
| `isEmpty(s)` / `isNotEmpty(s)` | Checks whether the string is (or is not) empty |
| `strLength(s)` | Length of the string |
| `toUpperCase(s)` / `toLowerCase(s)` | Converts to upper / lower case |
| `trim(s)` | Removes surrounding whitespace |
| `repeat(s, count)` | Repeats the string `count` times |
| `join(sep, s1, s2)` | Joins 2 strings with a separator |
| `join3(sep, s1, s2, s3)` / `join4(...)` | Joins 3 or 4 strings |
| `quote(s)` / `singleQuote(s)` | Wraps in double / single quotes |
| `bracket(s)` / `parenthesize(s)` | Wraps in brackets / parentheses |
| `inStr(haystack, needle)` | Position of the substring (1-based; 0 if absent) |
| `contains(haystack, needle)` | Whether it contains the substring |
| `startsWith(s, prefix)` / `endsWith(s, suffix)` | Whether it starts / ends with the given piece |
| `subString(s, from, len)` | Extracts `len` characters starting at `from` (1-based) |
| `replaceStr(s, from, to)` | Replaces all occurrences of `from` with `to` |
| `intToStr(n)` / `strToInt(s)` | Converts between integer and string |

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

Mathematical functions for integers.

| Function | Description |
| ------ | --------- |
| `abs(x)` | Absolute value |
| `max(a, b)` / `min(a, b)` | Larger / smaller of two values |
| `square(x)` / `cube(x)` | Square / cube |
| `factorial(n)` | Factorial of `n` |
| `fibonacci(n)` | The n-th Fibonacci number |
| `isEven(n)` / `isOdd(n)` | Whether it is even / odd |
| `gcd(a, b)` / `lcm(a, b)` | Greatest common divisor / least common multiple |
| `sign(x)` | Sign of the number (-1, 0, or 1) |
| `clamp(value, minVal, maxVal)` | Constrains `value` to the range `[minVal, maxVal]` |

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

Functions to obtain, validate, format, and compute dates and times.

| Category | Functions |
| --------- | ------- |
| Current date/time | `getCurrentYear`, `getCurrentMonth`, `getCurrentDay`, `getCurrentHour`, `getCurrentMinute`, `getCurrentSecond` |
| Formatting | `formatDate(y, m, d)`, `formatTime(h, m, s)`, `getCurrentDate`, `getCurrentTime`, `getCurrentDateTime` |
| Validation | `isLeapYear(year)`, `isValidDate(y, m, d)`, `isValidTime(h, m, s)` |
| Computation | `getDaysInMonth(y, m)`, `getAge(ano, mes, dia)`, `addDays(...)`, `addMonths(...)`, `addYears(...)` |
| Names | `getMonthName`, `getMonthNameEn`, `getDayOfWeekName`, `getDayOfWeekNameEn` |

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

Functions to work with paths and files.

| Category | Functions |
| --------- | ------- |
| Path components | `getFileExtension`, `getFileName`, `getFileNameWithoutExtension`, `getParentDirectory`, `joinPath` |
| Normalization | `normalizePath`, `isAbsolutePath`, `isRelativePath` |
| Name validation | `isValidFilename`, `sanitizeFilename`, `createTempFilename` |
| File system | `fileExists`, `directoryExists`, `isFile`, `isDirectory`, `getFileSize` |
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

Functions to work with the language's native arrays. Indexes are 0-based, as in `a[0]`, and the functions that transform an array always return a **new array**: the original is never changed.

| Category | Functions |
| --------- | ------- |
| Basic | `createArray()`, `arraySize(arr)`, `arrayIsEmpty(arr)`, `arrayIsNotEmpty(arr)`, `arrayFirst(arr)`, `arrayLast(arr)` (both return `nil` for an empty array) |
| Search | `arrayContains(arr, v)`, `arrayIndexOf(arr, v)` (`-1` if absent), `arrayCount(arr, v)` |
| Transformation | `arrayReverse(arr)`, `arraySlice(arr, start, end)` (`end` exclusive), `arraySort(arr)`, `arraySortDesc(arr)`, `arrayUnique(arr)`, `arrayConcat(a, b)`, `arrayAppend(arr, v)` |
| Aggregation | `arraySum(arr)` (`Integer` if every item is an integer, otherwise `Real`), `arrayAverage(arr)` (`Real`; error on an empty array), `arrayMax(arr)`, `arrayMin(arr)`, `arrayJoin(arr, sep)` |
| Higher-order | `arrayMap(arr, f)`, `arrayFilter(arr, f)` (`f` returns `Boolean`), `arrayReduce(arr, f, initial)` (`f(acc, item)`), `arrayForEach(arr, f)` |
| Construction | `arrayRange(start, end)` (inclusive), `arrayFill(size, value)`, `arrayZip(a, b)` (pairs), `arrayPartition(arr, size)` (chunks) |

```npas
uses internal.collections;

function dobro(x: Integer): Integer
begin
    return x * 2;
end;

function ehPar(x: Integer): Boolean
begin
    return x mod 2 = 0;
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
    WriteLn("Primeira: ", arrayFirst(notas), " | Última: ", arrayLast(notas));
    WriteLn("Índice do 9: ", arrayIndexOf(notas, 9));
    WriteLn("Quantos 3: ", arrayCount(notas, 3));
    WriteLn("Soma: ", arraySum(notas), " | Média: ", arrayAverage(notas));
    WriteLn("Dobro: ", arrayJoin(arrayMap(notas, dobro), ", "));
    WriteLn("Pares de 1 a 10: ", arrayJoin(arrayFilter(arrayRange(1, 10), ehPar), ", "));
    WriteLn("Total via reduce: ", arrayReduce(notas, somar, 0));
    WriteLn("Fatia [1, 3): ", arrayJoin(arraySlice(notas, 1, 3), ", "));
end.
```

<Output>
Original: 7, 3, 9, 3, 5
Ordenadas: 3, 3, 5, 7, 9
Sem repetição: 7, 3, 9, 5
Primeira: 7 | Última: 5
Índice do 9: 2
Quantos 3: 2
Soma: 27 | Média: 5.4
Dobro: 14, 6, 18, 6, 10
Pares de 1 a 10: 2, 4, 6, 8, 10
Total via reduce: 27
Fatia [1, 3): 3, 9
</Output>

Notice that `arraySort` did not change `notas`: the first line still shows the original order. The structural functions return nested arrays:

```npas
uses internal.collections;

begin
    WriteLn(arrayZip([1, 2], ["a", "b"]));
    WriteLn(arrayPartition([1, 2, 3, 4, 5], 2));
    WriteLn(arrayFill(3, 0));
end.
```

<Output>
[[1, a], [2, b]]
[[1, 2], [3, 4], [5]]
[0, 0, 0]
</Output>

Passing an argument of the wrong type raises an error that can be caught with `try/catch`. For example, `arraySize("abc")` fails with `Esperava um array no argumento 1, recebeu String`, and `arrayAverage([])` fails with `arrayAverage: array vazio`.

::: tip Native arrays
For most cases, the language's native arrays (`[10, 20, 30]`, indexing `a[0]`, `for x in a do`) already do the job. See [Arrays](../language/arrays). The `internal.collections` library complements them with named utilities.
:::

## Combining libraries

Nothing stops you from loading several libraries at once and combining them freely:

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

Next, ensure the quality of your code with [Unit Testing](../testing/unit-testing).
