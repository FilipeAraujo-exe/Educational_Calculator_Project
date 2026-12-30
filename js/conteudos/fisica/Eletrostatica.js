/**
 * Física 3 · Eletricidade: eletrostática.
 *   Q = n · e      F = k · |Q₁| · |Q₂| ÷ d²      E = F ÷ q      E = k · |Q| ÷ d²
 */
class Eletrostatica extends CalculadoraDeFormulas {
    constructor() {
        const v = CalculadoraDeFormulas.variavel;
        const p = CalculadoraDeFormulas.positiva;
        const k = () => p('k', 'k', 'Constante eletrostática', 'N·m²/C²', '9 × 10^9');
        super({
            id: 'coulomb',
            area: 'fisica',
            nivel: 3,
            nome: 'Lei de Coulomb e campo elétrico',
            descricao: 'Carga elétrica (Q = n · e), força entre cargas pela lei de Coulomb, campo elétrico (E = F ÷ q) e campo de uma carga pontual.',
            dica: 'Digite as cargas sem o sinal (em módulo), em coulombs: 2 μC = 2 × 10^-6. Distâncias em metros.',
            tipos: [
                {
                    id: 'coulomb',
                    nome: 'Lei de Coulomb: F = k · |Q₁| · |Q₂| ÷ d²',
                    formula: 'F = k · |Q₁| · |Q₂| ÷ d²',
                    variaveis: [
                        p('F', 'F', 'Força elétrica', 'N', '0,6'),
                        k(),
                        p('q1', '|Q₁|', 'Carga 1', 'C', '2 × 10^-6'),
                        p('q2', '|Q₂|', 'Carga 2', 'C', '3 × 10^-6'),
                        p('d', 'd', 'Distância entre as cargas', 'm', '0,3'),
                    ],
                    isolar: {
                        F: ['{k} · {q1} · {q2} ÷ {d}²', (x) => (x.k * x.q1 * x.q2) / x.d ** 2],
                        d: ['√({k} · {q1} · {q2} ÷ {F})', (x) => Math.sqrt((x.k * x.q1 * x.q2) / x.F)],
                        q1: ['{F} · {d}² ÷ ({k} · {q2})', (x) => (x.F * x.d ** 2) / (x.k * x.q2)],
                    },
                    notas: ['k = 9 × 10⁹ N·m²/C² (no vácuo)', 'Sinais iguais se repelem; sinais diferentes se atraem', 'Distância 2 vezes maior: força 4 vezes menor'],
                },
                {
                    id: 'campo',
                    nome: 'Campo elétrico: E = F ÷ q',
                    formula: 'E = F ÷ q',
                    variaveis: [p('E', 'E', 'Campo elétrico', 'N/C', '3 × 10^5'), p('F', 'F', 'Força elétrica', 'N', '0,6'), p('q', '|q|', 'Carga de prova', 'C', '2 × 10^-6')],
                    isolar: {
                        E: ['{F} ÷ {q}', (x) => x.F / x.q],
                        F: ['{E} · {q}', (x) => x.E * x.q],
                        q: ['{F} ÷ {E}', (x) => x.F / x.E],
                    },
                    notas: ['Carga positiva: força no sentido do campo; negativa: sentido contrário'],
                },
                {
                    id: 'campo-carga',
                    nome: 'Campo de uma carga: E = k · |Q| ÷ d²',
                    formula: 'E = k · |Q| ÷ d²',
                    variaveis: [p('E', 'E', 'Campo elétrico', 'N/C', '2 × 10^6'), k(), p('Q', '|Q|', 'Carga', 'C', '5 × 10^-6'), p('d', 'd', 'Distância até a carga', 'm', '0,15')],
                    isolar: {
                        E: ['{k} · {Q} ÷ {d}²', (x) => (x.k * x.Q) / x.d ** 2],
                        d: ['√({k} · {Q} ÷ {E})', (x) => Math.sqrt((x.k * x.Q) / x.E)],
                        Q: ['{E} · {d}² ÷ {k}', (x) => (x.E * x.d ** 2) / x.k],
                    },
                    notas: ['Carga positiva: campo aponta para fora; negativa: para dentro'],
                },
                {
                    id: 'carga',
                    nome: 'Carga elétrica: Q = n · e',
                    formula: 'Q = n · e',
                    variaveis: [p('Q', 'Q', 'Carga', 'C', '8 × 10^-7'), p('n', 'n', 'Número de elétrons a mais ou a menos', '', '5 × 10^12'), p('e', 'e', 'Carga elementar', 'C', '1,6 × 10^-19')],
                    isolar: {
                        Q: ['{n} · {e}', (x) => x.n * x.e],
                        n: ['{Q} ÷ {e}', (x) => x.Q / x.e],
                    },
                    notas: ['e = 1,6 × 10⁻¹⁹ C', 'Elétrons a mais: carga negativa; elétrons a menos: carga positiva'],
                },
                {
                    id: 'aceleracao',
                    nome: 'Carga num campo uniforme: a = |q| · E ÷ m',
                    formula: 'a = |q| · E ÷ m',
                    variaveis: [p('a', 'a', 'Aceleração', 'm/s²', ''), p('q', '|q|', 'Carga', 'C', '1,6 × 10^-19'), p('E', 'E', 'Campo elétrico', 'N/C', '1000'), p('m', 'm', 'Massa', 'kg', '9,11 × 10^-31')],
                    isolar: {
                        a: ['{q} · {E} ÷ {m}', (x) => (x.q * x.E) / x.m],
                        E: ['{a} · {m} ÷ {q}', (x) => (x.a * x.m) / x.q],
                    },
                    notas: ['Exemplo: elétron (q = 1,6 × 10⁻¹⁹ C; m = 9,11 × 10⁻³¹ kg)', 'Campo uniforme: movimento parecido com o lançamento oblíquo'],
                },
                {
                    id: 'dipolo',
                    nome: 'Momento de dipolo: p = q · d',
                    formula: 'p = q · d',
                    variaveis: [p('pd', 'p', 'Momento de dipolo', 'C·m', ''), p('q', 'q', 'Carga de cada polo', 'C', '1 × 10^-9'), p('d', 'd', 'Distância entre as cargas', 'm', '0,002')],
                    isolar: {
                        pd: ['{q} · {d}', (x) => x.q * x.d],
                        q: ['{pd} ÷ {d}', (x) => x.pd / x.d],
                        d: ['{pd} ÷ {q}', (x) => x.pd / x.q],
                    },
                    notas: ['Torque num campo: τ = p · E · sen θ', 'Superposição: a força total é a soma (vetorial) das forças de cada carga'],
                },
            ],
        });
    }
}
