/**
 * Química: radioatividade e meia-vida.
 *   m = m₀ ÷ 2ⁿ, com n = t ÷ P (número de meias-vidas)
 */
class MeiaVida extends CalculadoraDeFormulas {
    constructor() {
        const v = CalculadoraDeFormulas.variavel;
        const p = CalculadoraDeFormulas.positiva;
        super({
            id: 'meia-vida',
            area: 'quimica',
            nivel: 3,
            nome: 'Radioatividade (meia-vida e emissões α e β)',
            descricao: 'Massa que resta de um material radioativo depois de um tempo (m = m₀ ÷ 2ⁿ), tempo decorrido, meia-vida e partículas alfa e beta emitidas numa série radioativa.',
            dica: 'O tempo e a meia-vida precisam estar na mesma unidade (anos com anos, dias com dias).',
            tipos: [
                {
                    id: 'decaimento',
                    nome: 'Decaimento: m = m₀ ÷ 2<sup>t ÷ P</sup>',
                    formula: 'm = m₀ ÷ 2<sup>t ÷ P</sup>',
                    variaveis: [
                        p('m', 'm', 'Massa que resta', 'g', '10'),
                        p('m0', 'm₀', 'Massa inicial', 'g', '80'),
                        p('t', 't', 'Tempo decorrido', '', '15'),
                        p('P', 'P', 'Meia-vida (mesma unidade do tempo)', '', '5'),
                    ],
                    isolar: {
                        m: ['{m0} ÷ 2<sup>{t} ÷ {P}</sup>', (x) => x.m0 / 2 ** (x.t / x.P)],
                        t: ['{P} · log₂({m0} ÷ {m})', (x) => x.P * Math.log2(x.m0 / x.m)],
                        m0: ['{m} · 2<sup>{t} ÷ {P}</sup>', (x) => x.m * 2 ** (x.t / x.P)],
                        P: ['{t} ÷ log₂({m0} ÷ {m})', (x) => x.t / Math.log2(x.m0 / x.m)],
                    },
                    notas: ['A cada meia-vida, a massa cai pela metade: 80 → 40 → 20 → 10', 'n = t ÷ P é o número de meias-vidas'],
                    validar(x, incognita) {
                        if ((incognita === 't' || incognita === 'P') && x.m >= x.m0) {
                            throw new ErroEntrada('A massa que resta precisa ser menor que a massa inicial.');
                        }
                    },
                    extras({ x, resultado, f }) {
                        const n = x.t / x.P;
                        resultado.passo(`Número de meias-vidas: n = t ÷ P = ${f(x.t)} ÷ ${f(x.P)} = ${f(n)}. Resta ${Formatador.porcento(x.m / x.m0)} da massa inicial.`);
                    },
                },
                {
                    id: 'emissoes',
                    nome: 'Emissões α e β: quantas partículas',
                    formula: 'A − A′ = 4 · α; Z − Z′ = 2 · α − β',
                    variaveis: [p('al', 'nº de α', 'Partículas alfa emitidas', '', ''), p('A', 'A', 'Número de massa inicial', '', '238'), p('Z', 'Z', 'Número atômico inicial', '', '92'), p('Af', 'A′', 'Número de massa final', '', '206'), p('Zf', 'Z′', 'Número atômico final', '', '82')],
                    isolar: {
                        al: ['({A} − {Af}) ÷ 4', (x) => (x.A - x.Af) / 4],
                    },
                    validar(x) {
                        if ((x.A - x.Af) % 4 !== 0 || x.Af > x.A) throw new ErroEntrada('A diferença dos números de massa precisa ser múltipla de 4 (cada alfa tira 4).');
                    },
                    notas: ['Exemplo: série do urânio-238 até o chumbo-206', 'α = ₂He⁴ (A − 4, Z − 2); β = ₋₁e⁰ (A igual, Z + 1); γ não muda A nem Z'],
                    extras({ x, resultado, f }) {
                        const beta = 2 * x.al - (x.Z - x.Zf);
                        resultado.passo(`Partículas beta: β = 2 · α − (Z − Z′) = 2 · ${f(x.al)} − (${f(x.Z)} − ${f(x.Zf)}) = <b>${f(beta)}</b>`);
                        if (beta < 0) resultado.passo('Deu β negativo: confira os números (talvez haja emissão de pósitron).', null);
                    },
                },
                {
                    id: 'nucleo-final',
                    nome: 'Núcleo final: A′ = A − 4α; Z′ = Z − 2α + β',
                    formula: 'A′ = A − 4 · α; Z′ = Z − 2 · α + β',
                    variaveis: [p('Af', 'A′', 'Número de massa final', '', ''), p('A', 'A', 'Número de massa inicial', '', '226'), CalculadoraDeFormulas.variavel('al', 'nº de α', 'Partículas alfa', '', '1'), p('Z', 'Z', 'Número atômico inicial', '', '88'), CalculadoraDeFormulas.variavel('be', 'nº de β', 'Partículas beta', '', '0')],
                    isolar: {
                        Af: ['{A} − 4 · {al}', (x) => x.A - 4 * x.al],
                    },
                    notas: ['Exemplo: rádio-226 emitindo uma alfa vira radônio-222'],
                    extras({ x, resultado, f }) {
                        const Zf = x.Z - 2 * x.al + x.be;
                        const nome = Zf >= 1 && Zf <= 118 ? `${TabelaPeriodica.NOMES[Zf - 1]} (${TabelaPeriodica.SIMBOLOS[Zf - 1]})` : '?';
                        resultado.passo(`Z′ = Z − 2 · α + β = ${f(x.Z)} − 2 · ${f(x.al)} + ${f(x.be)} = <b>${f(Zf)}</b> → ${nome}-${f(x.Af)}`);
                    },
                },
                {
                    id: 'carbono-14',
                    nome: 'Datação por carbono-14',
                    formula: 't = P · log₂(100 ÷ %), com P = 5730 anos',
                    variaveis: [p('t', 't', 'Idade da amostra', 'anos', ''), p('pc', '%', 'Porcentagem de C-14 que restou', '%', '25')],
                    isolar: {
                        t: ['5730 · log₂(100 ÷ {pc})', (x) => 5730 * Math.log2(100 / x.pc)],
                        pc: ['100 ÷ 2<sup>{t} ÷ 5730</sup>', (x) => 100 / 2 ** (x.t / 5730)],
                    },
                    notas: ['Vale para restos de seres vivos (ossos, madeira, tecidos): ao morrer, o C-14 para de ser reposto', 'Serve até uns 50 mil anos; para rochas usam-se outros isótopos (urânio, potássio)'],
                    extras({ x, resultado, f }) {
                        resultado.passo(`Meias-vidas passadas: ${f(x.t / 5730)}`);
                    },
                },
            ],
        });
    }
}
