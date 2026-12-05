# Estrutura de um programa

Um programa em NeoObjectPascal tem três partes, todas opcionais exceto o encerramento:

1. Uma cláusula **`uses`** (importação de módulos), terminada por `;`.
2. Zero ou mais **declarações** (variáveis, funções, classes, interfaces, testes), cada uma terminada por `;`.
3. Um **bloco principal** `begin ... end.` — o ponto final `.` encerra o programa.

```npas
uses internal.string;

var mensagem: String;

function emMaiusculas(s: String): String
begin
    return toUpperCase(s);
end;

begin
    mensagem := emMaiusculas("olá");
    WriteLn(mensagem);
end.
```

<Output>
OLÁ
</Output>

::: warning Sem cabeçalho `program`
Diferente de alguns dialetos Pascal, o NeoObjectPascal **não** usa um cabeçalho `program Nome;`. O programa começa direto pela cláusula `uses`, pelas declarações ou pelo bloco `begin`.
:::

## O bloco principal

O bloco `begin ... end.` contém as instruções executadas quando o programa roda. Cada instrução termina com ponto e vírgula `;`:

```npas
begin
    WriteLn("primeira linha");
    WriteLn("segunda linha");
end.
```

Note o **ponto final** depois do `end` que fecha o programa — ele é obrigatório. Blocos internos (de funções, laços, etc.) terminam apenas com `end` (sem ponto).

## Comentários

O NeoObjectPascal tem **apenas comentários de uma linha**, iniciados por `//`:

```npas
begin
    // Isto é um comentário
    WriteLn("Oi"); // também funciona no fim da linha
end.
```

::: warning Nada de comentários de bloco
Não existem comentários `{ ... }` ou `(* ... *)`. As chaves `{ }` são reservadas para [blocos de código Java](../features/java-integration).
:::

## Declarações no topo vs. dentro do bloco

Você pode declarar variáveis tanto no topo do arquivo quanto dentro de um bloco:

```npas
var x: Integer;   // declaração no topo

begin
    x := 10;
    var y: Integer;   // declaração dentro do bloco
    y := 20;
    WriteLn(x + y);
end.
```

<Output>
30
</Output>

## Erros de sintaxe

Antes de executar qualquer linha, o interpretador analisa o arquivo inteiro. Se encontrar erros de sintaxe, ele lista **todos** no formato `arquivo:linha:coluna: mensagem`, informa o total e encerra com código de saída 1. Nada do programa roda, nem as linhas anteriores ao erro. Veja este arquivo `sintaxe.npas`:

```npas
begin
    WriteLn("início");
    var x: Integer
    x := 10;
    WriteLn(x +);
end.
```

<Output>
sintaxe.npas:4:5: missing ';' at 'x'
sintaxe.npas:5:16: mismatched input ')' expecting {'java', 'not', 'self', 'new', '(', '[', '#{', '-', REAL_NUM, INTEGER, STRING, IDENTIFIER}
2 erros de sintaxe.
</Output>

Repare que `"início"` não foi impresso. Com um único problema, a última linha diz `1 erro de sintaxe.`. Os módulos carregados com `uses` passam pela mesma verificação: um erro de sintaxe dentro de um módulo também impede o programa de rodar, e a mensagem aponta o arquivo do módulo.

::: info `-q` não esconde erros de sintaxe
A flag `-q` (ou `--no-warnings`) silencia apenas os avisos. Erros de sintaxe sempre aparecem.
:::

Erros que só acontecem durante a execução (divisão por zero, função inexistente) seguem outro caminho; veja [Tratamento de erros](../language/error-handling).

Com a estrutura no lugar, siga para [Variáveis e tipos](../language/variables-and-types).
