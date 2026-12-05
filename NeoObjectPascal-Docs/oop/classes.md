# Classes e objetos

A **orientação a objetos** é um dos pilares do NeoObjectPascal. Uma **classe** é um molde que agrupa dados (campos) e comportamento (métodos); um **objeto** é uma instância concreta desse molde, criada com `new`.

## Declarando uma classe

Uma classe começa com a palavra-chave `class`, seguida do nome, dos seus membros e do encerramento `end;`. Cada membro (campo, construtor, método) termina com `;`.

```npas
class Pessoa
    var nome: String;
    var idade: Integer;

    constructor Create(n: String, i: Integer)
    begin
        self.nome := n;
        self.idade := i;
    end;

    public function apresentar(): String
    begin
        return "Olá, meu nome é " + self.nome + " e tenho " + self.idade + " anos.";
    end;
end;
```

::: info Convenção de nomes
Nomes de classes usam **PascalCase** (`Pessoa`, `ContaBancaria`). É a mesma convenção usada em interfaces.
:::

## Campos

Os campos guardam o **estado** de cada objeto. Eles são declarados com `var nome: Tipo;`, exatamente como uma variável comum, mas dentro do corpo da classe:

```npas
class ContaBancaria
    var titular: String;
    var saldo: Real;
end;
```

::: info Campos não têm visibilidade
Campos não aceitam `public`, `private` ou `protected` e são sempre acessíveis de fora com `obj.campo`. Mesmo assim, é boa prática expor o estado por meio de métodos públicos, para que a classe continue dona das próprias regras.
:::

## O construtor `Create`

O **construtor** inicializa um novo objeto. Por convenção ele se chama `Create`, é público e recebe os valores iniciais dos campos:

```npas
constructor Create(saldoInicial: Real)
begin
    self.saldo := saldoInicial;
end;
```

## `self` — a instância atual

Dentro de qualquer método ou do construtor, `self` refere-se ao **objeto atual**. Use `self.campo` para ler ou atribuir um campo e distingui-lo de um parâmetro de mesmo nome:

```npas
constructor Create(nome: String)
begin
    self.nome := nome;   // self.nome é o campo; nome é o parâmetro
end;
```

## Métodos: funções e procedimentos

O comportamento da classe é definido por **funções** (retornam um valor com `return`) e **procedimentos** (não retornam nada). Ambos podem receber parâmetros separados por vírgula:

```npas
public function saldoAtual(): Real
begin
    return self.saldo;
end;

public procedure depositar(valor: Real)
begin
    self.saldo := self.saldo + valor;
end;
```

## Visibilidade: `public`, `private`, `protected`

Os modificadores de visibilidade controlam **quem pode chamar** cada método ou procedimento, e o interpretador faz essa checagem em tempo de execução:

- `public`: parte da interface pública; pode ser chamado de qualquer lugar.
- `private`: só pode ser chamado por código declarado na própria classe.
- `protected`: pode ser chamado pela própria classe e pelas subclasses.

Uma chamada fora do permitido lança o erro `Método privado 'Classe.metodo' não pode ser chamado deste contexto` (ou `Método protegido ...`), que pode ser capturado com `try/catch`:

```npas
class Conta
    var saldo: Real;

    constructor Create(inicial: Real)
    begin
        self.saldo := inicial;
    end;

    public procedure depositar(valor: Real)
    begin
        self.saldo := self.saldo + valor;
        self.registrar("depósito de " + valor);
    end;

    private procedure registrar(mensagem: String)
    begin
        WriteLn("[LOG] " + mensagem);
    end;

    protected function taxa(): Real
    begin
        return 2.5;
    end;
end;

class ContaPremium extends Conta
    public function taxaComDesconto(): Real
    begin
        return self.taxa() / 2;
    end;
end;

var conta: Conta;
var premium: ContaPremium;
var erro: String;

begin
    conta := new Conta(100.0);
    conta.depositar(50.0);
    WriteLn("Saldo: ", conta.saldo);

    premium := new ContaPremium(10.0);
    WriteLn("Taxa premium: ", premium.taxaComDesconto());

    try
    begin
        conta.registrar("tentativa externa");
    end
    catch (erro)
    begin
        WriteLn("Erro: ", erro);
    end;

    try
    begin
        WriteLn(conta.taxa());
    end
    catch (erro)
    begin
        WriteLn("Erro: ", erro);
    end;
end.
```

<Output>
[LOG] depósito de 50.0
Saldo: 150.0
Taxa premium: 1.25
Erro: Método privado 'Conta.registrar' não pode ser chamado deste contexto
Erro: Método protegido 'Conta.taxa' não pode ser chamado deste contexto
</Output>

`depositar` chama `registrar` sem problema, porque os dois estão na mesma classe. `ContaPremium` usa `taxa`, que é `protected`, e também é atendida. Já o programa principal não pode chamar nenhum dos dois. Note ainda que `conta.saldo` foi lido de fora: campos são sempre acessíveis.

::: warning `private` não passa para as subclasses
Um método `private` não pode ser chamado nem por uma subclasse. Se a subclasse precisa dele, declare-o como `protected`.
:::

::: tip Chame métodos da própria classe com `self`
Dentro de um método, chame outro método da classe como `self.registrar(...)`. Sem o `self.`, o interpretador procura uma função global com esse nome.
:::

## Instanciando com `new`

Um objeto é criado com `new NomeDaClasse(argumentos)`, passando os valores esperados pelo construtor. Variáveis que guardam objetos são declaradas com o tipo da classe ou com o tipo genérico `Object`:

```npas
var conta: ContaBancaria;

begin
    conta := new ContaBancaria(100.0);
end.
```

## Acessando campos e métodos

Use o ponto para chamar métodos (quando a visibilidade permitir) e ler campos de um objeto: `obj.metodo(args)` e `obj.campo`.

```npas
conta.depositar(50.0);
WriteLn(conta.saldoAtual());
```

## Exemplo completo: conta bancária

O exemplo abaixo reúne campos, construtor, métodos públicos, `self` e instanciação:

```npas
class ContaBancaria
    var titular: String;
    var saldo: Real;

    constructor Create(titular: String, saldoInicial: Real)
    begin
        self.titular := titular;
        self.saldo := saldoInicial;
    end;

    public procedure depositar(valor: Real)
    begin
        self.saldo := self.saldo + valor;
    end;

    public function sacar(valor: Real): Boolean
    begin
        if valor > self.saldo then
            return false;
        self.saldo := self.saldo - valor;
        return true;
    end;

    public function extrato(): String
    begin
        return "Titular: " + self.titular + " | Saldo: " + self.saldo;
    end;
end;

var conta: ContaBancaria;

begin
    conta := new ContaBancaria("Ana", 100.0);
    conta.depositar(50.0);

    if conta.sacar(30.0) then
        WriteLn("Saque realizado.")
    else
        WriteLn("Saldo insuficiente.");

    WriteLn(conta.extrato());
end.
```

<Output>
Saque realizado.
Titular: Ana | Saldo: 120.0
</Output>

::: tip Objetos como `Object`
Você também pode declarar a variável como `var conta: Object;`. O tipo `Object` é genérico e aceita qualquer instância — útil quando o mesmo código precisa trabalhar com objetos de classes diferentes.
:::

Com uma classe no lugar, o próximo passo é reutilizar e especializar comportamento. Siga para [Herança e polimorfismo](./inheritance-polymorphism).
