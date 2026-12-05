# Fonctions et procédures

Les fonctions encapsulent une logique réutilisable et **renvoient une valeur**. En tête de fichier, vous déclarez des fonctions avec le mot-clé `function`.

## Déclarer une fonction

La forme générale est `function nom(paramètres): Type begin ... return expr; end;`. Notez le `;` final après la déclaration au niveau supérieur :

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

Le type situé après les `:` est le type de la valeur renvoyée. L'instruction `return expr;` restitue cette valeur et termine la fonction.

## Paramètres

Les paramètres sont séparés par une **virgule**. Ils peuvent être **typés** ou **non typés** :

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

::: tip Typez vos paramètres
Déclarer le type des paramètres rend l'intention claire et aide l'interpréteur à valider les valeurs. Préférez des paramètres typés chaque fois que possible.
:::

### Les arguments sont convertis vers le type du paramètre

Quand un paramètre a un type, l'argument est converti vers ce type, exactement comme lors d'une affectation. Une fonction qui déclare `n: Real` et que l'on appelle avec `3` reçoit `3.0`. Un paramètre non typé garde la valeur telle qu'elle a été passée :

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

Une String qui n'est pas un nombre ne devient pas `0` : passer `'abc'` à un paramètre `Integer` ou `Real`, ou l'affecter à une variable de ces types, lève l'erreur `Cannot convert 'abc' to Integer`, que vous pouvez intercepter avec `try/catch`. Les espaces au début et à la fin sont ignorés, donc `' 42 '` arrive comme `42`.

## Appeler des fonctions

Appelez une fonction par son nom, en passant les arguments entre parenthèses. Même quand la fonction **n'a aucun argument**, gardez les parenthèses dans une expression : sans elles, `agora` désigne la fonction elle-même (une référence, voir [Les fonctions comme valeurs](#les-fonctions-comme-valeurs)) et non son résultat. Seule une instruction isolée comme `registrar;` appelle la fonction sans parenthèses.

```npas
function agora(): String
begin
    return "sempre agora";
end;

function registrar(): Boolean
begin
    WriteLn("registrado");
    return true;
end;

begin
    WriteLn(agora());   // chamada com parênteses
    registrar;          // instrução isolada: também chama
end.
```

<Output>
sempre agora
registrado
</Output>

### Appeler une fonction qui n'existe pas

Appeler un nom qui ne correspond à aucune fonction est une erreur d'exécution : `Função 'nom' não encontrada`. Les noms sont sensibles à la casse, donc `writeln("oi")` en minuscules n'est **pas** `WriteLn` : c'est l'appel d'une fonction inconnue. L'erreur peut être capturée avec `try/catch` ; si rien ne la capture, le programme s'arrête avec `Erro: ...` et le code de sortie 1.

```npas
var erro: String;

begin
    try
    begin
        writeln("olá");
    end
    catch (erro)
    begin
        WriteLn("Capturé : ", erro);
    end;
    WriteLn("Fim");
end.
```

<Output>
Capturé : Função 'writeln' não encontrada
Fim
</Output>

## Les fonctions comme valeurs

Le nom d'une fonction sans parenthèses peut être rangé dans une variable. Cette variable s'appelle ensuite directement, comme la fonction elle-même, et peut aussi servir à droite de l'opérateur pipe : `valor |> f` appelle `f(valor)`.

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

Pour aller plus loin, voir [Programmation fonctionnelle](../features/functional).

## Portée des variables

La portée est **lexicale** : ce qu'une fonction voit dépend de l'endroit où elle a été déclarée, et non de celui qui l'appelle. À l'intérieur d'une fonction, vous avez accès :

- aux variables globales du programme ;
- à ses propres paramètres ;
- à ses propres variables locales.

Les variables locales de la fonction appelante ne sont **pas** visibles. Seule exception : une fonction déclarée à l'intérieur d'une autre fonction voit aussi les variables locales de l'appel qui l'a déclarée. Les méthodes voient les variables globales, leurs paramètres et `self`.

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

`mostrarNivel` lit la variable globale `nivel` (qui vaut `1`) et non la variable locale de `chamador`. En revanche, `interna` voit `fator` et `base`, car elle est déclarée dans `externa`.

## Récursivité

Une fonction peut s'appeler elle-même. L'exemple classique est la factorielle :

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

::: warning Prévoyez toujours un cas de base
Toute fonction récursive a besoin d'une condition d'arrêt (ici, `n <= 1`). Sans elle, la récursivité ne se termine jamais.
:::

## Et les procédures ?

Une **procédure** est comme une fonction, mais **ne renvoie pas de valeur** — elle sert à produire des effets (afficher, modifier l'état). En NeoObjectPascal, les procédures existent en tant que **membres de classes**, déclarées avec le mot-clé `procedure` :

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

Pour explorer les procédures, les méthodes et la visibilité en profondeur, voir [Classes](../oop/classes).

Ensuite, apprenez à travailler avec les collections dans [Tableaux](./arrays).
