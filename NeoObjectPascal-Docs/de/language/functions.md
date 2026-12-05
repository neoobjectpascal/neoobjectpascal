# Funktionen und Prozeduren

Funktionen kapseln wiederverwendbare Logik und **geben einen Wert zurück**. Am Anfang der Datei deklarieren Sie Funktionen mit dem Schlüsselwort `function`.

## Eine Funktion deklarieren

Die allgemeine Form ist `function nome(parâmetros): Tipo begin ... return expr; end;`. Beachten Sie das abschließende `;` nach der Deklaration auf oberster Ebene:

```npas
function saudar(nome: String): String
begin
    return "Olá, " + nome + "!";
end;

begin
    WriteLn(saudar("Ana"));
end.
```

<Output>
Olá, Ana!
</Output>

Der Typ nach dem `:` ist der Typ des zurückgegebenen Werts. Die Anweisung `return expr;` gibt diesen Wert zurück und beendet die Funktion.

## Parameter

Die Parameter werden durch **Kommas** getrennt. Sie können **typisiert** oder **untypisiert** sein:

```npas
// parâmetros tipados
function somar(a: Integer, b: Integer): Integer
begin
    return a + b;
end;

// parâmetros sem tipo explícito
function juntar(x, y): String
begin
    return x + " " + y;
end;

begin
    WriteLn(somar(3, 4));
    WriteLn(juntar("bom", "dia"));
end.
```

<Output>
7
bom dia
</Output>

::: tip Typisieren Sie Ihre Parameter
Die Angabe des Typs der Parameter macht die Absicht klar und hilft dem Interpreter, die Werte zu validieren. Bevorzugen Sie typisierte Parameter, wann immer möglich.
:::

Der deklarierte Typ wird beim Aufruf angewendet: Jedes Argument wird in den Typ des Parameters umgewandelt, genau wie bei einer Zuweisung. Eine Funktion mit `n: Real` erhält beim Aufruf mit `3` also den Wert `3.0`. Untypisierte Parameter behalten den Wert so, wie er übergeben wurde:

```npas
function metade(n: Real): Real
begin
    WriteLn("recebido: ", n);
    return n / 2;
end;

function eco(valor): String
begin
    return "sem tipo: " + valor;
end;

begin
    WriteLn(metade(3));
    WriteLn(eco(3));
end.
```

<Output>
recebido: 3.0
1.5
sem tipo: 3
</Output>

Ein String, der keine Zahl ist, wird nicht zu `0`: Wer `'abc'` an einen Parameter vom Typ `Integer` oder `Real` übergibt oder einer Variablen dieser Typen zuweist, erhält den Fehler `Cannot convert 'abc' to Integer`, den `try/catch` abfangen kann. Leerzeichen am Anfang und Ende werden ignoriert, `' 42 '` kommt also als `42` an.

## Funktionen aufrufen

Rufen Sie eine Funktion über ihren Namen auf und übergeben Sie die Argumente in Klammern. Wenn die Funktion **keine Argumente** hat und der Aufruf als eigenständige Anweisung steht, sind die Klammern optional. Innerhalb eines Ausdrucks brauchen Sie die Klammern: Dort steht der bloße Name für eine Referenz auf die Funktion (siehe [Funktionsreferenzen](#funktionsreferenzen)).

```npas
function agora(): String
begin
    WriteLn("chamada");
    return "sempre agora";
end;

begin
    agora();            // com parênteses
    agora;              // sem parênteses, como instrução isolada
    WriteLn(agora());   // dentro de uma expressão, use parênteses
end.
```

<Output>
chamada
chamada
chamada
sempre agora
</Output>

### Aufruf einer nicht existierenden Funktion

Wenn der aufgerufene Name zu keiner Funktion gehört, löst der Interpreter den Laufzeitfehler `Função 'nome' não encontrada` aus. Achten Sie auf die Groß- und Kleinschreibung: `writeln` ist **nicht** dasselbe wie `WriteLn`. Der Fehler lässt sich wie jeder andere mit `try/catch` abfangen:

```npas
begin
    try
    begin
        writeln("Olá");
    end
    catch (e)
    begin
        WriteLn("Capturado: ", e);
    end;
end.
```

<Output>
Capturado: Função 'writeln' não encontrada
</Output>

Ohne `try/catch` bricht das Programm mit `Erro: Função 'writeln' não encontrada` und dem Exit-Code 1 ab (siehe [Fehlerbehandlung](./error-handling)).

## Rekursion

Eine Funktion kann sich selbst aufrufen. Das klassische Beispiel ist die Fakultät:

```npas
function fatorial(n: Integer): Integer
begin
    if n <= 1 then
        return 1;
    return n * fatorial(n - 1);
end;

begin
    WriteLn("5! = ", fatorial(5));
    WriteLn("6! = ", fatorial(6));
end.
```

<Output>
5! = 120
6! = 720
</Output>

::: warning Haben Sie immer einen Basisfall
Jede rekursive Funktion benötigt eine Abbruchbedingung (hier `n <= 1`). Ohne sie endet die Rekursion nie.
:::

## Gültigkeitsbereich von Variablen

NeoObjectPascal verwendet einen **lexikalischen Gültigkeitsbereich**. Eine Funktion sieht die globalen Variablen, ihre Parameter und ihre eigenen lokalen Variablen, aber **nie** die lokalen Variablen der Funktion, die sie aufgerufen hat. Eine Funktion, die innerhalb einer anderen deklariert ist, sieht zusätzlich die lokalen Variablen und Parameter des Aufrufs, in dem sie deklariert wurde:

```npas
var nivel: String;

function mostrarNivel(): String
begin
    return "nível visto: " + nivel;
end;

function chamador(): String
begin
    var nivel: String;
    nivel := "local do chamador";
    return mostrarNivel();
end;

function externa(base: Integer): Integer
begin
    var bonus: Integer;
    bonus := 5;
    function interna(x: Integer): Integer
    begin
        return x + base + bonus;
    end;
    return interna(10);
end;

begin
    nivel := "global";
    WriteLn(chamador());
    WriteLn(externa(100));
end.
```

<Output>
nível visto: global
115
</Output>

`mostrarNivel` liest die globale Variable `nivel`, auch wenn `chamador` eine lokale Variable mit demselben Namen hat. `interna` dagegen sieht `base` und `bonus`, weil sie innerhalb von `externa` deklariert ist. Methoden sehen die globalen Variablen, ihre Parameter und `self`.

## Funktionsreferenzen

Eine Variable kann eine Funktion speichern, wenn Sie ihr den Namen der Funktion ohne Klammern zuweisen. Danach rufen Sie die Variable direkt auf. Der Pipe-Operator `|>` funktioniert ebenfalls mit Funktionsreferenzen: `valor |> f` ruft `f(valor)` auf.

```npas
function triplo(n: Integer): Integer
begin
    return n * 3;
end;

var f: Object;
var r: Integer;

begin
    f := triplo;
    r := f(4);
    WriteLn(r);
    WriteLn(5 |> f);
end.
```

<Output>
12
15
</Output>

Mehr zu Funktionen als Werten finden Sie unter [Funktionale Programmierung](../features/functional).

## Und die Prozeduren?

Eine **Prozedur** ist wie eine Funktion, gibt aber **keinen Wert zurück** — sie dient dazu, Effekte auszuführen (drucken, Zustand ändern). In NeoObjectPascal existieren Prozeduren als **Mitglieder von Klassen**, die mit dem Schlüsselwort `procedure` deklariert werden:

```npas
class Logger
    public procedure registrar(msg: String)
    begin
        WriteLn("[LOG] " + msg);
    end;
end;

var log: Object;

begin
    log := new Logger();
    log.registrar("iniciando");
end.
```

<Output>
[LOG] iniciando
</Output>

Um Prozeduren, Methoden und Sichtbarkeit im Detail zu erkunden, siehe [Klassen](../oop/classes).

Als Nächstes lernen Sie, mit Sammlungen in [Arrays](./arrays) zu arbeiten.
