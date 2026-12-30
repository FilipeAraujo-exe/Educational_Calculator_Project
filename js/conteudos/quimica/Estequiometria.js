/**
 * Química: estequiometria com pureza, rendimento e reagente limitante.
 *   m(pura) = m · p      m(real) = m(teórica) · r      limitante: o menor n ÷ coeficiente
 */
class Estequiometria extends CalculadoraDeFormulas {
    constructor() {
        const p = CalculadoraDeFormulas.positiva;
        super({
            id: 'estequiometria',
            area: 'quimica',
            nivel: 1,
            nome: 'Estequiometria: pureza, rendimento e reagente limitante',
            descricao: 'Massa pura de uma amostra impura, produto obtido com rendimento menor que 100% e reagente limitante e em excesso numa reação.',
            dica: 'Porcentagens como número (80 para 80%). Para balancear a equação e achar as proporções, use a calculadora de balanceamento.',
            tipos: [
                {
                    id: 'pureza',
                    nome: 'Pureza: m(pura) = m(amostra) · p ÷ 100',
                    formula: 'm<sub>pura</sub> = m<sub>amostra</sub> · p ÷ 100',
                    variaveis: [p('mp', 'm(pura)', 'Massa da substância pura', 'g', ''), p('m', 'm(amostra)', 'Massa da amostra', 'g', '200'), p('pz', 'p', 'Pureza', '%', '80')],
                    isolar: {
                        mp: ['{m} · {pz} ÷ 100', (x) => (x.m * x.pz) / 100],
                        pz: ['{mp} ÷ {m} · 100', (x) => (x.mp / x.m) * 100],
                        m: ['{mp} · 100 ÷ {pz}', (x) => (x.mp * 100) / x.pz],
                    },
                    notas: ['Só a parte pura reage; a impureza não entra na conta'],
                },
                {
                    id: 'rendimento',
                    nome: 'Rendimento: m(real) = m(teórica) · r ÷ 100',
                    formula: 'm<sub>real</sub> = m<sub>teórica</sub> · r ÷ 100',
                    variaveis: [p('mr', 'm(real)', 'Massa obtida de verdade', 'g', ''), p('mt', 'm(teórica)', 'Massa prevista pela equação', 'g', '88'), p('r', 'r', 'Rendimento', '%', '75')],
                    isolar: {
                        mr: ['{mt} · {r} ÷ 100', (x) => (x.mt * x.r) / 100],
                        r: ['{mr} ÷ {mt} · 100', (x) => (x.mr / x.mt) * 100],
                        mt: ['{mr} · 100 ÷ {r}', (x) => (x.mr * 100) / x.r],
                    },
                },
                {
                    id: 'limitante',
                    nome: 'Reagente limitante: a A + b B → c C',
                    formula: 'n ÷ coeficiente: o menor valor é o limitante; m(C) = (n ÷ coef do limitante) · c · M(C)',
                    variaveis: [
                        p('mC', 'm(C)', 'Massa do produto formada', 'g', ''),
                        p('a', 'a', 'Coeficiente do reagente A', '', '2'), p('mA', 'm(A)', 'Massa de A', 'g', '10'), p('MA', 'M(A)', 'Massa molar de A', 'g/mol', '2'),
                        p('b', 'b', 'Coeficiente do reagente B', '', '1'), p('mB', 'm(B)', 'Massa de B', 'g', '64'), p('MB', 'M(B)', 'Massa molar de B', 'g/mol', '32'),
                        p('c', 'c', 'Coeficiente do produto C', '', '2'), p('MC', 'M(C)', 'Massa molar de C', 'g/mol', '18'),
                    ],
                    isolar: {
                        mC: ['mín({mA} ÷ ({a} · {MA}); {mB} ÷ ({b} · {MB})) · {c} · {MC}', (x) => Math.min(x.mA / (x.a * x.MA), x.mB / (x.b * x.MB)) * x.c * x.MC],
                    },
                    notas: ['Exemplo: 2 H₂ + O₂ → 2 H₂O, com 10 g de H₂ e 64 g de O₂'],
                    extras({ x, resultado, f }) {
                        const rA = x.mA / (x.a * x.MA);
                        const rB = x.mB / (x.b * x.MB);
                        const limitanteA = rA <= rB;
                        const k = Math.min(rA, rB);
                        resultado
                            .passo(`A: n ÷ a = ${f(x.mA / x.MA)} ÷ ${f(x.a)} = ${f(rA)}; B: n ÷ b = ${f(x.mB / x.MB)} ÷ ${f(x.b)} = ${f(rB)}`)
                            .passo(`Limitante: <b>${limitanteA ? 'A' : 'B'}</b>${rA === rB ? ' (os dois acabam juntos: proporção exata)' : ''}`);
                        if (rA !== rB) {
                            const [m, coef, M, nome] = limitanteA ? [x.mB, x.b, x.MB, 'B'] : [x.mA, x.a, x.MA, 'A'];
                            const usado = k * coef * M;
                            resultado.passo(`Excesso de ${nome}: reage ${f(usado)} g e sobram ${f(m - usado)} g`);
                        }
                    },
                },
                {
                    id: 'proust',
                    nome: 'Lei de Proust (proporções constantes)',
                    formula: 'm<sub>A</sub> ÷ m<sub>B</sub> = m′<sub>A</sub> ÷ m′<sub>B</sub>',
                    variaveis: [p('mB2', 'm′(B)', 'Massa de B no 2º experimento', 'g', ''), p('mA', 'm(A)', 'Massa de A no 1º experimento', 'g', '2'), p('mB', 'm(B)', 'Massa de B no 1º experimento', 'g', '16'), p('mA2', 'm′(A)', 'Massa de A no 2º experimento', 'g', '10')],
                    isolar: {
                        mB2: ['{mB} · {mA2} ÷ {mA}', (x) => (x.mB * x.mA2) / x.mA],
                        mA2: ['{mA} · {mB2} ÷ {mB}', (x) => (x.mA * x.mB2) / x.mB],
                    },
                    notas: ['Exemplo: 2 g de H reagem com 16 g de O formando 18 g de água; com 10 g de H, precisa de 80 g de O', 'Lei de Lavoisier: massa dos reagentes = massa dos produtos'],
                    extras({ x, resultado, f }) {
                        resultado.passo(`Lavoisier: produto formado no 2º experimento = ${f(x.mA2)} + ${f(x.mB2)} = ${f(x.mA2 + x.mB2)} g`);
                    },
                },
            ],
        });
    }
}
