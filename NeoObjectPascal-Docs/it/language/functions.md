# Funzioni e procedure

Le funzioni incapsulano logica riutilizzabile e **restituiscono un valore**. All'inizio del file, dichiari le funzioni con la parola chiave `function`.

## Dichiarare una funzione

La forma generale è `function nome(parametri): Tipo begin ... return expr; end;`. Nota il `;` finale dopo la dichiarazione a livello superiore:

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

Il tipo dopo i `:` è il tipo del valore restituito. L'istruzione `return expr;` restituisce quel valore e termina la funzione.

## Parametri

I parametri sono separati da **virgola**. Possono essere **tipizzati** o **non tipizzati**:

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

### Conversione degli argomenti

Il tipo dichiarato di un parametro viene applicato: l'argomento è convertito in quel tipo, come in un'assegnazione. Un parametro senza tipo riceve il valore così com'è:

```npas
function metade(n: Real): Real
begin
    return n / 2;
end;

function descrever(x): String
begin
    return "recebido: " + x;
end;

begin
    WriteLn(metade(3));
    WriteLn(descrever(3));
end.
```

<Output>
1.5
recebido: 3
</Output>

Qui `metade(3)` riceve `3.0`, perché `n` è dichiarato `Real`.

Una String che non è un numero non diventa `0`: passare `'abc'` a un parametro `Integer` o `Real`, oppure assegnarla a una variabile di questi tipi, solleva l'errore `Cannot convert 'abc' to Integer`, che puoi gestire con `try/catch`. Gli spazi iniziali e finali vengono ignorati, quindi `' 42 '` arriva come `42`.

::: tip Tipizza i tuoi parametri
Dichiarare il tipo dei parametri rende chiara l'intenzione e aiuta l'interprete a validare i valori. Preferisci i parametri tipizzati ogni volta che è possibile.
:::

## Chiamare le funzioni

Chiama una funzione tramite il suo nome, passando gli argomenti tra parentesi. Se la funzione **non ha argomenti**, usa comunque le parentesi vuote quando ti serve il valore restituito:

```npas
function agora(): String
begin
    return "sempre agora";
end;

begin
    WriteLn(agora());
end.
```

<Output>
sempre agora
</Output>

::: warning Il nome senza parentesi è un riferimento
Dentro un'espressione, `agora` senza parentesi non chiama la funzione: produce un [riferimento alla funzione](#riferimenti-a-funzioni). Come istruzione isolata (`agora;`) la chiamata invece avviene.
:::

### Funzioni inesistenti

Chiamare una funzione che non esiste genera un errore in fase di esecuzione, `Função 'nome' não encontrada`, catturabile con `try/catch`. I nomi distinguono maiuscole e minuscole: `writeln` non è `WriteLn`.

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
end.
```

<Output>
Capturado: Função 'writeln' não encontrada
</Output>

## Riferimenti a funzioni

Una variabile può contenere un riferimento a una funzione. Assegna il nome della funzione senza parentesi e poi chiama la variabile direttamente. Anche l'operatore pipe accetta i riferimenti: `valore |> f` chiama `f(valore)`.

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

## Visibilità delle variabili (scope)

Lo scope è lessicale. Una funzione vede le variabili globali, i propri parametri e le proprie variabili locali, mai le variabili locali di chi la chiama:

```npas
var x: Integer;

function lerX(): Integer
begin
    return x;
end;

function testar(): Integer
begin
    var x: Integer;
    x := 99;
    return lerX();
end;

begin
    x := 1;
    WriteLn(testar());
end.
```

<Output>
1
</Output>

`lerX` legge la `x` globale (`1`) e non la `x` locale di `testar` (`99`).

Una funzione dichiarata dentro un'altra funzione vede anche le variabili locali e i parametri della chiamata che l'ha dichiarata:

```npas
function multiplicar(fator: Integer): Integer
begin
    var base: Integer;
    base := 10;

    function aplicar(n: Integer): Integer
    begin
        return n * fator + base;
    end;

    return aplicar(3);
end;

begin
    WriteLn(multiplicar(2));
end.
```

<Output>
16
</Output>

I metodi di una classe vedono le variabili globali, i propri parametri e `self`.

## Ricorsione

Una funzione può chiamare sé stessa. L'esempio classico è il fattoriale:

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

::: warning Prevedi sempre un caso base
Ogni funzione ricorsiva necessita di una condizione di arresto (qui, `n <= 1`). Senza di essa, la ricorsione non termina mai.
:::

## E le procedure?

Una **procedura** è come una funzione, ma **non restituisce alcun valore**: serve a eseguire effetti (stampare, modificare lo stato). In NeoObjectPascal, le procedure esistono come **membri di classi**, dichiarate con la parola chiave `procedure`:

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

Per approfondire procedure, metodi e visibilità, vedi [Classi](../oop/classes).

Ora impara a lavorare con le collezioni in [Array](./arrays).
