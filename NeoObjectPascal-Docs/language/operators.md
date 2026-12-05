# Operadores

Operadores combinam valores em expressões. O NeoObjectPascal tem operadores aritméticos, de concatenação, de comparação, booleanos, unários e o operador pipe.

## Aritméticos

Os operadores aritméticos são `+`, `-`, `*`, `/`, `div` e `mod`:

```npas
begin
    WriteLn(7 + 3);
    WriteLn(7 - 3);
    WriteLn(7 * 3);
    WriteLn(10 / 4);
end.
```

<Output>
10
4
21
2.5
</Output>

### Divisão real com `/`

O operador `/` **sempre devolve um `Real`**, mesmo quando os dois operandos são inteiros e a conta é exata:

```npas
begin
    WriteLn(7 / 2);
    WriteLn(10 / 2);
end.
```

<Output>
3.5
5.0
</Output>

### Divisão inteira com `div` e resto com `mod`

Para ficar no mundo dos inteiros, use `div` (quociente inteiro) e `mod` (resto da divisão). O `div` descarta a parte fracionária, truncando em direção a zero; por isso `-7 div 2` dá `-3`, e não `-4`:

```npas
begin
    WriteLn(7 div 2);
    WriteLn(-7 div 2);
    WriteLn(7 mod 3);
    WriteLn(-7 mod 3);
end.
```

<Output>
3
-3
1
-1
</Output>

`div` e `mod` exigem operandos inteiros: usá-los com um `Real` gera um erro em tempo de execução. Os dois são palavras reservadas, então não podem ser usados como nomes de variáveis ou funções. Eles têm a mesma precedência de `*` e `/`, de modo que `2 + 7 div 2 * 3` vale `11` (primeiro `7 div 2`, depois `* 3`, por último `2 +`).

::: tip `mod` para par e ímpar
`n mod 2 = 0` é o jeito clássico de testar se um número é par.
:::

::: warning Divisão por zero
Dividir por zero com `/`, `div` ou `mod` **lança o erro** `Division by zero` em tempo de execução. Você pode capturá-lo com `try/catch`; veja [Tratamento de erros](./error-handling).
:::

## Concatenação de strings

O operador `+` também **concatena** strings. Se qualquer lado for `String`, o resultado é a junção dos textos:

```npas
begin
    var nome: String;
    nome := "Ada";
    WriteLn("Olá, " + nome);
end.
```

<Output>
Olá, Ada
</Output>

## Comparação

Os operadores de comparação retornam um `Boolean`:

| Operador | Significado       |
| -------- | ----------------- |
| `=`      | igual a           |
| `<>`     | diferente de      |
| `<`      | menor que         |
| `>`      | maior que         |
| `<=`     | menor ou igual    |
| `>=`     | maior ou igual    |

```npas
begin
    WriteLn(5 = 5);
    WriteLn(5 <> 3);
    WriteLn(2 < 10);
    WriteLn(10 >= 10);
end.
```

<Output>
true
true
true
true
</Output>

::: warning Igualdade é `=`, atribuição é `:=`
A igualdade usa um **único sinal de igual** (`=`). A atribuição usa `:=`. E "diferente de" é `<>`, não `!=`.

```npas
if idade = 18 then ...   // comparação
idade := 18;             // atribuição
```
:::

## Booleanos

Combine condições com `and`, `or` e `not`:

```npas
var a: Integer;
var b: Integer;
var admin: Boolean;

begin
    a := 10;
    b := 20;
    admin := false;

    if a > 0 and b > 0 then
        WriteLn("Ambos positivos");

    if not admin then
        WriteLn("Não é administrador");

    if (a > 5 and b > 5) or admin then
        WriteLn("Condição composta verdadeira");
end.
```

<Output>
Ambos positivos
Não é administrador
Condição composta verdadeira
</Output>

## Unários

O `-` unário nega um número e o `not` nega um booleano:

```npas
begin
    var x: Integer;
    x := 7;
    WriteLn(0 - x);   // negação por subtração
    WriteLn(not true);
end.
```

<Output>
-7
false
</Output>

## O operador pipe `|>`

O operador `|>` passa o valor da esquerda como **primeiro argumento** da função à direita. Ele encadeia transformações de forma legível:

```npas
function dobrar(n: Integer): Integer
begin
    return n * 2;
end;

function incrementar(n: Integer): Integer
begin
    return n + 1;
end;

begin
    WriteLn(10 |> dobrar |> incrementar);
end.
```

<Output>
21
</Output>

Aqui `10 |> dobrar` produz `20`, e `20 |> incrementar` produz `21`. Veja mais em [Programação funcional](../features/functional).

## Tabela de precedência

Da maior para a menor precedência (operadores no mesmo nível avaliam da esquerda para a direita):

| Nível | Operadores                     |
| ----- | ------------------------------ |
| 1     | `a[i]` (índice), chamadas      |
| 2     | `*`, `/`, `div`, `mod`         |
| 3     | `+`, `-`                       |
| 4     | `=`, `<>`, `<`, `>`, `<=`, `>=`|
| 5     | `and`                          |
| 6     | `or`                           |
| 7     | `\|>` (pipe)                    |
| 8     | unário `not`, `-`              |

Use parênteses sempre que quiser tornar a intenção explícita, como em `(a > 5 and b > 5) or admin`.

A seguir, use operadores dentro de decisões e laços em [Estruturas de controle](./control-flow).
