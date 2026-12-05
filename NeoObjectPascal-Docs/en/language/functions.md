# Functions and procedures

Functions encapsulate reusable logic and **return a value**. At the top of the file, you declare functions with the `function` keyword.

## Declaring a function

The general form is `function name(parameters): Type begin ... return expr; end;`. Note the trailing `;` after a top-level declaration:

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

The type after the `:` is the type of the returned value. The statement `return expr;` returns that value and ends the function.

## Parameters

Parameters are separated by a **comma**. They can be **typed** or **untyped**:

```npas
// typed parameters
function somar(a: Integer, b: Integer): Integer
begin
    return a + b;
end;

// parameters without an explicit type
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

::: tip Type your parameters
Declaring parameter types makes the intent clear and helps the interpreter validate values. Prefer typed parameters whenever possible.
:::

### Arguments are converted to the parameter type

When a parameter has a type, the argument is converted to that type, exactly as in an assignment. A function that declares `n: Real` and is called with `3` receives `3.0`. An untyped parameter keeps the value as it was passed:

```npas
function metade(n: Real): Real
begin
    WriteLn("n = ", n);
    return n / 2;
end;

function ecoar(x): String
begin
    return "x = " + x;
end;

begin
    WriteLn(metade(3));
    WriteLn(ecoar(3));
end.
```

<Output>
n = 3.0
1.5
x = 3
</Output>

A String that is not a number does not become `0`: passing `'abc'` to an `Integer` or `Real` parameter, or assigning it to a variable of those types, raises the error `Cannot convert 'abc' to Integer`, which you can handle with `try/catch`. Leading and trailing spaces are ignored, so `' 42 '` arrives as `42`.

## Calling functions

Call a function by its name, passing the arguments in parentheses. If the function **takes no arguments** and the call is a statement of its own, the parentheses are optional:

```npas
function avisar(): Integer
begin
    WriteLn("avisado");
    return 0;
end;

begin
    avisar();   // with parentheses
    avisar;     // without parentheses: also a call
end.
```

<Output>
avisado
avisado
</Output>

Inside an expression, always write the parentheses: for a function `agora`, `WriteLn(agora())` prints the result of the call, while `agora` alone is a **reference** to the function (see [Functions as values](#functions-as-values)).

### Calling a function that does not exist

Calling a name that matches no function is a runtime error: `Função 'name' não encontrada`. Names are case-sensitive, so `writeln("oi")` in lowercase is **not** `WriteLn`: it is a call to an unknown function. The error can be caught with `try/catch`; if nothing catches it, the program stops with `Erro: ...` and exit code 1.

```npas
var erro: String;

begin
    try
    begin
        writeln("olá");
    end
    catch (erro)
    begin
        WriteLn("Capturado: ", erro);
    end;
    WriteLn("Fim");
end.
```

<Output>
Capturado: Função 'writeln' não encontrada
Fim
</Output>

## Functions as values

A function name without parentheses can be stored in a variable. The variable can then be called directly, like the function itself, and can also be used on the right side of the pipe operator: `valor |> f` calls `f(valor)`.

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

See more in [Functional programming](../features/functional).

## Variable scope

Scope is **lexical**: what a function can see depends on where it was declared, not on who calls it. Inside a function you have access to:

- the global variables of the program;
- its own parameters;
- its own local variables.

The local variables of the calling function are **not** visible. A function declared inside another function is the exception: it also sees the locals of the call that declared it. Methods see the global variables, their parameters, and `self`.

```npas
var nivel: Integer;

function mostrarNivel(): String
begin
    return "nivel = " + nivel;
end;

function chamador(): String
begin
    var nivel: Integer;
    nivel := 99;
    return mostrarNivel();
end;

function externa(base: Integer): Integer
begin
    var fator: Integer;
    fator := 3;

    function interna(n: Integer): Integer
    begin
        return n * fator + base;
    end;

    return interna(10);
end;

begin
    nivel := 1;
    WriteLn(chamador());
    WriteLn(externa(5));
end.
```

<Output>
nivel = 1
35
</Output>

`mostrarNivel` prints the global `nivel` (1), not the local `nivel` of `chamador` (99). `interna`, in turn, uses `fator` and `base` because it was declared inside `externa`.

## Recursion

A function can call itself. The classic example is the factorial:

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

::: warning Always have a base case
Every recursive function needs a stopping condition (here, `n <= 1`). Without one, the recursion never ends.
:::

## What about procedures?

A **procedure** is like a function, but it **returns no value**: it exists to perform effects (printing, changing state). In NeoObjectPascal, procedures exist as **class members**, declared with the `procedure` keyword:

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

To explore procedures, methods, and visibility in depth, see [Classes](../oop/classes).

Next, learn how to work with collections in [Arrays](./arrays).
