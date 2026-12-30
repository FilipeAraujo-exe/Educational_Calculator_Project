/**
 * Física 3 · Eletricidade e Magnetismo: potencial elétrico.
 *   V = k · q ÷ r      U = q · V      U = k · q₁ · q₂ ÷ r      W = q · ΔV      E = ΔV ÷ d      V = k · p · cos θ ÷ r²
 */
class PotencialEletrico extends CalculadoraDeFormulas {
    constructor() {
        const v = CalculadoraDeFormulas.variavel;
        const p = CalculadoraDeFormulas.positiva;
        const { rad } = CalculadoraDeFormulas;
        const k = () => p('k', 'k', 'Constante eletrostática', 'N·m²/C²', '9 × 10^9');
        super({
            id: 'potencial-eletrico',
            area: 'fisica',
            nivel: 3,
            nome: 'Potencial elétrico e energia potencial',
            descricao: 'Potencial de carga puntiforme e de dipolo, energia potencial elétrica de uma carga e de um par de cargas, trabalho da força elétrica e campo uniforme.',
            dica: 'Cargas com sinal (negativa com −). k = 9 × 10^9 N·m²/C². O potencial soma como número (sem vetor): V = V₁ + V₂ + ...',
            tipos: [
                {
                    id: 'puntiforme',
                    nome: 'Carga puntiforme: V = k · q ÷ r',
                    formula: 'V = k · q ÷ r',
                    variaveis: [v('V', 'V', 'Potencial elétrico', 'V', ''), k(), v('q', 'q', 'Carga', 'C', '2 × 10^-6'), p('r', 'r', 'Distância', 'm', '0,3')],
                    isolar: {
                        V: ['{k} · {q} ÷ {r}', (x) => (x.k * x.q) / x.r],
                        q: ['{V} · {r} ÷ {k}', (x) => (x.V * x.r) / x.k],
                        r: ['{k} · {q} ÷ {V}', (x) => (x.k * x.q) / x.V],
                    },
                    notas: ['Superposição: V total = soma dos potenciais de cada carga', 'Superfícies equipotenciais: esferas em volta da carga'],
                },
                {
                    id: 'energia',
                    nome: 'Energia de uma carga: U = q · V',
                    formula: 'U = q · V',
                    variaveis: [v('U', 'U', 'Energia potencial', 'J', ''), v('q', 'q', 'Carga', 'C', '3 × 10^-6'), v('V', 'V', 'Potencial no ponto', 'V', '60000')],
                    isolar: {
                        U: ['{q} · {V}', (x) => x.q * x.V],
                        V: ['{U} ÷ {q}', (x) => x.U / x.q],
                        q: ['{U} ÷ {V}', (x) => x.U / x.V],
                    },
                    notas: ['1 eV = 1,6 × 10⁻¹⁹ J (energia de um elétron em 1 volt)'],
                },
                {
                    id: 'par',
                    nome: 'Par de cargas: U = k · q₁ · q₂ ÷ r',
                    formula: 'U = k · q₁ · q₂ ÷ r',
                    variaveis: [v('U', 'U', 'Energia potencial do par', 'J', ''), k(), v('q1', 'q₁', 'Carga 1', 'C', '2 × 10^-6'), v('q2', 'q₂', 'Carga 2', 'C', '−3 × 10^-6'), p('r', 'r', 'Distância entre elas', 'm', '0,1')],
                    isolar: {
                        U: ['{k} · {q1} · {q2} ÷ {r}', (x) => (x.k * x.q1 * x.q2) / x.r],
                        r: ['{k} · {q1} · {q2} ÷ {U}', (x) => (x.k * x.q1 * x.q2) / x.U],
                    },
                    notas: ['U < 0: as cargas se atraem; U > 0: se repelem', 'Várias cargas: some a energia de cada par'],
                },
                {
                    id: 'trabalho',
                    nome: 'Trabalho da força elétrica: W = q · (V(A) − V(B))',
                    formula: 'W<sub>AB</sub> = q · (V<sub>A</sub> − V<sub>B</sub>)',
                    variaveis: [v('W', 'W', 'Trabalho de A até B', 'J', ''), v('q', 'q', 'Carga', 'C', '2 × 10^-6'), v('VA', 'V(A)', 'Potencial no ponto A', 'V', '500'), v('VB', 'V(B)', 'Potencial no ponto B', 'V', '200')],
                    isolar: {
                        W: ['{q} · ({VA} − {VB})', (x) => x.q * (x.VA - x.VB)],
                        q: ['{W} ÷ ({VA} − {VB})', (x) => x.W / (x.VA - x.VB)],
                    },
                    notas: ['Não depende do caminho (a força elétrica é conservativa)', 'Numa superfície equipotencial, W = 0'],
                },
                {
                    id: 'uniforme',
                    nome: 'Campo uniforme: E = U ÷ d',
                    formula: 'E · d = U (diferença de potencial)',
                    variaveis: [p('E', 'E', 'Campo elétrico', 'V/m', ''), p('U', 'U', 'Diferença de potencial', 'V', '120'), p('d', 'd', 'Distância entre as placas', 'm', '0,02')],
                    isolar: {
                        E: ['{U} ÷ {d}', (x) => x.U / x.d],
                        U: ['{E} · {d}', (x) => x.E * x.d],
                        d: ['{U} ÷ {E}', (x) => x.U / x.E],
                    },
                    notas: ['1 V/m = 1 N/C', 'O campo aponta do potencial maior para o menor (E = −dV/dx)'],
                },
                {
                    id: 'dipolo',
                    nome: 'Dipolo: V = k · p · cos θ ÷ r²',
                    formula: 'V = k · p · cos θ ÷ r²',
                    variaveis: [v('V', 'V', 'Potencial', 'V', ''), k(), p('pd', 'p', 'Momento de dipolo', 'C·m', '2 × 10^-12'), v('th', 'θ', 'Ângulo com o eixo do dipolo', '°', '0'), p('r', 'r', 'Distância (bem maior que o dipolo)', 'm', '0,05')],
                    isolar: {
                        V: ['{k} · {pd} · cos {th}° ÷ {r}²', (x) => (x.k * x.pd * Math.cos(rad(x.th))) / x.r ** 2],
                    },
                    notas: ['Na mediatriz do dipolo (θ = 90°), V = 0'],
                },
            ],
        });
    }
}
