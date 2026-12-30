/**
 * Física 5 · Física Moderna: mecânica quântica.
 *   Eₙ = n² · h² ÷ (8 · m · L²)      Eₙ = (n + ½) · ħ · ω      Δx · Δp ≥ ħ ÷ 2      T ≈ e^(−2κL), κ = √(2m(U − E)) ÷ ħ
 */
class Quantica extends CalculadoraDeFormulas {
    constructor() {
        const p = CalculadoraDeFormulas.positiva;
        const H = () => p('h', 'h', 'Constante de Planck', 'J·s', '6,63 × 10^-34');
        const massa = () => p('m', 'm', 'Massa da partícula', 'kg', '9,11 × 10^-31');
        const ev = 1.602e-19;
        const emEv = (campo) => ({ x, resultado, f }) => {
            resultado.passo(`Em elétron-volts: ${f(x[campo] / ev)} eV`);
        };
        super({
            id: 'quantica',
            area: 'fisica',
            nivel: 3,
            nome: 'Mecânica quântica (poço, incerteza, tunelamento)',
            descricao: 'Níveis de energia do poço de potencial infinito e do oscilador quântico, princípio da incerteza de Heisenberg e probabilidade de tunelamento.',
            dica: 'Valores de exemplo para um elétron (m = 9,11 × 10^-31 kg). ħ = h ÷ 2π ≅ 1,055 × 10^-34 J·s. 1 eV = 1,602 × 10^-19 J.',
            tipos: [
                {
                    id: 'poco',
                    nome: 'Poço infinito: Eₙ = n² · h² ÷ (8 · m · L²)',
                    formula: 'Eₙ = n² · h² ÷ (8 · m · L²)',
                    variaveis: [p('E', 'Eₙ', 'Energia do nível n', 'J', ''), p('n', 'n', 'Nível (1, 2, 3...)', '', '1'), H(), massa(), p('L', 'L', 'Largura do poço', 'm', '1 × 10^-9')],
                    isolar: {
                        E: ['{n}² · {h}² ÷ (8 · {m} · {L}²)', (x) => (x.n ** 2 * x.h ** 2) / (8 * x.m * x.L ** 2)],
                        L: ['{n} · {h} ÷ √(8 · {m} · {E})', (x) => (x.n * x.h) / Math.sqrt(8 * x.m * x.E)],
                    },
                    notas: ['Função de onda: ψₙ = √(2 ÷ L) · sen(n · π · x ÷ L)', '|ψ|² é a densidade de probabilidade de achar a partícula', 'Equação de Schrödinger: −ħ²/2m · ψ″ + U · ψ = E · ψ'],
                    extras: emEv('E'),
                },
                {
                    id: 'oscilador',
                    nome: 'Oscilador quântico: Eₙ = (n + ½) · ħ · ω',
                    formula: 'Eₙ = (n + ½) · ħ · ω',
                    variaveis: [p('E', 'Eₙ', 'Energia do nível n', 'J', ''), CalculadoraDeFormulas.variavel('n', 'n', 'Nível (0, 1, 2...)', '', '0'), p('hb', 'ħ', 'Constante de Planck reduzida', 'J·s', '1,055 × 10^-34'), p('w', 'ω', 'Frequência angular', 'rad/s', '1 × 10^14')],
                    isolar: {
                        E: ['({n} + 0,5) · {hb} · {w}', (x) => (x.n + 0.5) * x.hb * x.w],
                        w: ['{E} ÷ (({n} + 0,5) · {hb})', (x) => x.E / ((x.n + 0.5) * x.hb)],
                    },
                    notas: ['Mesmo no nível 0 sobra energia (energia de ponto zero)', 'Os níveis são igualmente espaçados: ΔE = ħ · ω'],
                    extras: emEv('E'),
                },
                {
                    id: 'incerteza',
                    nome: 'Princípio da incerteza: Δx · Δp ≥ ħ ÷ 2',
                    formula: 'Δp ≥ ħ ÷ (2 · Δx)',
                    variaveis: [p('dp', 'Δp', 'Incerteza mínima no momento', 'kg·m/s', ''), p('hb', 'ħ', 'Constante de Planck reduzida', 'J·s', '1,055 × 10^-34'), p('dx', 'Δx', 'Incerteza na posição', 'm', '1 × 10^-10')],
                    isolar: {
                        dp: ['{hb} ÷ (2 · {dx})', (x) => x.hb / (2 * x.dx)],
                        dx: ['{hb} ÷ (2 · {dp})', (x) => x.hb / (2 * x.dp)],
                    },
                    notas: ['Quanto melhor se sabe a posição, pior se sabe o momento', 'Também vale ΔE · Δt ≥ ħ ÷ 2', 'Exemplo: elétron preso num átomo (≅ 10⁻¹⁰ m)'],
                    extras({ x, resultado }) {
                        resultado.passo(`Para um elétron, incerteza na velocidade: Δv = Δp ÷ m ≅ ${CalculadoraDeFormulas.numero(x.dp / 9.11e-31)} m/s`);
                    },
                },
                {
                    id: 'tunelamento',
                    nome: 'Tunelamento: T ≈ e^(−2κL), κ = √(2m · (U − E)) ÷ ħ',
                    formula: 'T ≈ e<sup>−2κL</sup>, com κ = √(2m · (U − E)) ÷ ħ',
                    variaveis: [p('T', 'T', 'Probabilidade de atravessar', '', ''), massa(), p('U', 'U', 'Altura da barreira', 'eV', '6'), p('E', 'E', 'Energia da partícula', 'eV', '5'), p('L', 'L', 'Espessura da barreira', 'm', '5 × 10^-10'), p('hb', 'ħ', 'Constante de Planck reduzida', 'J·s', '1,055 × 10^-34')],
                    isolar: {
                        T: ['e<sup>−2 · √(2 · {m} · ({U} − {E}) · 1,602 × 10<sup>−19</sup>) ÷ {hb} · {L}</sup>', (x) => {
                            if (x.U <= x.E) throw new ErroEntrada('Com E maior que U a partícula passa por cima: não é tunelamento.');
                            return Math.exp((-2 * Math.sqrt(2 * x.m * (x.U - x.E) * ev) * x.L) / x.hb);
                        }],
                    },
                    notas: ['Na física clássica seria impossível (T = 0)', 'É usado no microscópio de tunelamento e acontece no decaimento alfa'],
                    extras({ x, resultado, f }) {
                        resultado.passo(`Em porcentagem: ${f(x.T * 100)}%`);
                    },
                },
            ],
        });
    }
}
