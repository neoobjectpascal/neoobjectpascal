# DesktopInk: introdução

**DesktopInk** é o framework de aplicações desktop nativas do NeoObjectPascal. Com `uses desktopink;` você monta janelas nativas com componentes declarativos, tema claro ou escuro e o mesmo modelo reativo do TerminalInk e do WebInk: o estado fica em variáveis globais, os handlers são funções comuns e a tela é uma função que devolve uma árvore de componentes.

Diferente do TerminalInk (terminal) e do WebInk (navegador), o DesktopInk abre uma **janela Swing de verdade**, sem dependências externas.

```npas
uses desktopink;

var cliques: Integer;

function contar(): Boolean
begin
    cliques := cliques + 1;
    return true;
end;

function principal(): Object
begin
    return Window(#{ gap: 12 }, [
        Heading(#{ level: 1 }, "Olá, DesktopInk!"),
        Text(#{}, "Cliques: " + cliques),
        Button(#{ variant: "primary", onClick: contar }, "Somar")
    ]);
end;

begin
    cliques := 0;
    render(#{ principal: principal }, #{
        title: "Meu App",
        width: 480,
        height: 320,
        centered: true,
        theme: "auto"
    });
end.
```

`render(telas, opcoes)` abre a janela e só retorna quando ela é fechada. A primeira função do registro `telas` é a tela mostrada. Cada clique em **Somar** chama `contar`, que muda `cliques`, e a janela é redesenhada com o valor novo.

::: tip TerminalInk, WebInk e DesktopInk não se misturam
Um programa é **totalmente TerminalInk, totalmente WebInk ou totalmente DesktopInk**. Usar dois `uses` de interface diferentes no mesmo programa gera um erro claro.
:::

::: info Sem tela disponível
Num ambiente sem interface gráfica, como um servidor de CI (Continuous Integration), `render` não abre nada: avisa `[DesktopInk] render skipped (headless environment)` e retorna.
:::

## Opções de renderização

O segundo argumento de `render` aceita estas opções:

| Opção              | Tipo    | Padrão          | Descrição                                   |
|--------------------|---------|-----------------|---------------------------------------------|
| `title`            | String  | `"DesktopInk"`  | Título da janela                            |
| `width`            | Integer | 960             | Largura inicial, em pixels                  |
| `height`           | Integer | 720             | Altura inicial, em pixels                   |
| `centered`         | Boolean | `true`          | Centraliza a janela na tela (ignorado quando `maximized` é `true`) |
| `maximized`        | Boolean | `false`         | Abre a janela maximizada                    |
| `theme`            | String  | `"auto"`        | `"light"`, `"dark"`, `"system"` ou `"auto"` |

```npas
render(#{ principal: principal }, #{
    title: "Painel",
    width: 1100,
    height: 720,
    centered: true,
    maximized: false,
    theme: "dark"
});
```

## Tema

DesktopInk tem dois temas completos, claro (`"light"`) e escuro (`"dark"`). Os valores `"auto"` e `"system"` são equivalentes: seguem a aparência do sistema e escolhem o tema claro ou escuro de acordo com ela. `"auto"` é o padrão, então uma janela sem a opção `theme` já acompanha o sistema.

O tema é fixado quando a janela abre, pela opção `theme` do `render`.

::: warning Sem `setTheme` no DesktopInk
Diferente do TerminalInk e do WebInk, o DesktopInk não troca de tema em tempo de execução e não tem a função `setTheme`. Chamá-la lança o erro `Função 'setTheme' não encontrada`.
:::

## Componentes

DesktopInk oferece 27 componentes de layout, texto, formulários, tabelas e modal. Veja a [lista completa de componentes](./components).

## Como funciona

1. `render(#{ telas }, opcoes)` abre uma janela Swing e constrói a árvore de componentes.
2. O estado vive em variáveis globais do NeoObjectPascal.
3. Uma interação (clique, digitação, escolha num `Select`, checkbox marcado, célula de tabela editada, modal fechado) chama o handler correspondente, que altera o estado.
4. Em seguida o runtime chama de novo a função da tela e troca o conteúdo da janela pela árvore nova. Isso acontece no `onClick` do `Button`, no `onChange` do `Select`, do `Checkbox` e de célula da `Table`, no `onRowClick`, no `onSave` e no `onClose` do `Modal`.
5. A exceção é o `onChange` de `TextInput`, `PasswordInput` e `TextArea`: ele atualiza o estado **sem** redesenhar a janela, para que o campo não perca o foco nem a posição do cursor enquanto você digita. O valor novo aparece no próximo evento que redesenha.
6. Os handlers rodam na EDT (Event Dispatch Thread), a thread de eventos do Swing. Um handler demorado congela a janela até terminar.

::: warning O que o DesktopInk ainda não tem
Não há navegação entre telas (`navigate`) nem gráficos (`Chart`), que existem no WebInk. Cada evento reconstrói a árvore inteira de componentes, então telas muito grandes podem ficar lentas.
:::

::: tip Executável nativo
Use `--build` para gerar um executável nativo com `jpackage`. Veja [Gerar executáveis nativos](../testing/building-executables).
:::

A seguir, conheça todos os [Componentes do DesktopInk](./components).
