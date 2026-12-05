# DesktopInk

DesktopInk cria janelas nativas de desktop a partir de um programa NeoObjectPascal. É o terceiro framework de interface da linguagem, ao lado do TerminalInk (terminal) e do WebInk (navegador), e segue o mesmo modelo: o estado fica em variáveis globais, os handlers são funções comuns e a tela é uma função que devolve uma árvore de componentes.

Este documento descreve a implementação atual, no pacote `com.neoobjectpascal.desktop`.

## Como usar

```npas
uses desktopink;

var cliques: Integer;

function contar(): Boolean
begin
    cliques := cliques + 1;
    return true;
end;

function tela(): Object
begin
    return Window(#{}, [
        Heading(#{ level: 1 }, "Contador"),
        Text(#{}, "Cliques: " + cliques),
        Button(#{ onClick: contar }, "Somar")
    ]);
end;

begin
    cliques := 0;
    render(#{ principal: tela }, #{ title: "Contador", width: 480, height: 320, centered: true });
end.
```

- `uses desktopink;` registra os componentes e o `render`. Um programa usa só um framework de interface: misturar `desktopink` com `terminalink` ou `webink` gera erro.
- `render(telas, opcoes)` abre a janela e bloqueia até ela ser fechada. A primeira função de `telas` é a tela mostrada.
- Em ambiente sem tela (por exemplo, um servidor de CI (Continuous Integration)), `render` não abre nada, avisa no terminal e retorna.

### Opções de `render`

| Opção | Padrão | Efeito |
| --- | --- | --- |
| `title` | `"DesktopInk"` | Título da janela |
| `width`, `height` | `960`, `720` | Tamanho inicial em pixels |
| `centered` | `true` | Centraliza a janela na tela (ignorado quando `maximized` é verdadeiro) |
| `maximized` | `false` | Abre maximizada |
| `theme` | `"auto"` | `"light"`, `"dark"`, `"system"` ou `"auto"` (os dois últimos seguem a aparência do sistema) |

## Componentes

Todos seguem a convenção `Componente(#{ props }, filhos)`. Os filhos podem ser uma lista de componentes ou um texto; valores simples passados como argumento viram o texto do componente.

### Layout

| Componente | Props principais |
| --- | --- |
| `Window`, `Container`, `Section`, `Col`, `Form` | `gap` (espaço vertical entre filhos, padrão 10) |
| `Row` | `gap` (espaço horizontal, padrão 16) |
| `Grid` | `cols` (ou `columns`, padrão 2), `gap` |
| `Card` | `gap`; desenha um painel com borda |
| `Sidebar` | `width` (padrão 220) |
| `Divider`, `Spacer` | `Spacer` aceita `width` e `height` |

Qualquer componente aceita `visible: false` (fica fora do layout) e `width`/`height` para fixar o tamanho.

### Texto e status

| Componente | Props principais |
| --- | --- |
| `Heading` | `level` (1 é o maior) |
| `Text` | o texto vem dos filhos |
| `Badge` | texto curto em destaque |
| `Alert` | `variant`: `"info"` (padrão), `"error"` ou `"destructive"` |
| `StatCard` | `label`, `value` |
| `ProgressBar` | `value` (0 a 100), `showValue` |
| `Spinner` | indicador de atividade |

### Entrada de dados

| Componente | Props | Evento |
| --- | --- | --- |
| `Button` | `variant` (`"primary"` ou `"secondary"`), `disabled`, `closeModal` | `onClick()` |
| `TextInput`, `PasswordInput` | `value`, `placeholder`, `autoFocus` | `onChange(texto)` |
| `TextArea` | `value`, `rows` | `onChange(texto)` |
| `Select` | `options` (lista), `value`, `disabled` | `onChange(opcao)` |
| `Checkbox` | `checked`; o rótulo vem dos filhos | `onChange(marcado)` |

### Dados

| Componente | Props | Eventos |
| --- | --- | --- |
| `Table` | `columns` (ou `headers`), `rows` (lista de listas), `selectedRow`, `editable`, `editors` | `onRowClick(linha)`, `onChange(linha, coluna, anterior, novo)`, `onSave(dados)` |
| `List` | `options` (lista); sem `options`, usa o texto dos filhos | nenhum |

Com `editable: true`, as células podem ser editadas. `editors` define um editor por coluna; hoje o suportado é uma lista de opções, por exemplo `#{ Status: #{ options: ["Ativo", "Inativo"] } }`. Com `onSave`, a tabela ganha um botão "Salvar alteracoes" que entrega as linhas como texto, uma por linha, com as colunas separadas por ` | `.

### Modal

```npas
Modal(#{ open: modalAberto, title: "Confirmar", onClose: fecharModal, closeOnEscape: true }, [
    Text(#{}, "Deseja continuar?"),
    Button(#{ closeModal: true }, "Cancelar")
])
```

- O modal aparece por cima da janela, com fundo escurecido que bloqueia cliques e rolagem.
- Só é mostrado quando `open` é verdadeiro. Se houver mais de um modal aberto, aparece o último.
- Esc fecha o modal quando `closeOnEscape` é verdadeiro (padrão). Botões com `closeModal: true` também fecham.
- Ao fechar, `onClose` é chamado e a janela é redesenhada; o handler normalmente faz `modalAberto := false`.

O contrato `open`, `onClose` e `closeOnEscape` é o mesmo do TerminalInk e do WebInk.

## Ciclo de atualização

1. O usuário interage com um componente.
2. O Swing chama o handler NeoObjectPascal correspondente, que altera o estado global.
3. O runtime pede um redesenho: chama de novo a função da tela e troca o conteúdo da janela pela árvore nova.

Redesenham a janela: `onClick` de `Button`, `onChange` de `Select`, de `Checkbox` e de célula de `Table`, `onRowClick`, `onSave` e o `onClose` do modal.

O `onChange` de `TextInput`, `PasswordInput` e `TextArea` não redesenha a janela, de propósito: trocar o campo a cada tecla tiraria o foco e o cursor dele. O valor novo já está no estado e aparece no próximo evento que redesenha.

Os handlers rodam na EDT (Event Dispatch Thread), a thread de eventos do Swing. Um handler demorado congela a janela até terminar.

## Temas

O tema define 13 cores semânticas (fundo, texto, primária, secundária, borda, destrutiva e outras), nas versões clara e escura. `"system"` e `"auto"` escolhem entre as duas pela luminosidade do fundo do Look and Feel ativo. O tema é fixado na abertura da janela; não há troca em tempo de execução.

## Arquivos

| Arquivo | Papel |
| --- | --- |
| `DesktopInk.java` | Registra os componentes e o `render` quando o programa faz `uses desktopink` |
| `DesktopWidgets.java` | Monta os nós (`DesktopNode`) a partir dos argumentos |
| `DesktopRuntime.java` | Janela, ciclo de redesenho, modal e opções de `render` |
| `DesktopRenderer.java` | Converte cada nó em um componente Swing |
| `Theme.java` | Paletas clara e escura e a escolha automática |
| `Props.java` | Leitura tolerante de props (texto, número, booleano) |

## Limitações conhecidas

- Não há navegação entre telas (`navigate`) nem troca de tema em tempo de execução (`setTheme`), que existem no TerminalInk e no WebInk.
- Não há gráficos (`Chart`), que existem no WebInk.
- Cada evento reconstrói a árvore inteira de componentes; telas muito grandes podem ficar lentas.
- O editor visual (UI Builder) gera programas DesktopInk a partir de arquivos `.xnpas`; o interpretador não lê `.xnpas` diretamente.
