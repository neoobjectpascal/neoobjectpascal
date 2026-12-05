# Componentes do DesktopInk

DesktopInk oferece **27 componentes**, organizados por categoria. Todos seguem a convenção `Componente(#{ props }, filhos)`: as props vêm num [literal de registro](../language/variables-and-types) `#{ ... }`, e os filhos podem ser uma lista de componentes ou um texto.

Qualquer componente aceita `visible: false` (fica fora do layout) e `width`/`height` para fixar o tamanho.

## Layout

| Componente                                      | Propriedades                                    |
|-------------------------------------------------|-------------------------------------------------|
| `Window`, `Container`, `Section`, `Col`, `Form` | `gap` (espaço vertical entre filhos, padrão 10) |
| `Row`                                           | `gap` (espaço horizontal, padrão 16)            |
| `Grid`                                          | `cols` (ou `columns`, padrão 2), `gap`          |
| `Card`                                          | `gap`; desenha um painel com borda              |
| `Sidebar`                                       | `width` (padrão 220)                            |
| `Divider`                                       | linha separadora                                |
| `Spacer`                                        | `width`, `height`                               |

```npas
Row(#{ gap: 24 }, [
    Sidebar(#{ width: 220 }, [
        Heading(#{ level: 3 }, "Menu"),
        Button(#{ variant: "primary" }, "Início"),
        Button(#{ variant: "secondary" }, "Config")
    ]),
    Container(#{ width: 700 }, [
        Grid(#{ cols: 2, gap: 16 }, [
            Card(#{}, [ StatCard(#{ label: "Vendas", value: "R$ 50k" }) ]),
            Card(#{}, [ StatCard(#{ label: "Meta", value: "78%" }) ])
        ])
    ])
])
```

## Texto e status

| Componente    | Propriedades                                               |
|---------------|------------------------------------------------------------|
| `Heading`     | `level` (1 é o maior); o texto vem dos filhos              |
| `Text`        | o texto vem dos filhos                                     |
| `Badge`       | texto curto em destaque                                    |
| `Alert`       | `variant`: `"info"` (padrão), `"error"` ou `"destructive"` |
| `StatCard`    | `label`, `value`                                           |
| `ProgressBar` | `value` (0 a 100), `showValue`                             |
| `Spinner`     | indicador de atividade                                     |

```npas
Heading(#{ level: 1 }, "Dashboard"),
Text(#{}, "Resumo do período."),
Alert(#{ variant: "info" }, "Sincronização concluída."),
ProgressBar(#{ value: 60, showValue: true })
```

## Formulários

| Componente                   | Propriedades                                                        | Evento              |
|------------------------------|---------------------------------------------------------------------|---------------------|
| `Button`                     | `variant` (`"primary"` ou `"secondary"`), `disabled`, `closeModal` | `onClick()`         |
| `TextInput`, `PasswordInput` | `value`, `placeholder`, `autoFocus`                                 | `onChange(texto)`   |
| `TextArea`                   | `value`, `rows`                                                     | `onChange(texto)`   |
| `Select`                     | `options` (lista), `value`, `disabled`                              | `onChange(opcao)`   |
| `Checkbox`                   | `checked`; o rótulo vem dos filhos                                  | `onChange(marcado)` |

```npas
Text(#{}, "Nome completo"),
TextInput(#{ value: nome, placeholder: "Seu nome", onChange: atualizarNome }),
Select(#{
    options: ["Admin", "Editor", "Leitor"],
    value: perfil,
    onChange: atualizarPerfil
}),
Checkbox(#{ checked: ativo, onChange: alternarAtivo }, "Ativo")
```

::: info Quando a janela é redesenhada
O `onClick` do `Button` e o `onChange` do `Select` e do `Checkbox` atualizam o estado e redesenham a janela, então o resto da tela já reflete a mudança. O `onChange` de `TextInput`, `PasswordInput` e `TextArea` atualiza o estado **sem** redesenhar a janela: o campo mantém o foco e a posição do cursor enquanto você digita, e o valor novo aparece no próximo evento que redesenha.
:::

## Dados

| Componente | Propriedades                                                                             | Eventos |
|------------|------------------------------------------------------------------------------------------|---------|
| `Table`    | `columns` (ou `headers`), `rows` (lista de listas), `selectedRow`, `editable`, `editors` | `onRowClick(linha)`, `onChange(linha, coluna, anterior, novo)`, `onSave(dados)` |
| `List`     | `options` (lista); sem `options`, usa o texto dos filhos                                 | nenhum  |

```npas
Table(#{
    columns: ["Nome", "Papel", "Status"],
    rows: [["Ana", "Admin", "Ativo"], ["Bruno", "Editor", "Pendente"]],
    editable: true,
    editors: #{
        Papel: #{ options: ["Admin", "Editor", "Leitor"] },
        Status: #{ options: ["Ativo", "Pendente", "Inativo"] }
    },
    onChange: onCellChange,
    onSave: salvar
}),
List(#{ options: ["Relatório mensal", "Backup", "Auditoria"] })
```

Com `editable: true`, as células podem ser editadas. `editors` define um editor por coluna; hoje o suportado é uma lista de opções. Cada edição de célula chama o `onChange` da tabela e redesenha a janela com o novo estado. Com `onSave`, a tabela ganha um botão **Salvar alteracoes** que entrega as linhas como texto, uma por linha, com as colunas separadas por ` | `.

## Modal

| Propriedade     | Tipo     | Padrão  | Descrição                                            |
|-----------------|----------|---------|------------------------------------------------------|
| `open`          | Boolean  | `false` | O modal só aparece quando é verdadeiro               |
| `title`         | String   | nenhum  | Título do modal                                      |
| `onClose`       | Callback | nenhum  | Chamado ao fechar; a janela é redesenhada em seguida |
| `closeOnEscape` | Boolean  | `true`  | Fecha com Esc                                        |

```npas
Modal(#{ open: modalAberto, title: "Novo projeto", onClose: fecharModal, closeOnEscape: true }, [
    Text(#{}, "Preencha os dados para criar o projeto."),
    TextInput(#{ placeholder: "Nome do projeto" }),
    Button(#{ closeModal: true }, "Cancelar")
])
```

O modal aparece por cima da janela, com um fundo escurecido que bloqueia cliques e rolagem. Se houver mais de um modal aberto, aparece o último. Além do Esc, botões com `closeModal: true` também fecham o modal. Ao fechar, `onClose` é chamado e a janela é redesenhada; normalmente o handler só faz `modalAberto := false`.

O contrato `open`, `onClose` e `closeOnEscape` é o mesmo do TerminalInk e do WebInk.

## Integração com o editor visual

O editor `.xnpas` do VS Code tem o DesktopInk como terceiro alvo. Você pode alternar entre WebInk, TerminalInk e DesktopInk na barra de ferramentas, e o editor gera o código `.npas` correspondente. Modais e opções de janela como `centered` e `maximized` são preservados na sincronização bidirecional.

Veja o guia do [Editor visual (.xnpas)](../features/ui-builder).
