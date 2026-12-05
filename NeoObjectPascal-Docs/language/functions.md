# Funções e procedimentos

Funções encapsulam lógica reutilizável e **retornam um valor**. No topo do arquivo, você declara funções com a palavra-chave `function`.

## Declarando uma função

A forma geral é `function nome(parâmetros): Tipo begin ... return expr; end;`. Note o `;` final após a declaração no nível superior:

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

O tipo depois dos `:` é o tipo do valor retornado. A instrução `return expr;` devolve esse valor e encerra a função.

## Parâmetros

Os parâmetros são separados por **vírgula**. Eles podem ser **tipados** ou **não tipados**:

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

### O tipo do parâmetro converte o argumento

Quando o parâmetro tem tipo, o argumento é convertido para esse tipo, do mesmo jeito que numa atribuição. Um `Integer` passado para um parâmetro `Real` chega como `Real`. Parâmetros sem tipo recebem o valor como ele veio:

```npas
function metade(n: Real): Real
begin
    WriteLn("recebi ", n);
    return n / 2;
end;

function eco(x): String
begin
    return "recebi " + x;
end;

begin
    WriteLn(metade(3));
    WriteLn(eco(3));
end.
```

<Output>
recebi 3.0
1.5
recebi 3
</Output>

Uma String que não representa um número não vira `0`: passar `'abc'` para um parâmetro `Integer` ou `Real`, ou atribuir esse valor a uma variável desses tipos, gera o erro `Cannot convert 'abc' to Integer`, que você captura com `try/catch`. Espaços nas pontas são ignorados, então `' 42 '` chega como `42`.

::: tip Tipe seus parâmetros
Declarar o tipo dos parâmetros deixa a intenção clara e garante que a função trabalhe com o tipo que espera. Prefira parâmetros tipados sempre que possível.
:::

## Chamando funções

Chame uma função pelo nome, passando os argumentos entre parênteses. Numa expressão, use os parênteses mesmo quando a função **não tiver argumentos**:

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

::: warning Nome sem parênteses é uma referência
Dentro de uma expressão, `agora` sem parênteses não chama a função: devolve uma **referência** a ela (veja [Funções como valores](#funcoes-como-valores)). Por isso `WriteLn(agora)` imprime algo como `com.neoobjectpascal.Function@517cd4b`, e não o texto. Só como instrução isolada (`agora;`) o nome sem parênteses faz a chamada.
:::

### Função inexistente é erro

Chamar uma função que não existe lança o erro `Função 'nome' não encontrada`, que pode ser capturado com `try/catch`. Como os nomes diferenciam maiúsculas de minúsculas, um `writeln("oi")` em minúsculas cai nesse erro em vez de imprimir. Veja [Tratamento de erros](./error-handling#funcao-inexistente-e-variavel-nao-declarada).

## Funções como valores

O nome de uma função, sem parênteses, pode ser guardado numa variável. Depois, a variável é chamada como se fosse a própria função, e também funciona com o operador pipe `|>` (`valor |> f` é o mesmo que `f(valor)`):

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

É assim que funções como `arrayMap` e `arrayFilter`, da biblioteca [`internal.collections`](../features/internal-libraries#internal-collections), recebem a função que vão aplicar.

## Escopo das variáveis

O escopo é **léxico**: o que uma função enxerga depende de onde ela foi escrita, não de quem a chamou. Dentro de uma função você acessa:

- as variáveis globais;
- os próprios parâmetros;
- as próprias variáveis locais.

As variáveis locais de quem chamou a função **não** ficam visíveis. A exceção é a função declarada dentro de outra função: ela também enxerga as variáveis locais da chamada que a declarou.

```npas
var contador: Integer;

function mostrar(): Integer
begin
    WriteLn("contador = ", contador);
    return 0;
end;

function chamador(): Integer
begin
    var contador: Integer;
    contador := 99;
    return mostrar();
end;

function externa(base: Integer): Integer
begin
    var fator: Integer;
    fator := 10;
    function interna(n: Integer): Integer
    begin
        return n * fator + base;
    end;
    return interna(3);
end;

begin
    contador := 5;
    chamador();
    WriteLn(externa(2));
end.
```

<Output>
contador = 5
32
</Output>

`mostrar` imprime `5`, o valor global, e não o `99` local de `chamador`. Já `interna` usa `fator` e `base`, que pertencem à chamada de `externa` onde ela foi declarada. Nos métodos de classe vale a mesma ideia: eles enxergam as globais, os parâmetros e `self`.

## Recursão

Uma função pode chamar a si mesma. O exemplo clássico é o fatorial:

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

::: warning Sempre tenha um caso base
Toda função recursiva precisa de uma condição de parada (aqui, `n <= 1`). Sem ela, a recursão nunca termina.
:::

## E os procedimentos?

Um **procedimento** é como uma função, mas **não retorna valor**: serve para executar efeitos (imprimir, alterar estado). No NeoObjectPascal, procedimentos existem como **membros de classes**, declarados com a palavra-chave `procedure`:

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

Para explorar procedimentos, métodos e visibilidade em profundidade, veja [Classes](../oop/classes).

A seguir, aprenda a trabalhar com coleções em [Arrays](./arrays).
