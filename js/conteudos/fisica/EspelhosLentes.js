/**
 * Física 4 · Óptica e Ondas: espelhos esféricos e lentes.
 *   1 ÷ f = 1 ÷ p + 1 ÷ p′ (Gauss)      A = i ÷ o = −p′ ÷ p      V = 1 ÷ f      n = 360° ÷ α − 1
 */
class EspelhosLentes extends CalculadoraDeFormulas {
    constructor() {
        const v = CalculadoraDeFormulas.variavel;
        const p = CalculadoraDeFormulas.positiva;
        /** Descreve a imagem: real ou virtual, direita ou invertida, maior ou menor. */
        const natureza = (pLinha, aumento, resultado, f) => {
            const tipo = pLinha > 0 ? 'real' : 'virtual';
            const posicao = aumento < 0 ? 'invertida' : 'direita';
            const tamanho = Math.abs(aumento) > 1 + 1e-9 ? 'maior que o objeto' : Math.abs(aumento) < 1 - 1e-9 ? 'menor que o objeto' : 'do mesmo tamanho do objeto';
            resultado
                .passo(`Aumento: A = −p′ ÷ p = ${f(aumento)}`)
                .passo(`Imagem ${tipo}, ${posicao} e ${tamanho}.`, null);
        };
        super({
            id: 'espelhos-lentes',
            area: 'fisica',
            nivel: 2,
            nome: 'Espelhos esféricos e lentes (Gauss)',
            descricao: 'Equação de Gauss (1 ÷ f = 1 ÷ p + 1 ÷ p′), aumento, tamanho da imagem, vergência (grau dos óculos) e espelhos planos associados.',
            dica: 'Use a mesma unidade em todas as distâncias (cm, por exemplo). f é positivo no espelho côncavo e na lente convergente; negativo no convexo e na divergente.',
            tipos: [
                {
                    id: 'gauss',
                    nome: 'Equação de Gauss: 1 ÷ f = 1 ÷ p + 1 ÷ p′',
                    formula: '1 ÷ f = 1 ÷ p + 1 ÷ p′',
                    variaveis: [v('pl', 'p′', 'Distância da imagem', 'cm', '15'), v('f', 'f', 'Distância focal', 'cm', '10'), p('p', 'p', 'Distância do objeto', 'cm', '30')],
                    isolar: {
                        pl: ['1 ÷ (1 ÷ {f} − 1 ÷ {p})', (x) => 1 / (1 / x.f - 1 / x.p)],
                        f: ['1 ÷ (1 ÷ {p} + 1 ÷ {pl})', (x) => 1 / (1 / x.p + 1 / x.pl)],
                        p: ['1 ÷ (1 ÷ {f} − 1 ÷ {pl})', (x) => 1 / (1 / x.f - 1 / x.pl)],
                    },
                    notas: ['Também vale p′ = f · p ÷ (p − f)', 'f > 0: côncavo ou convergente; f < 0: convexo ou divergente', 'p′ > 0: imagem real; p′ < 0: imagem virtual'],
                    validar(x, incognita) {
                        if (incognita === 'pl' && Math.abs(x.p - x.f) < 1e-12) {
                            throw new ErroEntrada('Com o objeto no foco (p = f), os raios saem paralelos: a imagem é imprópria (fica no infinito).');
                        }
                    },
                    extras({ x, resultado, f }) {
                        natureza(x.pl, -x.pl / x.p, resultado, f);
                    },
                },
                {
                    id: 'aumento',
                    nome: 'Aumento: A = −p′ ÷ p',
                    formula: 'A = −p′ ÷ p',
                    variaveis: [v('A', 'A', 'Aumento', '', '−0,5'), v('pl', 'p′', 'Distância da imagem', 'cm', '15'), p('p', 'p', 'Distância do objeto', 'cm', '30')],
                    isolar: {
                        A: ['−{pl} ÷ {p}', (x) => -x.pl / x.p],
                        pl: ['−{A} · {p}', (x) => -x.A * x.p],
                        p: ['−{pl} ÷ {A}', (x) => -x.pl / x.A],
                    },
                    notas: ['A < 0: imagem invertida; A > 0: imagem direita', '|A| > 1: imagem maior; |A| < 1: imagem menor'],
                    extras({ x, resultado, f }) {
                        natureza(x.pl, x.A, resultado, f);
                    },
                },
                {
                    id: 'tamanho',
                    nome: 'Tamanho da imagem: i ÷ o = −p′ ÷ p',
                    formula: 'i ÷ o = −p′ ÷ p',
                    variaveis: [v('i', 'i', 'Tamanho da imagem', 'cm', '−2'), v('o', 'o', 'Tamanho do objeto', 'cm', '4'), v('pl', 'p′', 'Distância da imagem', 'cm', '15'), p('p', 'p', 'Distância do objeto', 'cm', '30')],
                    isolar: {
                        i: ['−{o} · {pl} ÷ {p}', (x) => (-x.o * x.pl) / x.p],
                        o: ['−{i} · {p} ÷ {pl}', (x) => (-x.i * x.p) / x.pl],
                        pl: ['−{i} · {p} ÷ {o}', (x) => (-x.i * x.p) / x.o],
                    },
                    notas: ['i negativo: imagem invertida (de cabeça para baixo)'],
                },
                {
                    id: 'vergencia',
                    nome: 'Vergência (grau dos óculos): V = 1 ÷ f',
                    formula: 'V = 1 ÷ f',
                    variaveis: [v('V', 'V', 'Vergência', 'di', '2'), v('f', 'f', 'Distância focal', 'm', '0,5')],
                    isolar: {
                        V: ['1 ÷ {f}', (x) => 1 / x.f],
                        f: ['1 ÷ {V}', (x) => 1 / x.V],
                    },
                    notas: ['A distância focal entra em metros: 50 cm = 0,5 m', 'Óculos de +2 "graus" = 2 dioptrias (di): lente convergente (hipermetropia)', 'Grau negativo: lente divergente (miopia)'],
                },
                {
                    id: 'planos',
                    nome: 'Espelhos planos associados: n = 360° ÷ α − 1',
                    formula: 'n = 360° ÷ α − 1',
                    variaveis: [p('n', 'n', 'Número de imagens', '', '5'), p('alfa', 'α', 'Ângulo entre os espelhos', '°', '60')],
                    isolar: {
                        n: ['360 ÷ {alfa} − 1', (x) => 360 / x.alfa - 1],
                        alfa: ['360 ÷ ({n} + 1)', (x) => 360 / (x.n + 1)],
                    },
                    notas: ['Espelhos a 90°: 3 imagens; a 60°: 5 imagens'],
                },
                {
                    id: 'raio',
                    nome: 'Espelho esférico: f = R ÷ 2',
                    formula: 'f = R ÷ 2',
                    variaveis: [v('f', 'f', 'Distância focal', 'cm', ''), v('R', 'R', 'Raio de curvatura', 'cm', '40')],
                    isolar: {
                        f: ['{R} ÷ 2', (x) => x.R / 2],
                        R: ['2 · {f}', (x) => 2 * x.f],
                    },
                    notas: ['Côncavo: f > 0; convexo: f < 0', 'Lei da reflexão: ângulo de incidência = ângulo de reflexão'],
                },
                {
                    id: 'fabricante',
                    nome: 'Fabricante de lentes: 1 ÷ f = (n − 1) · (1 ÷ R₁ − 1 ÷ R₂)',
                    formula: '1 ÷ f = (n − 1) · (1 ÷ R₁ − 1 ÷ R₂)',
                    variaveis: [v('f', 'f', 'Distância focal', 'cm', ''), p('n', 'n', 'Índice de refração da lente (em relação ao meio)', '', '1,5'), v('R1', 'R₁', 'Raio da face 1', 'cm', '20'), v('R2', 'R₂', 'Raio da face 2', 'cm', '−20')],
                    isolar: {
                        f: ['1 ÷ [({n} − 1) · (1 ÷ {R1} − 1 ÷ {R2})]', (x) => 1 / ((x.n - 1) * (1 / x.R1 - 1 / x.R2))],
                    },
                    notas: ['Face convexa (barriga para fora, do lado da luz que chega): R > 0; côncava: R < 0', 'Face plana: 1 ÷ R = 0 (use um número enorme)', 'Exemplo: lente biconvexa de vidro'],
                    extras({ x, resultado, f }) {
                        resultado.passo(`Vergência: V = 1 ÷ f = ${f(100 / x.f)} di (com f em metros); lente ${x.f > 0 ? 'convergente' : 'divergente'}`);
                    },
                },
                {
                    id: 'sistema',
                    nome: 'Sistema de lentes: A = A₁ · A₂',
                    formula: 'A = A₁ · A₂',
                    variaveis: [v('A', 'A', 'Aumento total', '', ''), v('A1', 'A₁', 'Aumento da 1ª lente (objetiva)', '', '−10'), v('A2', 'A₂', 'Aumento da 2ª lente (ocular)', '', '−5')],
                    isolar: {
                        A: ['{A1} · {A2}', (x) => x.A1 * x.A2],
                        A2: ['{A} ÷ {A1}', (x) => x.A / x.A1],
                    },
                    notas: ['Microscópio: objetiva e ocular, aumentos multiplicam', 'Lupa: aumento angular ≅ 25 cm ÷ f', 'Telescópio: aumento ≅ −f(objetiva) ÷ f(ocular)'],
                },
            ],
        });
    }
}
