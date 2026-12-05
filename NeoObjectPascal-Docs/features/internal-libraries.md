# Bibliotecas internas

O NeoObjectPascal acompanha cinco bibliotecas prontas para uso, empacotadas dentro do próprio interpretador. Elas cobrem tarefas comuns de **texto, matemática, datas, arquivos e coleções**. Carregue qualquer uma com o prefixo `internal.`:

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

Como são carregadas de dentro do JAR (Java ARchive) do interpretador, estão sempre disponíveis, independentemente do diretório do projeto. Consulte [Módulos e uses](./modules) para a mecânica do `uses`.

## `internal.string`

Funções para inspecionar, formatar e transformar strings.

| Função | Descrição |
| ------ | --------- |
| `isEmpty(s)` / `isNotEmpty(s)` | Verifica se a string está (ou não) vazia |
| `strLength(s)` | Comprimento da string |
| `toUpperCase(s)` / `toLowerCase(s)` | Converte para maiúsculas / minúsculas |
| `trim(s)` | Remove espaços nas pontas |
| `repeat(s, count)` | Repete a string `count` vezes |
| `join(sep, s1, s2)` | Junta 2 strings com um separador |
| `join3(sep, s1, s2, s3)` / `join4(...)` | Junta 3 ou 4 strings |
| `quote(s)` / `singleQuote(s)` | Envolve em aspas duplas / simples |
| `bracket(s)` / `parenthesize(s)` | Envolve em colchetes / parênteses |
| `inStr(haystack, needle)` | Posição da substring (1-based; 0 se ausente) |
| `contains(haystack, needle)` | Se contém a substring |
| `startsWith(s, prefix)` / `endsWith(s, suffix)` | Se começa / termina com o trecho |
| `subString(s, from, len)` | Extrai `len` caracteres a partir de `from` (1-based) |
| `replaceStr(s, from, to)` | Substitui todas as ocorrências de `from` por `to` |
| `intToStr(n)` / `strToInt(s)` | Converte entre inteiro e string |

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

Funções matemáticas para inteiros.

| Função | Descrição |
| ------ | --------- |
| `abs(x)` | Valor absoluto |
| `max(a, b)` / `min(a, b)` | Maior / menor entre dois valores |
| `square(x)` / `cube(x)` | Quadrado / cubo |
| `factorial(n)` | Fatorial de `n` |
| `fibonacci(n)` | N-ésimo número de Fibonacci |
| `isEven(n)` / `isOdd(n)` | Se é par / ímpar |
| `gcd(a, b)` / `lcm(a, b)` | Máximo divisor comum / mínimo múltiplo comum |
| `sign(x)` | Sinal do número (-1, 0 ou 1) |
| `clamp(value, minVal, maxVal)` | Limita `value` ao intervalo `[minVal, maxVal]` |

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

Funções para obter, validar, formatar e calcular datas e horas.

| Categoria | Funções |
| --------- | ------- |
| Data/hora atual | `getCurrentYear`, `getCurrentMonth`, `getCurrentDay`, `getCurrentHour`, `getCurrentMinute`, `getCurrentSecond` |
| Formatação | `formatDate(y, m, d)`, `formatTime(h, m, s)`, `getCurrentDate`, `getCurrentTime`, `getCurrentDateTime` |
| Validação | `isLeapYear(year)`, `isValidDate(y, m, d)`, `isValidTime(h, m, s)` |
| Cálculo | `getDaysInMonth(y, m)`, `getAge(ano, mes, dia)`, `addDays(...)`, `addMonths(...)`, `addYears(...)` |
| Nomes | `getMonthName`, `getMonthNameEn`, `getDayOfWeekName`, `getDayOfWeekNameEn` |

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

Funções para trabalhar com caminhos e arquivos.

| Categoria | Funções |
| --------- | ------- |
| Componentes do caminho | `getFileExtension`, `getFileName`, `getFileNameWithoutExtension`, `getParentDirectory`, `joinPath` |
| Normalização | `normalizePath`, `isAbsolutePath`, `isRelativePath` |
| Validação de nome | `isValidFilename`, `sanitizeFilename`, `createTempFilename` |
| Sistema de arquivos | `fileExists`, `directoryExists`, `isFile`, `isDirectory`, `getFileSize` |
| Classificação | `isTextFile`, `isBinaryFile`, `formatFileSize` |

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

Funções para manipular os arrays nativos da linguagem. Os índices começam em `0`, como em `a[0]`, e nenhuma função altera o array recebido: as que transformam sempre devolvem um **array novo**.

| Categoria | Função | Descrição |
| --------- | ------ | --------- |
| Básicas | `createArray()` | Cria um array vazio |
| | `arraySize(arr)` | Quantidade de elementos |
| | `arrayIsEmpty(arr)` / `arrayIsNotEmpty(arr)` | Se está (ou não) vazio |
| | `arrayFirst(arr)` / `arrayLast(arr)` | Primeiro / último elemento (nulo se o array estiver vazio) |
| Busca | `arrayContains(arr, v)` | Se `v` está no array |
| | `arrayIndexOf(arr, v)` | Índice de `v` (`-1` se ausente) |
| | `arrayCount(arr, v)` | Quantas vezes `v` aparece |
| Transformação | `arrayReverse(arr)` | Ordem invertida |
| | `arraySlice(arr, inicio, fim)` | Trecho de `inicio` até `fim` (o `fim` não entra) |
| | `arraySort(arr)` / `arraySortDesc(arr)` | Ordem crescente / decrescente |
| | `arrayUnique(arr)` | Sem repetições, na ordem da primeira ocorrência |
| | `arrayConcat(a, b)` | `a` seguido de `b` |
| | `arrayAppend(arr, v)` | Cópia de `arr` com `v` no fim |
| Agregação | `arraySum(arr)` | Soma (`Integer` se todos forem inteiros; senão, `Real`) |
| | `arrayAverage(arr)` | Média, sempre `Real` (erro se o array estiver vazio) |
| | `arrayMax(arr)` / `arrayMin(arr)` | Maior / menor elemento |
| | `arrayJoin(arr, sep)` | Junta os elementos num texto, separados por `sep` |
| Ordem superior | `arrayMap(arr, f)` | Aplica `f` a cada elemento |
| | `arrayFilter(arr, f)` | Mantém os elementos em que `f` devolve `true` |
| | `arrayReduce(arr, f, inicial)` | Acumula com `f(acumulado, item)`, a partir de `inicial` |
| | `arrayForEach(arr, f)` | Chama `f` para cada elemento |
| Geração | `arrayRange(inicio, fim)` | Inteiros de `inicio` a `fim`, inclusive |
| | `arrayFill(tamanho, valor)` | Array com `tamanho` cópias de `valor` |
| | `arrayZip(a, b)` | Pares `[a[i], b[i]]` |
| | `arrayPartition(arr, tamanho)` | Divide em blocos de `tamanho` elementos |

As funções de ordem superior recebem o **nome de uma função** sua, sem parênteses (veja [Funções como valores](../language/functions#funcoes-como-valores)):

```npas
uses internal.collections;

function comImposto(valor: Integer): Real
begin
    return valor * 1.1;
end;

function acimaDeCem(valor: Integer): Boolean
begin
    return valor > 100;
end;

function somar(total: Integer, valor: Integer): Integer
begin
    return total + valor;
end;

var vendas: Array;
var grandes: Array;

begin
    vendas := [120, 45, 300, 45, 80];

    WriteLn("Ordenadas: ", arraySort(vendas));
    WriteLn("Sem repetição: ", arrayUnique(vendas));
    WriteLn("Primeiras duas: ", arraySlice(vendas, 0, 2));

    grandes := arrayFilter(vendas, acimaDeCem);
    WriteLn("Acima de 100: ", grandes);
    WriteLn("Com imposto: ", arrayMap(grandes, comImposto));

    WriteLn("Total: ", arrayReduce(vendas, somar, 0));
    WriteLn("Média: ", arrayAverage(vendas));
    WriteLn("Em lotes: ", arrayPartition(vendas, 2));

    WriteLn("Original intacto: ", vendas);
end.
```

<Output>
Ordenadas: [45, 45, 80, 120, 300]
Sem repetição: [120, 45, 300, 80]
Primeiras duas: [120, 45]
Acima de 100: [120, 300]
Com imposto: [132.0, 330.0]
Total: 590
Média: 118.0
Em lotes: [[120, 45], [300, 45], [80]]
Original intacto: [120, 45, 300, 45, 80]
</Output>

::: warning Argumentos do tipo certo
Argumentos do tipo errado lançam erros capturáveis com `try/catch`. Por exemplo, `arraySize("texto")` lança `Esperava um array no argumento 1, recebeu String`, e `arrayMap([1, 2], 5)` lança `arrayMap: o argumento 2 deve ser uma função`.
:::

::: tip Arrays nativos
Para o básico, a própria linguagem já resolve: literais (`[10, 20, 30]`), índice `a[0]` e `for x in a do`. Veja [Arrays](../language/arrays). A biblioteca `internal.collections` complementa com operações prontas sobre esses mesmos arrays.
:::

## Combinando bibliotecas

Nada impede carregar várias bibliotecas de uma vez e combiná-las livremente:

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

A seguir, garanta a qualidade do seu código com [Testes de unidade](../testing/unit-testing).
