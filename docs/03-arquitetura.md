# Arquitetura do código

O QuantixLab é escrito em **JavaScript puro com orientação a objetos**: cada parte do site é uma classe, em um arquivo com o mesmo nome. Não há frameworks, bibliotecas de interface nem etapa de compilação.

**Padrões do código:**
- recuo de 4 espaços;
- nomes em português (`calcular`, `Resultado`, `mostrarErro`);
- comentários explicando o **porquê** das decisões;
- cada classe num arquivo `NomeDaClasse.js`.

---

## 1. Como a página carrega

Os arquivos são carregados com `<script src>` comuns, **sem módulos** (`import`/`export`). Assim o site abre até direto do arquivo (`file://`), sem servidor.

Por isso **a ordem dos `<script>` importa**: uma classe só pode usar outra que já foi carregada antes. A ordem no `matematica.html` é:

1. `utilitarios/`: ferramentas sem dependências (`ErroEntrada`, `Matematica`, `Formatador`, `Leitor`, `ContaArmada`)
2. `nucleo/`: classes base (`Campo`, `Resultado`, `BibliotecaFormulas`, `Conteudo`, `Catalogo`, `AvaliadorExpressao`)
3. `visual/`: `Desenhos`, `Grafico`
4. `conteudos/`: as 44 calculadoras
5. `interface/`: `SemZoom`, `Armazenamento`, `PainelResultado`, `Aplicacao`
6. `CatalogoPadrao.js` e, por último, `main.js`

O `foto.html` carrega os mesmos utilitários, núcleo, visual e conteúdos, mais a pasta `leitura/` e a `PaginaFoto` no lugar da `Aplicacao`.

---

## 2. Visão geral

```
            matematica.html                             foto.html
                  │                                         │
               main.js                               PaginaFoto (interface)
                  │                                  │      │       │
   Aplicacao ─────┼─ Armazenamento        Camera / Recorte  │  LeitorDeArquivo ─ LeitorDeCaracteres
      │           │                                         │         │
      │      CatalogoPadrao → Catalogo ← ───────────────────┤   VisorDeCaracteres
      │                          │                          │
      │                 44 × Conteudo (subclasses)    InterpretadorQuestao
      │                          │ calcular(valores)
      │                          ▼
      └──────────────► PainelResultado ◄── Resultado (resposta, passos, gráfico, figura)
                             │
                          Grafico
```

**Fluxo de um cálculo na página principal:**

1. O aluno digita num campo → `Aplicacao.aoDigitar()` guarda o valor e chama `calcular()`.
2. `Aplicacao.calcular()` chama `conteudo.calcular(valores)` da calculadora aberta.
3. A calculadora lê os valores com `Leitor`, faz a conta e devolve um **`Resultado`** (resposta, passos, gráfico, figura).
4. `PainelResultado.mostrar(resultado)` desenha a resposta, a figura, o gráfico e o passo a passo.
5. Se a calculadora lançar `ErroEntrada`, o painel mostra a mensagem como dica em vermelho.
6. `Armazenamento` salva o conteúdo aberto e os valores no `localStorage`.

---

## 3. As classes, pasta por pasta

### `js/utilitarios/`

| Classe | Para que serve |
|---|---|
| `ErroEntrada` | Erro de "o aluno digitou algo inválido". A mensagem é mostrada como dica, sem travar o site. Qualquer outro erro vira uma mensagem genérica. |
| `Leitor` | Lê o que foi digitado no padrão brasileiro: `numero()`, `inteiro()`, `lista()`, `fracao()`, `vazio()`. Aceita `2,5`, `1.500`, `3/4`, `−3`. Lança `ErroEntrada` com o nome do campo. |
| `Formatador` | Escreve números e expressões em HTML: `numero()` (vírgula decimal, até **4 casas**), `igualOuAprox()` (`=` ou `≅`), `fracao()` (fração empilhada), `polinomio()`, `cientifica()`, `moeda()`, `escapar()`… |
| `Matematica` | Contas de apoio: `mdc`, `mmc`, `fatorar`, `fatorial`, `simplificar` (frações), `simplificarRaiz`. |
| `ContaArmada` | Monta as contas no formato do caderno (adição, subtração, multiplicação e divisão armadas). |

### `js/nucleo/`

| Classe | Para que serve |
|---|---|
| `Conteudo` | **Classe base de toda calculadora.** Guarda `id`, `nivel` (1, 2 ou 3), `nome`, `descricao`, `campos` e `dica`. As subclasses implementam `calcular(valores)` e, se quiserem, `rotulos()`, `opcoes()`, `ajustarValores()` e `formulas()`. Também faz a busca (`combinaCom`), que ignora acentos e palavras pequenas. |
| `Campo` | Um campo do formulário. Fábricas: `Campo.numero(id, rótulo, padrão)`, `Campo.texto(...)`, `Campo.selecao(id, rótulo, opções, padrão)`. Opções extras: `largo` (ocupa a linha toda) e `positivo` (abre o teclado numérico no celular). |
| `Resultado` | O que um cálculo devolve: `resposta` (HTML), `passos`, `grafico` e `figura`. Métodos encadeáveis: `.passo(texto, conta)`, `.comGrafico(dados)`, `.comFigura(svg)`. |
| `BibliotecaFormulas` | As fórmulas mostradas acima do formulário de cada calculadora, por `id`. Podem variar conforme uma opção escolhida. |
| `Catalogo` | Guarda as calculadoras: `registrar()`, `buscar(id)`, `filtrar(nivel, termo)`. |
| `AvaliadorExpressao` | Resolve expressões numéricas uma operação por vez (parênteses → potência → × ÷ → + −), mostrando cada etapa. Usado pela Expressão numérica e pela leitura por foto. |

#### Os dois modos do passo a passo

Cada passo do `Resultado` tem duas versões:
- `texto`: a explicação completa (modo **Explicação detalhada**);
- `conta`: só a matemática (modo **Só a conta**).

Se a `conta` não for informada, `Resultado.extrairConta()` tira as frases de explicação sozinho. Exemplo: "Divida os dois lados por 2: x = 10 ÷ 2 = 5" vira "x = 10 ÷ 2 = 5". Passos sem `=`, `≅` ou `→` somem no modo "Só a conta". Para esconder um passo de propósito, use `conta = null`.

### `js/visual/`

| Classe | Para que serve |
|---|---|
| `Grafico` | Gráfico de funções em SVG, com zoom, arrastar e tela cheia. Veja [06-graficos.md](06-graficos.md). |
| `Desenhos` | Figuras em SVG: sólidos, polígonos, figuras planas, Tales, barras. |

### `js/conteudos/`

As 44 calculadoras, uma classe por arquivo, separadas em `fundamental1/`, `fundamental2/` e `medio/`. Todas herdam de `Conteudo`. Lista completa em [02-lista-de-calculadoras.md](02-lista-de-calculadoras.md). Para criar uma nova, veja [04-como-criar-uma-calculadora.md](04-como-criar-uma-calculadora.md).

### `js/interface/`

| Classe | Para que serve |
|---|---|
| `Aplicacao` | Controla a página principal: lista e busca, filtros por módulo, formulário, fórmulas, cálculo, botão **Copiar resolução**, endereço `#id` (abre a calculadora pelo link) e o **menu lateral do celular** (abrir, fechar com ✕, Esc ou toque fora). |
| `PainelResultado` | Mostra um `Resultado`: resposta, figura, gráfico, botões **Só a conta / Explicação detalhada** e passo a passo. Usado nas duas páginas. `PainelResultado.mensagemDe(erro)` transforma um erro na mensagem para o aluno. |
| `Armazenamento` | Salva e carrega o estado no `localStorage` (chave `conta-comigo`, nome antigo do site). Se o navegador bloquear, o site funciona sem lembrar. |
| `PaginaFoto` | Controla a página de foto: câmera, recorte, leitura, texto lido, interpretação e resultado. |
| `SemZoom` | Desliga o zoom da página (pinça no iPhone, Ctrl + roda e Ctrl +/− no computador). O zoom do gráfico continua. |

### `js/leitura/`

| Classe | Para que serve |
|---|---|
| `Camera` | Câmera ao vivo (`getUserMedia`), troca entre frontal e traseira, `fotografar()`. Guarda o retângulo da moldura do scanner (`Camera.MOLDURA`). |
| `Recorte` | Retângulo ajustável sobre a foto (arrastar o meio ou os cantos) e `recortar()`. |
| `LeitorDeArquivo` | Lê fotos (Tesseract.js), PDFs (PDF.js) e .txt. Prepara a imagem e vota entre várias leituras. |
| `LeitorDeCaracteres` | Separa a conta em caracteres e reconhece cada um comparando com desenhos de símbolos. |
| `VisorDeCaracteres` | Mostra a conta escaneada com uma caixinha por caractere e deixa trocar por toque. |
| `InterpretadorQuestao` | Descobre qual calculadora usar a partir do texto ("x² − 5x + 6 = 0" → Bhaskara com a=1, b=−5, c=6). |

Detalhes em [05-leitura-por-foto.md](05-leitura-por-foto.md).

### Arquivos soltos

| Arquivo | Para que serve |
|---|---|
| `js/CatalogoPadrao.js` | Lista de todas as calculadoras, **na ordem do menu**. Usado pelas duas páginas. |
| `js/main.js` | Cria a `Aplicacao` com o catálogo e o armazenamento quando a página termina de carregar. |
| `servidor-local.js` | Servidor Node.js para testar (porta 8080, e https na 8443 se houver certificado). Não faz parte do site publicado. |

---

## 4. Decisões importantes

- **Sem módulos ES:** o site abre com dois cliques no `index.html`, inclusive em computadores de escola sem nada instalado.
- **Cálculo na hora:** a resposta é recalculada a cada tecla, sem botão "Calcular".
- **Erros amigáveis:** toda validação lança `ErroEntrada` com uma frase para o aluno ("Preencha “a” com um número.").
- **Números no padrão brasileiro:** vírgula decimal, ponto de milhar, sinal `−` tipográfico, `≅` quando arredonda e até 4 casas decimais.
- **Nada sai do aparelho:** não há servidor, login, anúncios ou coleta de dados. As fotos são lidas no próprio navegador.
- **Bibliotecas pesadas sob demanda:** Tesseract.js e PDF.js só são baixados quando o aluno usa a página de foto. As versões são fixas e o navegador confere a impressão digital (SRI) de cada arquivo em `LeitorDeArquivo.INTEGRIDADE`. Ao trocar de versão, calcule o novo `sha384` e atualize os dois juntos.
- **Texto do aluno nunca vira HTML:** tudo o que o aluno digita passa por `Formatador.escapar` antes de ir para `innerHTML` (inclusive mensagens de `ErroEntrada`), ou é mostrado com `textContent`.
