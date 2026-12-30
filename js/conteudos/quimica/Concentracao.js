/**
 * Química: concentração de soluções.
 *   C = m ÷ V      M = n ÷ V      M = m ÷ (MM · V)      C = M · MM      τ = m₁ ÷ (m₁ + m₂)
 */
class Concentracao extends CalculadoraDeFormulas {
    constructor() {
        const v = CalculadoraDeFormulas.variavel;
        const p = CalculadoraDeFormulas.positiva;
        super({
            id: 'concentracao',
            area: 'quimica',
            nivel: 2,
            nome: 'Concentração de soluções',
            descricao: 'Concentração comum (g/L), concentração em mol/L (molaridade), relação entre elas e título em massa (%).',
            dica: 'O volume entra em litros: 500 mL = 0,5 L. Soluto é o que se dissolve; solvente é onde se dissolve (geralmente a água).',
            tipos: [
                {
                    id: 'comum',
                    nome: 'Concentração comum: C = m ÷ V',
                    formula: 'C = m ÷ V',
                    variaveis: [p('C', 'C', 'Concentração comum', 'g/L', '40'), p('m', 'm', 'Massa do soluto', 'g', '20'), p('V', 'V', 'Volume da solução', 'L', '0,5')],
                    isolar: {
                        C: ['{m} ÷ {V}', (x) => x.m / x.V],
                        m: ['{C} · {V}', (x) => x.C * x.V],
                        V: ['{m} ÷ {C}', (x) => x.m / x.C],
                    },
                    notas: ['1 L = 1.000 mL'],
                },
                {
                    id: 'molar',
                    nome: 'Concentração em mol/L: M = n ÷ V',
                    formula: 'M = n ÷ V',
                    variaveis: [p('M', 'M', 'Concentração em quantidade de matéria', 'mol/L', '0,4'), p('n', 'n', 'Mols do soluto', 'mol', '0,2'), p('V', 'V', 'Volume da solução', 'L', '0,5')],
                    isolar: {
                        M: ['{n} ÷ {V}', (x) => x.n / x.V],
                        n: ['{M} · {V}', (x) => x.M * x.V],
                        V: ['{n} ÷ {M}', (x) => x.n / x.M],
                    },
                },
                {
                    id: 'molar-massa',
                    nome: 'Molaridade pela massa: M = m ÷ (MM · V)',
                    formula: 'M = m ÷ (MM · V)',
                    variaveis: [
                        p('M', 'M', 'Concentração em quantidade de matéria', 'mol/L', '0,4'),
                        p('m', 'm', 'Massa do soluto', 'g', '11,7'),
                        p('MM', 'MM', 'Massa molar do soluto', 'g/mol', '58,5'),
                        p('V', 'V', 'Volume da solução', 'L', '0,5'),
                    ],
                    isolar: {
                        M: ['{m} ÷ ({MM} · {V})', (x) => x.m / (x.MM * x.V)],
                        m: ['{M} · {MM} · {V}', (x) => x.M * x.MM * x.V],
                        V: ['{m} ÷ ({M} · {MM})', (x) => x.m / (x.M * x.MM)],
                    },
                    notas: ['Vem de n = m ÷ MM, colocado em M = n ÷ V'],
                },
                {
                    id: 'relacao',
                    nome: 'Relação: C = M · MM',
                    formula: 'C = M · MM',
                    variaveis: [p('C', 'C', 'Concentração comum', 'g/L', '23,4'), p('M', 'M', 'Concentração em mol/L', 'mol/L', '0,4'), p('MM', 'MM', 'Massa molar do soluto', 'g/mol', '58,5')],
                    isolar: {
                        C: ['{M} · {MM}', (x) => x.M * x.MM],
                        M: ['{C} ÷ {MM}', (x) => x.C / x.MM],
                    },
                },
                {
                    id: 'titulo',
                    nome: 'Título em massa: τ = m₁ ÷ (m₁ + m₂)',
                    formula: 'τ = m₁ ÷ (m₁ + m₂)',
                    variaveis: [p('tau', 'τ', 'Título', '', '0,1'), p('m1', 'm₁', 'Massa do soluto', 'g', '20'), p('m2', 'm₂', 'Massa do solvente', 'g', '180')],
                    isolar: {
                        tau: ['{m1} ÷ ({m1} + {m2})', (x) => x.m1 / (x.m1 + x.m2)],
                        m1: ['{tau} · {m2} ÷ (1 − {tau})', (x) => (x.tau * x.m2) / (1 - x.tau)],
                        m2: ['{m1} · (1 − {tau}) ÷ {tau}', (x) => (x.m1 * (1 - x.tau)) / x.tau],
                    },
                    notas: ['Título é um número entre 0 e 1; em porcentagem: τ × 100%'],
                    validar(x, incognita) {
                        if (incognita !== 'tau' && x.tau >= 1) throw new ErroEntrada('O título precisa ser menor que 1 (menos de 100%).');
                    },
                    extras({ x, resultado }) {
                        resultado.passo(`Em porcentagem: τ = ${Formatador.porcento(x.tau)} (de cada 100 g de solução, ${Formatador.numero(x.tau * 100)} g são de soluto)`);
                    },
                },
                {
                    id: 'molalidade',
                    nome: 'Molalidade: W = n₁ ÷ m₂ (kg)',
                    formula: 'W = n₁ ÷ m₂',
                    variaveis: [p('W', 'W', 'Molalidade', 'mol/kg', ''), p('n1', 'n₁', 'Mols do soluto', 'mol', '0,5'), p('m2', 'm₂', 'Massa do solvente', 'kg', '0,25')],
                    isolar: {
                        W: ['{n1} ÷ {m2}', (x) => x.n1 / x.m2],
                        n1: ['{W} · {m2}', (x) => x.W * x.m2],
                        m2: ['{n1} ÷ {W}', (x) => x.n1 / x.W],
                    },
                    notas: ['Usada nas propriedades coligativas', 'Não muda com a temperatura (não depende do volume)'],
                },
                {
                    id: 'fracao-molar',
                    nome: 'Fração molar: x₁ = n₁ ÷ (n₁ + n₂)',
                    formula: 'x₁ = n₁ ÷ (n₁ + n₂)',
                    variaveis: [p('x1', 'x₁', 'Fração molar do soluto', '', ''), p('n1', 'n₁', 'Mols do soluto', 'mol', '1'), p('n2', 'n₂', 'Mols do solvente', 'mol', '9')],
                    isolar: {
                        x1: ['{n1} ÷ ({n1} + {n2})', (x) => x.n1 / (x.n1 + x.n2)],
                        n1: ['{x1} · {n2} ÷ (1 − {x1})', (x) => (x.x1 * x.n2) / (1 - x.x1)],
                    },
                    notas: ['x₁ + x₂ = 1'],
                    extras({ x, resultado, f }) {
                        resultado.passo(`Fração molar do solvente: x₂ = 1 − x₁ = ${f(1 - x.x1)}`);
                    },
                },
                {
                    id: 'ppm',
                    nome: 'Partes por milhão: ppm = m(soluto) ÷ m(solução) · 10⁶',
                    formula: 'ppm = m<sub>soluto</sub> ÷ m<sub>solução</sub> · 10⁶',
                    variaveis: [p('ppm', 'ppm', 'Partes por milhão', 'ppm', ''), p('m1', 'm(soluto)', 'Massa do soluto', 'g', '0,002'), p('m', 'm(solução)', 'Massa da solução', 'g', '1000')],
                    isolar: {
                        ppm: ['{m1} ÷ {m} · 10<sup>6</sup>', (x) => (x.m1 / x.m) * 1e6],
                        m1: ['{ppm} · {m} ÷ 10<sup>6</sup>', (x) => (x.ppm * x.m) / 1e6],
                    },
                    notas: ['Em água: 1 ppm ≅ 1 mg por litro', 'Usado para flúor na água, poluentes e metais pesados'],
                },
                {
                    id: 'densidade-titulo',
                    nome: 'Com densidade: C = 1000 · d · τ',
                    formula: 'C (g/L) = 1000 · d · τ = M · MM',
                    variaveis: [p('C', 'C', 'Concentração comum', 'g/L', ''), p('d', 'd', 'Densidade da solução', 'g/mL', '1,84'), p('tau', 'τ', 'Título (fração em massa, 0 a 1)', '', '0,98')],
                    isolar: {
                        C: ['1000 · {d} · {tau}', (x) => 1000 * x.d * x.tau],
                        tau: ['{C} ÷ (1000 · {d})', (x) => x.C / (1000 * x.d)],
                        d: ['{C} ÷ (1000 · {tau})', (x) => x.C / (1000 * x.tau)],
                    },
                    notas: ['Exemplo: ácido sulfúrico concentrado (98%, d = 1,84 g/mL)', 'Molaridade: M = C ÷ MM'],
                    extras({ x, resultado, f }) {
                        resultado.passo(`Se for H₂SO₄ (MM = 98 g/mol): M = C ÷ 98 = ${f(x.C / 98)} mol/L`);
                    },
                },
                {
                    id: 'titulo-volume',
                    nome: 'Título em volume: τv = V(soluto) ÷ V(solução)',
                    formula: 'τ<sub>V</sub> = V<sub>soluto</sub> ÷ V<sub>solução</sub>',
                    variaveis: [p('tv', 'τv', 'Título em volume (0 a 1)', '', ''), p('V1', 'V(soluto)', 'Volume do soluto', 'mL', '46'), p('V', 'V(solução)', 'Volume da solução', 'mL', '100')],
                    isolar: {
                        tv: ['{V1} ÷ {V}', (x) => x.V1 / x.V],
                        V1: ['{tv} · {V}', (x) => x.tv * x.V],
                    },
                    notas: ['Álcool 46 °GL = 46% em volume', 'Álcool 70% (antisséptico)'],
                    extras({ x, resultado }) {
                        resultado.passo(`Em porcentagem: ${Formatador.porcento(x.tv)} (${Formatador.numero(x.tv * 100)} °GL se for álcool)`);
                    },
                },
                {
                    id: 'ions',
                    nome: 'Concentração de íons: [íon] = M · índice',
                    formula: '[íon] = M · (número desse íon na fórmula) · α',
                    variaveis: [p('ci', '[íon]', 'Concentração do íon', 'mol/L', ''), p('M', 'M', 'Concentração do sal', 'mol/L', '0,2'), p('q', 'índice', 'Quantos desse íon por fórmula', '', '2'), p('a', 'α', 'Grau de dissociação (1 = total)', '', '1')],
                    isolar: {
                        ci: ['{M} · {q} · {a}', (x) => x.M * x.q * x.a],
                        M: ['{ci} ÷ ({q} · {a})', (x) => x.ci / (x.q * x.a)],
                    },
                    notas: ['Exemplo: CaCl₂ 0,2 mol/L → [Cl⁻] = 0,4 mol/L e [Ca²⁺] = 0,2 mol/L'],
                },
            ],
        });
    }
}
