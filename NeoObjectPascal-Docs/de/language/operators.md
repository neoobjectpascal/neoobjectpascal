# Operatoren

Operatoren kombinieren Werte in Ausdrücken. NeoObjectPascal hat arithmetische Operatoren, Verkettungs-, Vergleichs-, boolesche, unäre Operatoren sowie den Pipe-Operator.

## Arithmetische Operatoren

Die arithmetischen Operatoren sind `+`, `-`, `*`, `/`, `div` und `mod`:

```npas
begin
    WriteLn(7 + 3);
    WriteLn(7 - 3);
    WriteLn(7 * 3);
    WriteLn(10 / 4);
    WriteLn(10 / 2);
end.
```

<Output>
10
4
21
2.5
5.0
</Output>

Der Operator `/` ist die **Division** und liefert **immer** einen `Real`, auch wenn die Division aufgeht: `10 / 2` ergibt `5.0`, nicht `5`.

### Ganzzahlige Division: `div` und `mod`

Für ganzzahlige Arithmetik gibt es zwei Operatoren nach Art von Pascal:

- `div` liefert den ganzzahligen Quotienten, in Richtung null abgeschnitten (`7 div 2` ergibt `3`, `-7 div 2` ergibt `-3`).
- `mod` liefert den Rest der Division (`7 mod 3` ergibt `1`).

```npas
begin
    WriteLn(7 / 2);
    WriteLn(7 div 2);
    WriteLn(-7 div 2);
    WriteLn(7 mod 3);
    WriteLn(2 + 7 mod 3 * 2);
end.
```

<Output>
3.5
3
-3
1
4
</Output>

`div` und `mod` haben denselben Vorrang wie `*` und `/`. Deshalb wird `2 + 7 mod 3 * 2` als `2 + ((7 mod 3) * 2)` ausgewertet. Beide sind reservierte Wörter und können nicht als Namen von Variablen oder Funktionen verwendet werden.

::: warning Nur ganze Zahlen, nie durch Null
`div` und `mod` verlangen ganzzahlige Operanden; mit einem `Real` lösen sie einen Laufzeitfehler aus. Die Division durch Null (mit `/`, `div` oder `mod`) **löst ebenfalls einen Fehler** zur Laufzeit aus. Beide Fehler können Sie mit `try/catch` abfangen (siehe [Fehlerbehandlung](./error-handling)):

```npas
begin
    try
    begin
        WriteLn(7 div 0);
    end
    catch (e)
    begin
        WriteLn("Fehler: ", e);
    end;
    try
    begin
        WriteLn(7.5 mod 2);
    end
    catch (e)
    begin
        WriteLn("Fehler: ", e);
    end;
end.
```

<Output>
Fehler: Division by zero
Fehler: O operador mod exige valores inteiros
</Output>
:::

## String-Verkettung

Der Operator `+` **verkettet** auch Strings. Wenn eine der Seiten ein `String` ist, ist das Ergebnis die Verbindung der Texte:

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

## Vergleich

Die Vergleichsoperatoren geben einen `Boolean` zurück:

| Operator | Bedeutung           |
| -------- | ------------------- |
| `=`      | gleich              |
| `<>`     | ungleich            |
| `<`      | kleiner als         |
| `>`      | größer als          |
| `<=`     | kleiner oder gleich |
| `>=`     | größer oder gleich  |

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

::: warning Gleichheit ist `=`, Zuweisung ist `:=`
Die Gleichheit verwendet ein **einzelnes Gleichheitszeichen** (`=`). Die Zuweisung verwendet `:=`. Und „ungleich" ist `<>`, nicht `!=`.

```npas
if idade = 18 then ...   // comparação
idade := 18;             // atribuição
```
:::

## Boolesche Operatoren

Kombinieren Sie Bedingungen mit `and`, `or` und `not`:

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

## Unäre Operatoren

Das unäre `-` negiert eine Zahl und `not` negiert einen booleschen Wert:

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

## Der Pipe-Operator `|>`

Der Operator `|>` übergibt den Wert von links als **erstes Argument** der Funktion auf der rechten Seite. Er verkettet Transformationen auf lesbare Weise:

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

Hier ergibt `10 |> dobrar` den Wert `20`, und `20 |> incrementar` ergibt `21`. Mehr dazu unter [Funktionale Programmierung](../features/functional).

## Vorrangtabelle

Vom höchsten zum niedrigsten Vorrang (Operatoren auf derselben Ebene werden von links nach rechts ausgewertet):

| Ebene | Operatoren                     |
| ----- | ------------------------------ |
| 1     | `a[i]` (Index), Aufrufe        |
| 2     | `*`, `/`, `div`, `mod`         |
| 3     | `+`, `-`                       |
| 4     | `=`, `<>`, `<`, `>`, `<=`, `>=`|
| 5     | `and`                          |
| 6     | `or`                           |
| 7     | `\|>` (Pipe)                   |
| 8     | unär `not`, `-`                |

Verwenden Sie Klammern immer dann, wenn Sie die Absicht explizit machen möchten, wie in `(a > 5 and b > 5) or admin`.

Als Nächstes verwenden Sie Operatoren innerhalb von Entscheidungen und Schleifen in [Kontrollstrukturen](./control-flow).
