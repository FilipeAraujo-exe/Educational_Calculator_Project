# Lista de calculadoras

São **44 calculadoras**, na mesma ordem do menu. A coluna **Endereço** é o final do link da página própria daquela calculadora. Exemplo: `quantixlab.com.br/calculadora/porcentagem`. O endereço antigo, `index.html#porcentagem`, continua funcionando: a página inicial leva para a calculadora.

Cada calculadora é uma classe em `js/conteudos/<módulo>/<Arquivo>.js`.

---

## Fundamental I (7)

| Calculadora | Endereço | Arquivo | O que faz | Opções |
|---|---|---|---|---|
| Valor posicional e extenso | `valor-posicional` | `ValorPosicional.js` | Decompõe um número em unidades, dezenas, centenas… e escreve por extenso | — |
| Quatro operações | `operacoes` | `QuatroOperacoes.js` | Adição, subtração, multiplicação e divisão com **conta armada** e prova real | + − × ÷ |
| Tabuada | `tabuada` | `Tabuada.js` | Tabuada completa de qualquer número, do 1 ao 10 | × + − ÷ |
| Divisores e múltiplos | `divisores` | `DivisoresMultiplos.js` | Divisores, múltiplos, par ou ímpar e se é primo | — |
| Frações | `fracoes` | `Fracoes.js` | Soma, subtração, multiplicação e divisão de frações, com simplificação | + − × ÷ |
| Conversão de unidades | `unidades` | `ConversaoUnidades.js` | Comprimento, massa, volume, área, tempo, velocidade, temperatura, potência e energia | grandeza, unidade de origem e de destino |
| Gráficos e tabelas | `graficos` | `Graficos.js` | Gráfico de colunas, barras, pictograma, linhas, setores (pizza) ou histograma, com a tabela de frequências; ângulo dos setores, variações e classes passo a passo | Tipo de gráfico |

## Fundamental II (18)

| Calculadora | Endereço | Arquivo | O que faz | Opções |
|---|---|---|---|---|
| MMC e MDC | `mmc-mdc` | `MmcMdc.js` | Mínimo múltiplo comum e máximo divisor comum por fatoração | — |
| Fatoração em primos | `fatoracao` | `Fatoracao.js` | Divisões sucessivas até os fatores primos | — |
| Potenciação | `potencia` | `Potenciacao.js` | Potências, inclusive com expoente zero e negativo | — |
| Raiz quadrada e cúbica | `raiz` | `Radiciacao.js` | Raízes e simplificação de radicais (√72 = 6√2) | — |
| Notação científica | `notacao-cientifica` | `NotacaoCientifica.js` | Número comum ↔ notação científica (a × 10ⁿ), ordem de grandeza e algarismos significativos | os dois sentidos |
| Dízima periódica | `dizima` | `FracaoGeratriz.js` | Fração geratriz (0,333… = 1/3) | — |
| Porcentagem | `porcentagem` | `Porcentagem.js` | x% de um valor, aumento, desconto, quantos % e variação | 5 tipos |
| Regra de três | `regra-de-tres` | `RegraDeTres.js` | Regra de três simples | direta / inversa |
| Equação do 1º grau | `equacao-1-grau` | `Equacao1Grau.js` | Equações no formato ax + b = cx + d | — |
| Fatoração de trinômios | `trinomio` | `Trinomio.js` | Quadrado perfeito, soma e produto, forma a(x − x₁)(x − x₂) | — |
| Expressão numérica | `expressao` | `ExpressaoNumerica.js` | Qualquer expressão, uma operação por vez, na ordem certa | — |
| Ângulos e polígonos | `angulos` | `AngulosPoligonos.js` | Ângulos internos, diagonais, complemento, suplemento, 3º ângulo | 3 tipos |
| Área e perímetro | `areas` | `AreaPerimetro.js` | Figuras planas, com desenho | quadrado, retângulo, triângulo, paralelogramo, trapézio, losango, círculo |
| Volume de sólidos | `solidos` | `Solidos.js` | Volume e área da superfície, com desenho | cubo, paralelepípedo, prisma triangular e hexagonal, cilindro, cone, pirâmide triangular, quadrada e hexagonal, esfera; unidade |
| Teorema de Pitágoras | `pitagoras` | `Pitagoras.js` | Preencha duas medidas e deixe em branco a que quer descobrir | — |
| Teorema de Tales e semelhança | `tales` | `TalesSemelhanca.js` | Segmentos proporcionais, com desenho | — |
| Média, mediana e moda | `estatistica` | `Estatistica.js` | Medidas de tendência central de uma lista | — |
| IMC | `imc` | `Imc.js` | IMC = massa ÷ altura² e faixa de classificação para adultos | — |

## Ensino Médio (19)

| Calculadora | Endereço | Arquivo | O que faz | Opções |
|---|---|---|---|---|
| Função do 1º grau (função afim) | `funcao-1-grau` | `FuncaoAfim.js` | f(x) = ax + b: valor de f(x), zero da função, crescente ou decrescente, estudo do sinal e gráfico da reta | — |
| Função do 2º grau (função quadrática) | `funcao-2-grau` | `FuncaoQuadratica.js` | f(x) = ax² + bx + c: valor de f(x), zeros, vértice, máximo ou mínimo, conjunto imagem, estudo do sinal e parábola | — |
| Equação do 2º grau (Bhaskara) | `bhaskara` | `Bhaskara.js` | Completas e incompletas, com parábola, raízes e vértice | completa / ax² + bx = 0 / ax² + c = 0 |
| Sistema de equações 2×2 | `sistema` | `Sistema2x2.js` | Regra de Cramer | — |
| Função exponencial | `exponencial` | `FuncaoExponencial.js` | f(x) = a · bˣ, gráfico, crescente ou decrescente | — |
| Logaritmo | `logaritmo` | `Logaritmo.js` | log na base b de x | — |
| Progressão aritmética (PA) | `pa` | `ProgressaoAritmetica.js` | Termo geral e soma | — |
| Progressão geométrica (PG) | `pg` | `ProgressaoGeometrica.js` | Termo geral, soma finita e infinita | — |
| Seno, cosseno e tangente | `trigonometria` | `Trigonometria.js` | Valores de um ângulo em graus, exatos nos ângulos notáveis | — |
| Leis dos senos e cossenos | `triangulos` | `Triangulos.js` | Triângulos quaisquer e relações métricas do retângulo | 4 casos |
| Função seno e cosseno | `funcao-trigonometrica` | `FuncaoTrigonometrica.js` | Amplitude, período, imagem, 5 pontos e gráfico de y = a + b·sen(cx + d) | seno, cosseno |
| Função modular | `funcao-modular` | `FuncaoModular.js` | f(x) = \|ax + b\| + c: vértice, imagem, zeros e gráfico | — |
| Polígonos regulares | `poligonos-regulares` | `PoligonosRegulares.js` | Área, perímetro, apótema, raio e ângulos | pelo lado, apótema ou raio |
| Transformações isométricas | `transformacoes` | `Transformacoes.js` | Coordenadas da figura transformada e desenho das duas | translação, reflexões, rotações, homotetia |
| Probabilidade | `probabilidade` | `Probabilidade.js` | Um evento, A e B (independentes), A ou B, condicional P(A \| B) | 4 tipos |
| Variância e desvio padrão | `dispersao` | `Dispersao.js` | Dispersão dos dados | população (n) / amostra (n − 1) |
| Análise combinatória | `combinatoria` | `Combinatoria.js` | Princípios multiplicativo e aditivo; permutação, arranjo e combinação, simples e com repetição; anagramas | 6 tipos |
| Juros simples e compostos | `juros` | `Juros.js` | Montante e juros, planilha e gráfico simples × compostos | compostos / simples |
| Taxas e índices acumulados | `taxas-acumuladas` | `TaxasAcumuladas.js` | Junta taxas de vários períodos e corrige um valor | — |
| Impostos e financiamento | `tributos` | `TributosFinanciamento.js` | ICMS, IPVA, IPTU, Imposto de Renda e financiamento Price com planilha | 3 tipos |
| Reta por dois pontos | `reta` | `RetaDoisPontos.js` | Equação da reta, distância e ponto médio | — |
| Determinante de matriz | `determinante` | `Determinante.js` | 2×2, 3×3 (Sarrus) e 4×4 ou maior (Chió); linhas separadas por ";" | automático / Chió |
| Resistência térmica (R) | `resistencia-termica` | `ResistenciaTermica.js` | R = espessura ÷ condutividade e o calor que atravessa | uma camada / várias |

---

## Calculadoras com gráfico ou desenho

- **Gráfico de função:** Bhaskara (parábola), Sistema 2×2 (as duas retas e o ponto de encontro), Função exponencial, Logaritmo, Reta por dois pontos, Seno, cosseno e tangente.
- **Desenho (figura):** Gráficos e tabelas (6 tipos, desenhados por `js/visual/GraficosEstatisticos.js`), Ângulos e polígonos, Área e perímetro, Volume de sólidos, Teorema de Pitágoras, Teorema de Tales, Leis dos senos e cossenos.
- **Conta armada:** Quatro operações (adição, subtração, multiplicação e divisão no formato do caderno).
- **Tabela/planilha:** Gráficos e tabelas (tabela de frequências, de setores ou de classes) e Impostos e financiamento (tabela Price mês a mês).

A calculadora que abre na primeira visita é a **Equação do 2º grau (Bhaskara)** (`Aplicacao.CONTEUDO_INICIAL`).

## Endereços antigos

Quando uma calculadora muda de `id`, o endereço antigo continua funcionando: ponha o par em `Catalogo.APELIDOS` (`js/nucleo/Catalogo.js`). O gerador cria uma página no endereço antigo que leva ao novo, e links salvos (`#grafico-barras`) também abrem a calculadora nova.

| Antigo | Novo |
|---|---|
| `grafico-barras` | `graficos` |

## Física e Química (só local, ainda não publicadas)

O cabeçalho virou um hub com três matérias: **Matemática** (`matematica.html`), **Física** (`fisica.html`)
e **Química** (`quimica.html`), e embaixo o botão **Resolver por foto ou arquivo**.
As matérias ficam em `js/nucleo/Area.js`; cada conteúdo diz a sua com `area: 'fisica'`.
`fisica.html` e `quimica.html` são geradas por `node ferramentas/gerar-paginas.js` (não edite à mão).

Quase todas usam `js/nucleo/CalculadoraDeFormulas.js`: o aluno escolhe a fórmula e o que quer
calcular; o passo a passo mostra dados, fórmula, fórmula isolada e a conta com unidade.

| Grupo | Calculadoras (id) |
|---|---|
| Física 1 · Mecânica | `medicao`, `vetores`, `mru`, `mruv`, `queda-livre`, `lancamento-obliquo`, `circular`, `newton`, `energia`, `impulso`, `centro-de-massa`, `rotacao`, `torque`, `gravitacao`, `elasticidade`, `hidrostatica`, `fluidos-dinamica` |
| Física 2 · Termologia | `escalas-termometricas`, `calorimetria`, `dilatacao`, `gases`, `termodinamica`, `teoria-cinetica` |
| Física 3 · Eletricidade e Magnetismo | `ohm`, `resistores`, `consumo-energia`, `coulomb`, `gauss`, `potencial-eletrico`, `capacitores`, `circuitos`, `magnetismo`, `indutancia` |
| Física 4 · Óptica e Ondas | `mhs`, `ondas`, `som`, `refracao`, `espelhos-lentes`, `interferencia-luz`, `difracao`, `ondas-eletromagneticas` |
| Física 5 · Física Moderna | `fisica-moderna`, `quantica`, `atomo`, `nuclear` |
| Química | `elemento`, `massa-atomica`, `periodicas`, `geometria`, `nomenclatura`, `massa-molar`, `mol`, `composicao`, `balanceamento`, `estequiometria`, `nox`, `concentracao`, `solubilidade`, `diluicao`, `coligativas`, `termoquimica`, `espontaneidade`, `cinetica`, `equilibrio`, `equilibrio-tabela`, `le-chatelier`, `ph`, `hidrolise`, `eletroquimica`, `pilha`, `meia-vida`, `organica`, `funcoes-organicas`, `isomeria` |

Física 1 a 5 cobrem os capítulos 1 a 49 do Halliday (vol. 1 a 4) (oscilações com amortecimento e ressonância, onda progressiva, potência e interferência, Mayer, equipartição, Maxwell-Boltzmann e entropia de Boltzmann incluídos).

Fórmulas químicas (H2O, Ca(OH)2, CuSO4·5H2O) são lidas por `js/utilitarios/FormulaQuimica.js`. Os 118 elementos (nome, massa, eletronegatividade e distribuição pelo diagrama de Pauling) ficam em `js/utilitarios/TabelaPeriodica.js`; os íons comuns (nome, carga, ácido de origem e Ka) ficam em `js/utilitarios/Ions.js`.

## Página inicial

O `index.html` agora é a página inicial do site: uma caixa para digitar a questão (o QuantixLab reconhece a conta e abre a calculadora certa já preenchida, ou mostra os assuntos com aquele nome), "Continuar de onde parou", um cartão para cada matéria (com atalhos por etapa e os assuntos mais procurados) e o atalho para resolver por foto. A Matemática passou para `matematica.html`. Os atalhos por etapa usam `?nivel=`, por exemplo `fisica.html?nivel=2`.
