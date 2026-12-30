# Leitura por foto ou arquivo

Este documento explica como a página **Resolver por foto ou arquivo** (`foto.html`) transforma uma foto em uma conta resolvida. **Tudo acontece no aparelho do aluno**: nenhuma imagem é enviada para servidor, e não há inteligência artificial paga.

---

## 1. O caminho completo

```
 Câmera ao vivo ──► Fotografar ─┐
 (Camera)                       ├──► Recorte ──► LeitorDeArquivo.lerImagem ──► texto
 Escolher arquivo (foto) ───────┘   (Recorte)        │                           │
                                                     ├─ Tesseract.js (votação)   │
 Escolher arquivo (PDF/.txt) ──► LeitorDeArquivo.ler │                           │
                                                     └─ LeitorDeCaracteres ──────┤
                                                        (+ VisorDeCaracteres)    ▼
                                                                         "Texto lido"
                                                                               │
                                                         InterpretadorQuestao.interpretar
                                                                               │
                                                     { id da calculadora, valores } ──► Conteudo.calcular ──► PainelResultado
```

Quem liga tudo é a classe `PaginaFoto` (`js/interface/PaginaFoto.js`).

---

## 2. Câmera e scanner (`Camera`)

- `Camera.disponivel()` diz se o navegador deixa usar a câmera ao vivo. Isso **só funciona em https** (ou em `localhost`).
- `ligar()` pede permissão ao aluno e abre a câmera traseira (ideal 1920×1080). `trocar()` alterna entre frontal e traseira.
- A tela mostra uma **moldura verde** ("Coloque a conta aqui") com o resto escurecido. O tamanho dela é `Camera.MOLDURA = { x: 0.06, y: 0.32, w: 0.88, h: 0.36 }`, em frações da imagem, e precisa ser igual ao CSS `.moldura`.
- `fotografar()` copia o quadro inteiro do vídeo para um canvas. O recorte já abre no retângulo da moldura.
- Sem câmera ao vivo (http no celular, navegador antigo), o botão **Tirar foto** abre o aplicativo da câmera (`<input capture="environment">`).

## 3. Recorte (`Recorte`)

- Mostra a foto com um retângulo ajustável: arrastar o meio move, arrastar um dos quatro cantos redimensiona (tamanho mínimo de 8% da foto).
- O retângulo é guardado em **frações** (0 a 1), então funciona em qualquer tamanho de tela.
- `recortar()` devolve um canvas só com a parte escolhida, **na resolução original** da foto.
- Fotos da galeria (`Escolher arquivo`) também passam pelo recorte. PDF e .txt são lidos direto.

## 4. Leitura da foto (`LeitorDeArquivo.lerImagem`)

### 4.1 Preparação da imagem (`prepararCanvas`)

1. **Tamanho:** fotos gigantes ficam lentas, e fotos pequenas são lidas com erro. Por isso a imagem é ajustada para uns 1600 pontos, ou para uma altura escolhida no caso de uma linha (ampliação de até 4 vezes).
2. **Tons de cinza** e uma leve suavização, que tira o chuvisco da câmera.
3. **Preto e branco adaptativo** (método de Bradley): cada ponto é comparado com a média da vizinhança. Fica preto se for 15% mais escuro que ela. Assim sombra, papel amarelado e luz desigual somem.
4. **Margem** da cor do papel em volta, porque o leitor costuma pular o caractere que encosta na borda.

### 4.2 Achar a conta (`areaDaTinta`)

- Separa a tinta em blocos de colunas e mede a altura de cada bloco.
- Descarta blocos **muito mais altos que as letras** que encostam na beirada: dedo, sombra, borda da folha. Era isso que fazia aparecer um "1" a mais no fim da conta.
- Se o resultado é **uma linha só** (largura ≥ 2,2 × altura), recorta só essa linha.

### 4.3 Várias leituras com votação

O Tesseract.js é chamado várias vezes, com imagens e modos diferentes:

| Situação | Tentativas |
|---|---|
| Conta numa linha só | linha com **50, 80 e 120 pontos de altura**, em preto e branco e em cinza (modo "uma linha") e, por último, o modo "só caracteres de conta" (`0-9 x + - = ( ) [ ] / : . , * % ^`) |
| Folha com várias linhas | imagem inteira em preto e branco e em cinza (modo "página") |

**Por que várias alturas:** o leitor erra muito com letra grande demais (≈200 pontos), por exemplo lendo "5(x" como "NX". Entre 50 e 120 pontos ele acerta.

Cada leitura vira um **voto**:
- a pontuação é a confiança do leitor (0–100), **+50** se o site entende a conta, **+10** se os parênteses fecham, **+2** por número ou x encontrado e **−15** por símbolo estranho;
- leituras iguais, depois de arrumadas, somam votos, e cada voto extra vale **+20**;
- a leitura **para** quando 3 tentativas concordam com pontuação ≥ 100.

Só ficam as linhas lidas com confiança ≥ 50 (`CONFIANCA_MINIMA`); se nenhuma passar, fica a melhor. Questões com palavras não usam o modo "só caracteres de conta", que apagaria as letras.

O Tesseract é criado **uma vez só** (`leitorPronto`) e reaproveitado nas próximas fotos.

### 4.4 Leitura caractere por caractere (`LeitorDeCaracteres`)

Para contas **numa linha e sem palavras**, depois da votação:

1. **Separar os caracteres:**
   - cada mancha de tinta ligada é um pedaço (vizinhança de 8 pontos);
   - pontinhos de ruído saem;
   - pedaços um em cima do outro viram um caractere só (`=`, `÷`, `:`, `%`);
   - caracteres grudados, largos demais, são divididos no ponto de menos tinta.
2. **Medir a linha:** altura típica de um número (percentil 70 das alturas) e a linha de base.
3. **Comparar com desenhos:**
   - cada símbolo de `0123456789x+-=()[]/÷:.,%` é desenhado em **11 fontes** (Arial, Times, Comic Sans, Courier, Verdana, Georgia, genéricas e negrito);
   - o caractere da foto e cada desenho viram uma grade de 20×20;
   - a nota é a semelhança das grades, com desconto por diferença de **proporção**, **altura** e **posição na linha** (assim "−" e "=" e "." e "," não se confundem).
4. **Expoente:** um número ou x menor (≤ 75% da altura) e acima da linha vira expoente ("x2" pequeno e alto → `x^2`).
5. **Juntar com o Tesseract (`combinar`):**
   - se as duas leituras têm o mesmo número de caracteres, compara uma a uma: fica a do Tesseract quando o desenho também a acha provável (até 0,12 abaixo da melhor nota); senão, fica a do desenho;
   - se o número de caracteres for diferente, usa os desenhos quando estão confiantes (média ≥ 0,75) e a conta faz sentido.

Os desenhos são feitos uma vez (≈ 200 ms) e guardados em `LeitorDeCaracteres.cache`. Cada conta leva uns 20 ms.

### 4.5 Mostrar e corrigir (`VisorDeCaracteres`)

- Mostra a linha em preto e branco, cortada rente aos caracteres, com uma caixinha e um rótulo por caractere. Uma faixa verde passa pela conta (animação desligada se o sistema pedir menos movimento).
- Nota abaixo de 0,6 = caixinha **vermelha** (dúvida).
- Tocar num caractere abre as opções (as 5 mais parecidas mais números e sinais comuns) e **Apagar**. A troca refaz o texto e resolve de novo.
- Se o aluno editar o "Texto lido" à mão, o visor é **desligado** (`desligar()`), para não apagar o que foi digitado.

## 5. PDF e texto

- **PDF digitado:** usa o texto do próprio arquivo (PDF.js), juntando as linhas pela altura.
- **PDF escaneado:** desenha a página em imagem (escala 2×) e lê como foto.
- Lê até **3 páginas** (`PAGINAS_PDF`).
- **.txt:** lê o texto direto.

## 6. Interpretar a questão (`Interpretador`)

`Interpretador.interpretar(texto, catalogo)` é a porta de entrada (usada na página de foto e na caixa da página inicial). Ela tenta, nesta ordem, e devolve `{ id, valores, tipo, lido }` ou `null`:

1. **`InterpretadorQuimica`**: massa molar e número de mols ("quantos mols há em 36 g de água?", aceita nomes como água, glicose, gás carbônico), Nox e balanceamento. Corrige `H2S 04` → `H2SO4` e `H20` → `H2O`.
2. **`InterpretadorCiencias`**: Física e Química com números e unidades; testa as fórmulas das calculadoras. A primeira palavra depois de "qual/quanto" pesa mais ("Quanto **tempo** leva para chegar ao chão?" pede o tempo, não a velocidade). Corrige `g = 10 m/s?` → `m/s²` e `10 O` → `10 Ω` em texto de resistor.
3. **`InterpretadorQuestao`**: Matemática, descrita abaixo.

### Leitura de várias linhas

`LeitorDeArquivo.areaDaTinta` separa a tinta em faixas (linhas de texto). Uma linha só: lê a conta em vários tamanhos e confere caractere por caractere. De 2 a 8 linhas: cada linha é recortada e lida sozinha, com votos, e as linhas são juntadas (ler o bloco de uma vez embaralhava e perdia linhas). Mais que isso: lê como página.

### 6.1 Limpeza e correção de enganos comuns da leitura

| Lido | Vira | Regra |
|---|---|---|
| `x?`, `xº`, `X?`, `xX?` | `x^2` | x² mal lido |
| `x2`, `x3` (antes de sinal ou do fim) | `x^2`, `x^3` | número depois do x só pode ser expoente |
| `3Xx`, `3xX`, `3xx` | `3x` | x lido duas vezes |
| `X` depois de número | `x` | |
| `NX` (sobrando um ")" sem par) | `5(x` | "5(" grudado |
| `S` no meio da conta | `5` | `Sx7+3` → `5x7+3` |
| `l`, `I` no meio da conta | `1` | |
| `O` junto de números | `0` | `1O` → `10` |
| letra solta no fim, `\|`, aspas | (some) | dedo ou borda da foto |
| `a)`, `1.`, `2)` no começo | (some) | marcador de questão |

### 6.2 Detectores

Primeiro, o texto inteiro passa pelos detectores de enunciado:

| Detector | Exemplo | Calculadora |
|---|---|---|
| `sistema` | `x + y = 10` e `x − y = 2` (na mesma linha ou em linhas) | Sistema 2x2 |
| `poligono` | `soma dos ângulos internos de um hexágono` | Ângulos de polígonos |
| `pitagoras` | `os catetos medem 3 cm e 4 cm`, `hipotenusa 10 e cateto 6` | Pitágoras |
| `media` | `média de 4, 8, 6 e 10` | Média, mediana e moda |
| `progressao` | `numa PA, a1 = 2 e r = 3, qual o 10º termo?` (PG com q) | PA ou PG |
| `juros` | `R$ 1000 a juros compostos de 10% ao mês durante 2 meses` | Juros |
| `probabilidade` | `sair 6 num dado`, `número par`, `cara numa moeda` | Probabilidade |

Depois, cada linha (e por último o texto todo) passa pelos detectores de conta, nesta ordem:

| Detector | Exemplo | Calculadora |
|---|---|---|
| `porcentagem` | `20% de 150` | Porcentagem |
| `mmcMdc` | `mmc de 12 e 18` | MMC e MDC |
| `raiz` | `raiz quadrada de 144`, `√72` | Raiz |
| `logaritmo` | `log de 8 na base 2` | Logaritmo |
| `equacao` | `5(x + 3) = 3x − 1`, `x² − 5x + 6 = 0` | Equação do 1º grau ou Bhaskara |
| `fracoes` | `3/4 + 5/6` | Frações |
| `expressao` | `[2 + (3 − 1)] : 4` | Expressão numérica |

### 6.3 Equações com parênteses

`polinomio(lado)` é um pequeno analisador (descida recursiva: expressão → termo → fator → potência → primário). Ele:
- entende parênteses, colchetes e chaves;
- entende multiplicação sem sinal (`5(x + 3)`, `x(x − 5)`) e divisão por número (`x/2`);
- entende `^` até o grau 2.

Cada lado vira os coeficientes `[c0, c1, c2]`. Depois:
- **grau 1** → Equação do 1º grau (`ax + b = cx + d`);
- **grau 2** → Bhaskara (completa ou incompleta);
- **grau maior** → não interpreta.

O texto "Entendi a questão como…" mostra a forma original e a arrumada: "5(x + 3) = 3x − 1, ou seja, 5x + 15 = 3x − 1".

## 7. Bibliotecas externas

| Biblioteca | Endereço (em `LeitorDeArquivo`) | Licença |
|---|---|---|
| Tesseract.js 5 (+ dados `por` e `eng`) | `cdn.jsdelivr.net/npm/tesseract.js@5` | Apache 2.0 |
| PDF.js 3.11.174 | `cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174` | Apache 2.0 |

São carregadas **só na primeira vez** que a leitura é usada (`carregarScript`). Para o site funcionar 100% offline (por exemplo, num aplicativo), é preciso baixar esses arquivos para dentro do projeto e trocar os endereços. Veja [08-testar-e-publicar.md](08-testar-e-publicar.md).

## 8. Limites conhecidos

- **Letra à mão** é lida bem pior que texto impresso. A troca por toque no visor ajuda.
- Questões longas só com palavras ("Maria comprou…") não são interpretadas.
- A leitura caractere por caractere só entra em contas de **uma linha e sem palavras**.
- Equações de grau 3 ou mais não são interpretadas.
