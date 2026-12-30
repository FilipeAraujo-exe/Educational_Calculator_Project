/**
 * Fórmulas de cada conteúdo, mostradas acima do formulário.
 *
 * Cada entrada pode ser:
 *   - uma lista de fórmulas, sempre as mesmas;
 *   - { campo, opcoes }: fórmulas diferentes conforme a opção escolhida
 *     no campo indicado (ex.: o tipo de juros ou a figura).
 */
class BibliotecaFormulas {
    /** Fração empilhada com texto livre (letras, expressões). */
    static fr(numerador, denominador) {
        return `<span class="fracao"><span>${numerador}</span><span>${denominador}</span></span>`;
    }

    static MAPA = (() => {
        const fr = BibliotecaFormulas.fr;
        return {
            /* ---------- Fundamental I ---------- */
            'valor-posicional': [
                'Valor do algarismo = algarismo × 10<sup>posição</sup>',
                'unidade = 1; dezena = 10; centena = 100; milhar = 1.000',
                'décimo = 0,1; centésimo = 0,01; milésimo = 0,001',
            ],
            operacoes: {
                campo: 'op',
                opcoes: {
                    '+': ['parcela + parcela = soma', 'Prova real: soma − parcela = outra parcela'],
                    '-': ['minuendo − subtraendo = diferença', 'Prova real: diferença + subtraendo = minuendo'],
                    '*': ['fator × fator = produto', 'Distributiva: a × (b + c) = a × b + a × c'],
                    '/': ['dividendo = divisor × quociente + resto', '0 ≤ resto < divisor'],
                },
            },
            tabuada: [
                'n × k = n + n + … + n (k vezes)',
                'n × (k + 1) = n × k + n',
            ],
            divisores: [
                'd é divisor de n quando n ÷ d tem resto 0',
                'Múltiplos de n: n × 0, n × 1, n × 2, n × 3, …',
                'Primo: tem exatamente dois divisores, 1 e ele mesmo',
            ],
            fracoes: {
                campo: 'op',
                opcoes: {
                    '+': [`${fr('a', 'b')} + ${fr('c', 'd')} = ${fr('a·d + b·c', 'b·d')}`, 'Ou use o MMC dos denominadores'],
                    '-': [`${fr('a', 'b')} − ${fr('c', 'd')} = ${fr('a·d − b·c', 'b·d')}`, 'Ou use o MMC dos denominadores'],
                    '*': [`${fr('a', 'b')} × ${fr('c', 'd')} = ${fr('a·c', 'b·d')}`],
                    '/': [`${fr('a', 'b')} ÷ ${fr('c', 'd')} = ${fr('a', 'b')} × ${fr('d', 'c')} = ${fr('a·d', 'b·c')}`],
                },
            },
            unidades: {
                campo: 'grandeza',
                opcoes: {
                    comprimento: ['km → hm → dam → m → dm → cm → mm: cada degrau × 10', '1 pol = 2,54 cm; 1 pé = 30,48 cm', '1 jarda = 0,9144 m; 1 milha = 1,609344 km'],
                    massa: ['1 t = 1.000 kg', 'kg → hg → dag → g → dg → cg → mg: cada degrau × 10', '1 lb = 453,59237 g; 1 oz = 28,3495 g; 1 lb = 16 oz'],
                    capacidade: ['kL → hL → daL → L → dL → cL → mL: cada degrau × 10', '1 m³ = 1.000 L; 1 L = 1 dm³; 1 mL = 1 cm³'],
                    area: ['Área: cada degrau × 100', '1 ha = 10.000 m²; 1 km² = 1.000.000 m²'],
                    tempo: ['1 min = 60 s; 1 h = 60 min = 3.600 s', '1 dia = 24 h; 1 semana = 7 dias'],
                    velocidade: ['km/h → m/s: divida por 3,6', 'm/s → km/h: multiplique por 3,6', '1 mph = 1,609344 km/h; 1 nó = 1,852 km/h'],
                    temperatura: ['°F = 1,8 × °C + 32', '°C = (°F − 32) ÷ 1,8', 'K = °C + 273,15', '°C = K − 273,15'],
                    potencia: ['1 kW = 1.000 W; 1 MW = 1.000 kW', '1 cv ≅ 735,5 W; 1 hp ≅ 745,7 W', '1 kW ≅ 1,36 cv'],
                    energia: ['1 kWh = 3.600.000 J = 3,6 MJ', '1 MWh = 1.000 kWh', '1 cal = 4,184 J; 1 kcal = 1.000 cal = 4.184 J', 'Energia (kWh) = potência (kW) × tempo (h)'],
                },
            },
            graficos: {
                campo: 'tipo',
                opcoes: {
                    colunas: ['Frequência relativa = frequência absoluta ÷ total × 100%', 'Soma das frequências relativas = 100%', 'Altura da coluna proporcional à quantidade'],
                    barras: ['Frequência relativa = frequência absoluta ÷ total × 100%', 'Soma das frequências relativas = 100%', 'Comprimento da barra proporcional à quantidade'],
                    pictograma: ['Número de figuras = quantidade ÷ valor de cada figura', 'Meia figura = metade do valor da figura'],
                    linhas: ['Variação = valor novo − valor anterior', 'Variação > 0: aumentou; < 0: diminuiu', 'Amplitude = maior valor − menor valor'],
                    setores: [`Porcentagem = ${fr('quantidade', 'total')} × 100%`, `Ângulo do setor = ${fr('quantidade', 'total')} × 360°`, 'Soma dos ângulos = 360°'],
                    histograma: ['Amplitude total = maior valor − menor valor', 'Classe a ⊢ b: inclui a, não inclui b', 'Classe modal: a de maior frequência'],
                },
            },

            /* ---------- Fundamental II ---------- */
            'mmc-mdc': [
                'MMC: todos os fatores primos, com o maior expoente',
                'MDC: só os fatores primos comuns, com o menor expoente',
                'MMC(a, b) × MDC(a, b) = a × b',
            ],
            fatoracao: [
                'n = p₁<sup>e₁</sup> × p₂<sup>e₂</sup> × …',
                'Número de divisores = (e₁ + 1) × (e₂ + 1) × …',
            ],
            potencia: [
                'a<sup>n</sup> = a × a × … × a (n vezes)',
                'a<sup>0</sup> = 1 (a ≠ 0)',
                'a<sup>−n</sup> = ' + fr('1', 'a<sup>n</sup>') + ' (a ≠ 0)',
                'a<sup>m</sup> × a<sup>n</sup> = a<sup>m+n</sup>',
                'a<sup>m</sup> ÷ a<sup>n</sup> = a<sup>m−n</sup>',
                '(a<sup>m</sup>)<sup>n</sup> = a<sup>m×n</sup>',
            ],
            raiz: [
                '<sup>n</sup>√a = b ⟺ b<sup>n</sup> = a',
                '√(a × b) = √a × √b (a, b ≥ 0)',
                '<sup>n</sup>√(a<sup>n</sup> × b) = a × <sup>n</sup>√b (a ≥ 0)',
            ],
            'notacao-cientifica': [
                'N = a × 10<sup>n</sup>, com 1 ≤ a < 10',
                'Vírgula andou para a esquerda → n positivo; para a direita → n negativo',
                '(a × 10<sup>m</sup>) × (b × 10<sup>n</sup>) = (a × b) × 10<sup>m+n</sup>',
            ],
            dizima: [
                'Numerador = (não se repete + período) − (não se repete)',
                'Denominador = um 9 para cada algarismo do período e um 0 para cada algarismo que não se repete',
                `0,1666… = ${fr('16 − 1', '90')} = ${fr('15', '90')} = ${fr('1', '6')}`,
            ],
            porcentagem: {
                campo: 'tipo',
                opcoes: {
                    de: [`p% de V = ${fr('p', '100')} × V`],
                    aumento: ['V<sub>final</sub> = V × (1 + p ÷ 100)'],
                    desconto: ['V<sub>final</sub> = V × (1 − p ÷ 100)'],
                    quanto: [`% = ${fr('parte', 'total')} × 100`],
                    variacao: [`Variação % = ${fr('final − inicial', 'inicial')} × 100`],
                },
            },
            'regra-de-tres': {
                campo: 'tipo',
                opcoes: {
                    direta: [`${fr('a', 'c')} = ${fr('b', 'x')} → a · x = b · c → x = ${fr('b · c', 'a')}`],
                    inversa: [`a · b = c · x → x = ${fr('a · b', 'c')}`],
                },
            },
            'equacao-1-grau': [
                'ax + b = cx + d',
                '(a − c) · x = d − b',
                `x = ${fr('d − b', 'a − c')}`,
            ],
            expressao: [
                'Primeiro: ( ) → [ ] → { }',
                'Depois: potências e raízes → × e ÷ → + e −',
                'Operações do mesmo nível: da esquerda para a direita',
            ],
            angulos: {
                campo: 'tipo',
                opcoes: {
                    poligono: [
                        'S<sub>i</sub> = (n − 2) × 180°',
                        'Ângulo interno do polígono regular = S<sub>i</sub> ÷ n',
                        'Soma dos ângulos externos: S<sub>e</sub> = 360°',
                        `Diagonais: d = ${fr('n × (n − 3)', '2')}`,
                    ],
                    complemento: ['Complemento = 90° − α', 'Suplemento = 180° − α', 'Replemento = 360° − α'],
                    triangulo: ['A + B + C = 180°'],
                },
            },
            areas: {
                campo: 'figura',
                opcoes: {
                    quadrado: ['A = l²', 'P = 4 · l'],
                    retangulo: ['A = b · h', 'P = 2 · (b + h)'],
                    triangulo: [`A = ${fr('b · h', '2')}`],
                    paralelogramo: ['A = b · h'],
                    trapezio: [`A = ${fr('(B + b) · h', '2')}`],
                    losango: [`A = ${fr('D · d', '2')}`],
                    circulo: ['A = π · r²', 'C = 2 · π · r', 'π ≅ 3,14'],
                },
            },
            solidos: {
                campo: 'figura',
                opcoes: {
                    cubo: ['V = a³', 'A<sub>t</sub> = 6 · a²', 'd = a√3'],
                    paralelepipedo: ['V = a · b · c', 'A<sub>t</sub> = 2 · (ab + ac + bc)', 'd = √(a² + b² + c²)'],
                    cilindro: ['V = π · r² · h', 'A<sub>l</sub> = 2 · π · r · h', 'A<sub>t</sub> = 2 · π · r² + 2 · π · r · h'],
                    cone: [`V = ${fr('π · r² · h', '3')}`, 'g = √(r² + h²)', 'A<sub>t</sub> = π · r² + π · r · g'],
                    'prisma-triangular': ['V = A<sub>b</sub> · h', `A<sub>b</sub> = ${fr('l² · √3', '4')}`, 'A<sub>t</sub> = 2 · A<sub>b</sub> + 3 · l · h'],
                    'prisma-hexagonal': ['V = A<sub>b</sub> · h', `A<sub>b</sub> = 6 · ${fr('l² · √3', '4')}`, 'A<sub>t</sub> = 2 · A<sub>b</sub> + 6 · l · h'],
                    'piramide-triangular': [`V = ${fr('A<sub>b</sub> · h', '3')}`, `A<sub>b</sub> = ${fr('l² · √3', '4')}`, 'apótema da face = √(h² + apótema da base²)'],
                    piramide: [`V = ${fr('l² · h', '3')}`, 'A<sub>t</sub> = l² + 4 · (l · apótema ÷ 2)'],
                    'piramide-hexagonal': [`V = ${fr('A<sub>b</sub> · h', '3')}`, `A<sub>b</sub> = 6 · ${fr('l² · √3', '4')}`, 'apótema da face = √(h² + apótema da base²)'],
                    esfera: [`V = ${fr('4 · π · r³', '3')}`, 'A = 4 · π · r²'],
                },
            },
            pitagoras: [
                'a² = b² + c² (a = hipotenusa)',
                'a = √(b² + c²)',
                'b = √(a² − c²); c = √(a² − b²)',
            ],
            tales: [
                `${fr('a', 'b')} = ${fr('c', 'x')} → x = ${fr('b · c', 'a')}`,
                'Razão de semelhança: k = c ÷ a',
                'Perímetros ficam × k; áreas × k²; volumes × k³',
            ],
            estatistica: [
                `Média = ${fr('soma dos valores', 'quantidade')}`,
                'Mediana: o valor do meio, com os dados em ordem',
                'Moda: o valor que mais se repete',
            ],

            /* ---------- Ensino Médio ---------- */
            bhaskara: {
                campo: 'tipo',
                opcoes: {
                    completa: [
                        'ax² + bx + c = 0',
                        'Δ = b² − 4ac',
                        `x = ${fr('−b ± √Δ', '2a')}`,
                        `Vértice: x<sub>v</sub> = ${fr('−b', '2a')}; y<sub>v</sub> = ${fr('−Δ', '4a')}`,
                    ],
                    'sem-c': [
                        'ax² + bx = 0 (c = 0)',
                        'x · (ax + b) = 0',
                        `x₁ = 0; x₂ = ${fr('−b', 'a')}`,
                    ],
                    'sem-b': [
                        'ax² + c = 0 (b = 0)',
                        `x² = ${fr('−c', 'a')}`,
                        `x = ±√${fr('−c', 'a')} (só há raízes reais se ${fr('−c', 'a')} ≥ 0)`,
                    ],
                },
            },
            sistema: [
                'D = a₁b₂ − a₂b₁',
                'D<sub>x</sub> = c₁b₂ − c₂b₁',
                'D<sub>y</sub> = a₁c₂ − a₂c₁',
                `x = ${fr('D<sub>x</sub>', 'D')}; y = ${fr('D<sub>y</sub>', 'D')}`,
            ],
            'funcao-1-grau': [
                'f(x) = ax + b',
                `Zero da função: ax + b = 0 → x = ${fr('−b', 'a')}`,
                'a > 0: crescente; a < 0: decrescente; a = 0: constante',
                'b: ponto onde a reta corta o eixo y, (0; b)',
            ],
            'funcao-2-grau': [
                'f(x) = ax² + bx + c',
                'Δ = b² − 4ac',
                `Zeros: x = ${fr('−b ± √Δ', '2a')}`,
                `Vértice: x<sub>v</sub> = ${fr('−b', '2a')}; y<sub>v</sub> = ${fr('−Δ', '4a')}`,
                'a > 0: mínimo em y<sub>v</sub>; a < 0: máximo em y<sub>v</sub>',
            ],
            exponencial: [
                'f(x) = a · b<sup>x</sup> (b > 0 e b ≠ 1)',
                'Com a > 0: crescente se b > 1; decrescente se 0 < b < 1',
                `a · b<sup>x</sup> = k ⟺ x = log<sub>b</sub>${fr('k', 'a')}`,
            ],
            logaritmo: [
                'log<sub>b</sub> x = y ⟺ b<sup>y</sup> = x',
                'log<sub>b</sub>(x · y) = log<sub>b</sub> x + log<sub>b</sub> y',
                'log<sub>b</sub> x<sup>n</sup> = n · log<sub>b</sub> x',
                `Mudança de base: log<sub>b</sub> x = ${fr('ln x', 'ln b')}`,
            ],
            pa: [
                'a<sub>n</sub> = a₁ + (n − 1) · r',
                `S<sub>n</sub> = ${fr('(a₁ + a<sub>n</sub>) · n', '2')}`,
            ],
            pg: [
                'a<sub>n</sub> = a₁ · q<sup>n−1</sup>',
                `S<sub>n</sub> = ${fr('a₁ · (q<sup>n</sup> − 1)', 'q − 1')}`,
                `S<sub>∞</sub> = ${fr('a₁', '1 − q')} (se −1 < q < 1)`,
            ],
            trigonometria: [
                `sen θ = ${fr('cateto oposto', 'hipotenusa')}`,
                `cos θ = ${fr('cateto adjacente', 'hipotenusa')}`,
                `tg θ = ${fr('sen θ', 'cos θ')}`,
                'sen²θ + cos²θ = 1',
                'rad = graus × π ÷ 180',
            ],
            'funcao-modular': [
                'f(x) = |ax + b| + c',
                '|u| = u, se u ≥ 0; |u| = −u, se u < 0',
                `Vértice: x = ${fr('−b', 'a')}, y = c`,
                'Imagem: [c, +∞)',
            ],
            'poligonos-regulares': [
                'Perímetro: 2p = n · l',
                `Área = ${fr('perímetro · apótema', '2')}`,
                `Ângulo interno = ${fr('(n − 2) · 180°', 'n')}; ângulo central = ${fr('360°', 'n')}`,
                'Hexágono: R = l; a = l·√3 ÷ 2',
            ],
            'funcao-trigonometrica': [
                'y = a + b · sen(c · x + d) ou y = a + b · cos(c · x + d)',
                'Amplitude = |b|',
                `Período = ${fr('2π', '|c|')}`,
                'Imagem = [a − |b|, a + |b|]',
            ],
            transformacoes: {
                campo: 'tipo',
                opcoes: {
                    translacao: ['(x, y) → (x + a, y + b)'],
                    'reflexao-x': ['(x, y) → (x, −y)'],
                    'reflexao-y': ['(x, y) → (−x, y)'],
                    'reflexao-origem': ['(x, y) → (−x, −y)'],
                    'reflexao-bissetriz': ['(x, y) → (y, x)'],
                    'rotacao-90': ['(x, y) → (−y, x)'],
                    'rotacao-180': ['(x, y) → (−x, −y)'],
                    'rotacao-270': ['(x, y) → (y, −x)'],
                    homotetia: ['(x, y) → (k · x, k · y)', 'lado novo = |k| · lado', 'área nova = k² · área'],
                },
            },
            triangulos: {
                campo: 'tipo',
                opcoes: {
                    'cossenos-lado': ['a² = b² + c² − 2 · b · c · cos A', `Área = ${fr('b · c · sen A', '2')}`, 'Se A = 90°, vira Pitágoras: a² = b² + c²'],
                    'cossenos-angulo': [`cos A = ${fr('b² + c² − a²', '2 · b · c')}`, 'A + B + C = 180°', `Heron: Área = √(p(p − a)(p − b)(p − c)), com p = ${fr('a + b + c', '2')}`],
                    senos: [`${fr('a', 'sen A')} = ${fr('b', 'sen B')} = ${fr('c', 'sen C')} = 2R`],
                    metricas: ['a² = b² + c²', 'b² = a · m; c² = a · n', 'h² = m · n', 'b · c = a · h', 'm + n = a'],
                },
            },
            probabilidade: {
                campo: 'tipo',
                opcoes: {
                    simples: [`P(A) = ${fr('casos favoráveis', 'casos possíveis')}`, 'P(não A) = 1 − P(A)'],
                    e: ['P(A e B) = P(A) × P(B) (eventos independentes)'],
                    ou: ['P(A ou B) = P(A) + P(B) − P(A e B)'],
                    condicional: [`P(A | B) = ${fr('P(A e B)', 'P(B)')}`, 'Eventos independentes: P(A | B) = P(A)'],
                },
            },
            dispersao: {
                campo: 'tipo',
                opcoes: {
                    populacao: [`σ² = ${fr('Σ(x − média)²', 'n')}`, 'σ = √σ²', `CV = ${fr('σ', 'média')} × 100%`],
                    amostra: [`s² = ${fr('Σ(x − média)²', 'n − 1')}`, 's = √s²', `CV = ${fr('s', 'média')} × 100%`],
                },
            },
            combinatoria: {
                campo: 'tipo',
                opcoes: {
                    simples: [
                        'n! = n · (n − 1) · (n − 2) · … · 1',
                        'Permutação: P<sub>n</sub> = n!',
                        `Arranjo: A<sub>n,p</sub> = ${fr('n!', '(n − p)!')}`,
                        `Combinação: C<sub>n,p</sub> = ${fr('n!', 'p! · (n − p)!')}`,
                    ],
                    anagrama: [`P<sub>n</sub><sup>a, b, …</sup> = ${fr('n!', 'a! · b! · …')}`],
                    'arranjo-repeticao': ['AR<sub>n,p</sub> = n<sup>p</sup>'],
                    'combinacao-repeticao': [`CR<sub>n,p</sub> = C<sub>n+p−1,p</sub> = ${fr('(n + p − 1)!', 'p! · (n − 1)!')}`],
                    multiplicativo: ['Total = n₁ × n₂ × n₃ × …'],
                    aditivo: ['Total = n₁ + n₂ + n₃ + …'],
                },
            },
            juros: {
                campo: 'tipo',
                opcoes: {
                    simples: ['J = C · i · t', 'M = C + J = C · (1 + i · t)'],
                    compostos: ['M = C · (1 + i)<sup>t</sup>', 'J = M − C'],
                },
            },
            'taxas-acumuladas': [
                'Fator = 1 + taxa ÷ 100',
                'Taxa acumulada = (f₁ · f₂ · … · f<sub>n</sub> − 1) × 100%',
            ],
            tributos: {
                campo: 'tipo',
                opcoes: {
                    imposto: ['Imposto = valor × alíquota ÷ 100'],
                    ir: ['IR = base × alíquota − parcela a deduzir', `Alíquota efetiva = ${fr('IR', 'base')} × 100%`],
                    financiamento: [`P = ${fr('V · i', '1 − (1 + i)<sup>−n</sup>')}`, 'Juros da parcela = saldo devedor × i', 'Amortização = P − juros', 'Sem juros (i = 0): P = V ÷ n'],
                },
            },
            reta: [
                `a = ${fr('y₂ − y₁', 'x₂ − x₁')}`,
                'b = y₁ − a · x₁',
                'y = ax + b',
                'd = √((x₂ − x₁)² + (y₂ − y₁)²)',
                `M = (${fr('x₁ + x₂', '2')} ; ${fr('y₁ + y₂', '2')})`,
            ],
            determinante: [
                '2×2: det = a · d − b · c',
                '3×3 (Sarrus): soma das diagonais principais − soma das diagonais secundárias',
                'Chió (precisa de a₁₁ = 1): tira a 1ª linha e a 1ª coluna e faz b<sub>ij</sub> = a<sub>ij</sub> − a<sub>i1</sub> · a<sub>1j</sub>; o determinante não muda',
                'Trocar duas linhas (ou duas colunas) troca o sinal do determinante',
                'det ≠ 0 → a matriz tem inversa',
            ],
            trinomio: [
                'ax² + bx + c = a(x − x₁)(x − x₂), em que x₁ e x₂ são as raízes',
                'Δ = b² − 4ac; Δ = 0: trinômio quadrado perfeito; Δ < 0: não fatora nos reais',
                '(p + q)² = p² + 2pq + q²',
                '(p − q)² = p² − 2pq + q²',
                'Com a = 1: as raízes têm soma −b e produto c',
            ],
            imc: [
                `IMC = ${fr('massa (kg)', 'altura (m) × altura (m)')} = ${fr('m', 'h²')}`,
                'Adultos: abaixo de 18,5 baixo peso; 18,5 a 24,9 normal; 25 a 29,9 sobrepeso; 30 ou mais obesidade',
            ],
            'resistencia-termica': [
                `R = ${fr('e', 'λ')} (e = espessura em metros, λ = condutividade térmica em W/(m·K))`,
                'Camadas em série: R<sub>total</sub> = R₁ + R₂ + R₃ + …',
                'Transmitância: U = 1 ÷ R<sub>total</sub>',
                `Calor que passa: Φ = ${fr('A · ΔT', 'R')} (em W)`,
                'λ aproximado: concreto 1,75; tijolo 0,72; vidro 1,0; madeira 0,15; isopor 0,04; ar parado 0,026',
            ],
        };
    })();

    /** Fórmulas do conteúdo, de acordo com os valores escolhidos. */
    static para(id, valores = {}) {
        const entrada = BibliotecaFormulas.MAPA[id];
        if (!entrada) return [];
        if (Array.isArray(entrada)) return entrada;
        return entrada.opcoes[valores[entrada.campo]] || [];
    }
}
