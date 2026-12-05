# Diagramas (.draw)

A extensão do VS Code abre arquivos **`.draw`** num editor de diagramas com traço desenhado à mão, o mesmo do [Excalidraw](https://excalidraw.com). Você desenha retângulos, losangos, elipses, setas, linhas, texto e traço livre, e o diagrama fica salvo no projeto ao lado do código.

![Editor de diagramas](/screenshots/diagram-editor.jpg)

## Criando um diagrama

1. Clique com o botão direito numa pasta do Explorer e escolha **"New Diagram (.draw)"**, ou execute o comando pela paleta (`Cmd/Ctrl+Shift+P`).
2. Dê um nome ao arquivo. O diagrama abre direto no editor.

Qualquer arquivo `.draw` existente abre no editor de diagramas ao ser clicado.

## O arquivo `.draw`

O `.draw` é um JSON (JavaScript Object Notation) no mesmo formato dos arquivos `.excalidraw`: uma lista de elementos, a cor de fundo e as imagens coladas no desenho. Por isso:

- dá para levar um diagrama para o excalidraw.com e trazer de volta (basta trocar a extensão do arquivo);
- o arquivo funciona bem com o Git, porque o editor grava sempre no mesmo formato e não regrava o arquivo quando nada mudou;
- zoom, rolagem e seleção não são salvos: são estado da tela, não do diagrama.

Salvar, desfazer alterações não salvas e o salvamento automático funcionam como em qualquer arquivo do VS Code. Se o `.draw` mudar por fora (um `git pull`, por exemplo), o editor mostra a versão nova.

## Exportando

No menu do editor (o ícone ☰ no canto superior esquerdo) há **Exportar como SVG…** e **Exportar como PNG…**. Os mesmos comandos estão na paleta como **"Export Diagram as SVG"** e **"Export Diagram as PNG"**, e o de SVG (Scalable Vector Graphics) também aparece no topo do editor. O VS Code pergunta onde salvar a imagem.

## Tema e idioma

- O tema segue o do VS Code (claro ou escuro). Para fixar um, use a configuração `neoobjectpascal.draw.theme` com `light` ou `dark`; o padrão é `auto`.
- O idioma da interface segue a configuração `neoobjectpascal.uiBuilder.language` (português, inglês, alemão, francês ou italiano).

## Limitações

- O editor funciona sem internet. Por isso, a biblioteca de formas prontas do site do Excalidraw não está disponível.
- Texto em chinês, japonês ou coreano usa a fonte do sistema, e não a fonte manuscrita.
- Imagens coladas ficam dentro do `.draw`, então imagens grandes deixam o arquivo grande.

O editor usa a biblioteca `@excalidraw/excalidraw`, distribuída sob a licença MIT (Massachusetts Institute of Technology).
