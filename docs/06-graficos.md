# Gráficos

A classe `Grafico` (`js/visual/Grafico.js`) desenha gráficos de funções em **SVG**: parábolas, retas, exponenciais, logaritmos, seno e cosseno. O mesmo gráfico é usado na página principal e na página de foto.

---

## 1. Como uma calculadora pede um gráfico

No `calcular()`, a calculadora chama `comGrafico(dados)` no `Resultado`:

```js
return new Resultado(resposta)
    .passo(...)
    .comGrafico({
        intervaloX: [-2, 6],                        // de onde até onde vai o eixo x
        funcoes: [(x) => x * x - 4 * x + 3],        // uma ou duas curvas
        verticais: [],                              // retas verticais x = k (opcional)
        pontos: [                                   // bolinhas com nome (opcional)
            { x: 1, y: 0, rotulo: 'x₁ = 1' },
            { x: 3, y: 0, rotulo: 'x₂ = 3' },
            { x: 2, y: -1, rotulo: 'V(2; −1)' },
        ],
        legendas: [],                               // nomes das curvas (opcional)
    });
```

- O **intervalo do y** é calculado sozinho (`calcularIntervaloY`), olhando as curvas e os pontos.
- A primeira curva usa a cor `--azul` (cinza do tema) e a segunda usa `--vermelho` (`Grafico.CORES`).
- Os passos da grade são "redondos" (1, 2, 5, 10, 20…), escolhidos por `passoBonito`.
- As curvas são cortadas na borda do quadro (`clipPath`).

Sem `comGrafico`, o gráfico fica escondido.

---

## 2. O zoom

**O zoom nunca muda o desenho:** a grossura da linha (3), o tamanho das bolinhas (raio 5,5) e os nomes continuam iguais. O que muda é o **fundo**: a quadrícula e os números dos eixos. A curva se redesenha sobre o fundo novo.

| Gesto | O que faz |
|---|---|
| Pinça com dois dedos | **Juntar os dedos aproxima**, abrir afasta (sentido escolhido para o QuantixLab) |
| Botões **+** e **−** | Aproximam ou afastam 1,5× (`PASSO_ZOOM`) |
| Ctrl + roda do mouse / pinça no touchpad | Mesmo sentido da pinça |
| Arrastar (com zoom) | Move o gráfico |
| **↺**, dois toques ou duplo clique | Volta ao tamanho original |

**Regras:**
- **Limites:** `ZOOM_MIN = 1`, que é o quadro original, e `ZOOM_MAX = 50`.
- **O gráfico não sai do quadro original:** não dá para afastar além dele nem arrastar para fora (`limitarVista`).
- **Mira nos pontos:** enquanto o aluno não arrastou, o **+** aproxima no ponto importante (raiz, vértice) mais perto do centro (`mirarNosPontos`). Sem pontos, mira na curva.
- **A grade encolhe com o zoom:** `Grafico.divisoes()` divide cada intervalo da régua em 1, 2, 4, 5 ou 10 partes. O tamanho desejado do quadradinho é `máx(10 px, original ÷ zoom^0,75)`, e o mínimo é 8 px, porque menor que isso vira borrão.
- **Desempenho:** o redesenho usa `requestAnimationFrame` (`pedirDesenho`), no máximo um por quadro da tela.

**Na página:**
- O quadro do gráfico usa `touch-action: pan-y`: um dedo rola a página normalmente.
- Com zoom ligado (classe `.com-zoom`), passa a `none`, e um dedo arrasta o gráfico.
- O zoom da **página** é desligado (`SemZoom`), mas o do gráfico continua, porque usa outros eventos (pointer e o Ctrl + roda do próprio quadro).

---

## 3. Tela cheia

O botão **⛶** chama `alternarTelaCheia()`:

1. Tenta a tela cheia do navegador (`requestFullscreen`). No celular, também tenta deitar a tela (`screen.orientation.lock('landscape')`).
2. Se o navegador não deixar (como o iPhone), usa a classe CSS `.tela-cheia`, que faz o gráfico ocupar a janela inteira.

Para sair: **⛶** de novo, **Esc** ou o botão voltar do celular. Em tela cheia, os botões de zoom ficam maiores (44 px), para o dedo.

O gráfico redesenha sozinho quando o tamanho muda (`ResizeObserver`), inclusive ao entrar e sair da tela cheia e ao girar o celular.
