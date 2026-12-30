# Visual e celular

Todo o visual está em **um arquivo só**: `css/estilo.css`. O site é **sempre claro** (fundo branco, letras pretas), mesmo com o celular no modo escuro.

---

## 1. Cores e fontes

As cores e tamanhos ficam em variáveis no começo do arquivo (`:root`). Mudando ali, muda no site inteiro.

| Variável | Valor | Uso |
|---|---|---|
| `--cinza` | `#898989` | linhas e bordas fortes, primeira curva dos gráficos |
| `--cinza-claro` | `#D9D9D9` | bordas suaves e fundos de destaque |
| `--vermelho` | `#FF4D4D` | erros, dúvidas, segunda curva, barrinha dos módulos |
| `--verde` | `#4DFFBC` | botão escolhido, resposta, scanner, foco do teclado |
| `--tinta` | `#000000` | letras e números |
| `--fundo` / `--papel` | `#ffffff` | fundo da página e dos quadros |
| `--fonte` | Arial, Helvetica, sans-serif | fonte do site todo |
| `--tamanho` | 14 px (celular e computador) | tamanho da letra |
| `--tamanho-titulo` | 19 px | só o nome "QuantixLab" |

O valor base de `--tamanho` no `:root` é 12pt (16 px), mas os blocos do fim do arquivo baixam para **14 px** no celular (celular ou tablet até 860 px) e no computador (o resto). Para mudar o tamanho da letra do site, altere esses blocos.

O nome **"QuantixLab"** do cabeçalho tem uma arte própria: "Lab" fica numa pílula verde, com um ícone de calculadora ao lado. Veja a seção "Arte do nome".

---

## 2. Organização do `estilo.css`

| Seção | O que tem |
|---|---|
| Variáveis de tema | cores, fonte, tamanhos |
| Cabeçalho / Arte do nome | topo da página e logotipo |
| Layout principal | duas colunas no computador (menu de 270 px + calculadora), uma no celular |
| Barra lateral / Menu de conteúdos no celular | lista, busca, filtros e o menu que desliza |
| Painel, Fórmulas, Formulário, Resposta | o quadro da calculadora |
| Gráfico e figuras | gráfico, botões de zoom, tela cheia, desenhos |
| Passo a passo | modos, lista de passos, frações empilhadas, contas armadas, tabelas |
| Rodapé | texto final e a linha de direitos autorais |
| Página de foto ou arquivo | botões grandes, prévia, progresso, texto lido |
| Scanner | moldura da câmera e recorte |
| Conta escaneada | caixinhas dos caracteres, faixa verde, opções de troca |
| Blocos finais (`@media`) | ajustes do celular e do computador (letra, menu, botão Conteúdos) |

> Regras do fim do arquivo **ganham** das regras de cima com o mesmo seletor. Por isso os ajustes de tamanho estão no fim.

---

## 3. Celular

O site é **responsivo**: o mesmo HTML se arruma em telas de 320 px até monitores grandes.

| Largura | O que muda |
|---|---|
| até 860 px **com tela de toque** (celular, tablet) ou até 600 px em qualquer aparelho | uma coluna; a lista de conteúdos vira o **menu lateral** (☰ Conteúdos). No PC com mouse a barra lateral continua até 601 px, para notebooks com escala de 125–150% no Windows e janelas estreitas |
| até 480 px | listas de opções com letra de 11pt, para o texto caber |
| até 360 px | listas de opções com letra de 10pt (celulares bem estreitos) |

### Menu lateral (celular e tablet, ou janelas até 600 px)

- O botão **☰ Conteúdos** fica no começo da página e rola junto com ela, como o botão "Calculadoras".
- O menu desliza da esquerda, com largura `min(78vw, 290px)`, letra de 14 px e itens sem negrito (só o conteúdo aberto fica em negrito).
- O topo do menu ("Conteúdos" e ✕) fica preso no alto ao rolar a lista.
- Com o menu aberto, a página de trás não rola (`body.menu-aberto`).
- Fecha com ✕, toque no fundo escuro, Esc ou ao escolher um conteúdo, que rola a página até a calculadora.
- Abre já mostrando o conteúdo atual.

### Toque

- Botões e itens têm pelo menos 38–44 px de altura, para o dedo.
- Campos que nunca são negativos abrem o **teclado numérico** (`inputmode="decimal"`).

---

## 4. Zoom da página desligado

O zoom da página inteira foi desligado nas duas páginas. O zoom do **gráfico** continua funcionando.

| Onde | Como |
|---|---|
| Android | `<meta name="viewport" content="…, maximum-scale=1, user-scalable=no">` |
| Toque duplo | `html { touch-action: manipulation; }` |
| iPhone (ignora o viewport) | `SemZoom` cancela os eventos `gesturestart`/`gesturechange` |
| Computador | `SemZoom` cancela Ctrl + roda do mouse (e a pinça do touchpad) e Ctrl +, Ctrl −, Ctrl 0 |

Ainda dá para ampliar pelo menu do navegador no computador (⋮ → Zoom), e no celular aumentando a letra nas configurações do aparelho. Isso é importante para quem enxerga pouco.

Com a página sem zoom, o iPhone também deixa de ampliar ao tocar num campo, então os campos podem ter letra menor que 16 px.

---

## 5. Acessibilidade

- Botões com `aria-label` (zoom do gráfico, fechar menu, caracteres do scanner).
- O menu usa `aria-controls` e `aria-expanded`.
- Animações (faixa do scanner, caracteres) são desligadas quando o sistema pede menos movimento (`prefers-reduced-motion`).
- Contraste alto: letras pretas em fundo branco.
- O site funciona pelo teclado (Tab, Enter, Esc).

---

## 6. Bloqueadores de anúncio

Algumas extensões de bloqueio de anúncio (por exemplo, o "Ads Blocker" do Firefox) colocam na página milhares de regras genéricas. Uma delas esconde os elementos que **não são** `div`, `p`, `section`… e que ficam dentro de um filho de `<main>`. Antes da correção, ela escondia o campo de busca e a lista do menu, e a barra mostrava só os filtros.

Por isso, no `matematica.html`, a busca, os filtros e a lista ficam dentro de `<div class="menu-corpo">`. **Não tire esse `div`.** Ao criar coisas novas, prefira colocá-las dentro de um `<div>` ou `<section>`, e não direto num `<aside>` ou `<nav>` filho de `<main>`.

**Diagnóstico:** abrindo o site com `?diag` no fim do endereço (`quantixlab.com.br/?diag`), aparece no topo uma caixa com as medidas da barra, os erros de JavaScript e as regras de extensões que escondem algum elemento. É o arquivo `js/Diagnostico.js`, que não faz nada no endereço normal.

## Fonte do logo

As letras de **Quantix** e **Lab** usam a fonte **Space Grotesk**, no peso Bold (700), do Google Fonts (licença SIL Open Font License 1.1). Elas não são texto: estão desenhadas como caminhos SVG dentro do HTML (`<svg class="logo-texto">`). Por isso o site não carrega nenhum arquivo de fonte, e o logo abre na hora e fica igual em qualquer aparelho, até sem internet. O resto do site continua em Arial.

Para mudar o texto do logo, é preciso gerar os caminhos de novo a partir do arquivo da Space Grotesk (por exemplo, com a biblioteca `fontkit` do Node) e trocar o `<svg>` no `matematica.html`, no `foto.html` e no `index.html`. Depois, rode `node ferramentas/gerar-paginas.js`.
