/**
 * Física 3 · Eletricidade e Magnetismo: fluxo elétrico e lei de Gauss.
 *   Φ = E · A · cos θ      Φ = q ÷ ε₀      E = σ ÷ (2ε₀)      E = σ ÷ ε₀      E = λ ÷ (2π · ε₀ · r)      E = q ÷ (4π · ε₀ · r²)
 */
class LeiDeGauss extends CalculadoraDeFormulas {
    constructor() {
        const v = CalculadoraDeFormulas.variavel;
        const p = CalculadoraDeFormulas.positiva;
        const { rad } = CalculadoraDeFormulas;
        const eps = () => p('e0', 'ε₀', 'Permissividade do vácuo', 'C²/(N·m²)', '8,85 × 10^-12');
        super({
            id: 'gauss',
            area: 'fisica',
            nivel: 3,
            nome: 'Lei de Gauss e fluxo elétrico',
            descricao: 'Fluxo elétrico, lei de Gauss e campo de plano carregado, superfície de condutor, fio infinito e esfera ou casca esférica.',
            dica: 'ε₀ = 8,85 × 10^-12 C²/(N·m²). σ é carga por área (C/m²) e λ é carga por comprimento (C/m).',
            tipos: [
                {
                    id: 'fluxo',
                    nome: 'Fluxo elétrico: Φ = E · A · cos θ',
                    formula: 'Φ = E · A · cos θ',
                    variaveis: [v('Phi', 'Φ', 'Fluxo elétrico', 'N·m²/C', ''), p('E', 'E', 'Campo elétrico', 'N/C', '500'), p('A', 'A', 'Área', 'm²', '0,2'), v('th', 'θ', 'Ângulo entre o campo e a normal da área', '°', '60')],
                    isolar: {
                        Phi: ['{E} · {A} · cos {th}°', (x) => x.E * x.A * Math.cos(rad(x.th))],
                        E: ['{Phi} ÷ ({A} · cos {th}°)', (x) => x.Phi / (x.A * Math.cos(rad(x.th)))],
                    },
                    notas: ['Campo paralelo à superfície (θ = 90°): fluxo zero', 'O fluxo conta quantas linhas de campo atravessam a área'],
                },
                {
                    id: 'gauss',
                    nome: 'Lei de Gauss: Φ = q(int) ÷ ε₀',
                    formula: 'Φ = q<sub>int</sub> ÷ ε₀',
                    variaveis: [v('Phi', 'Φ', 'Fluxo pela superfície fechada', 'N·m²/C', ''), v('q', 'q(int)', 'Carga dentro da superfície', 'C', '2 × 10^-9'), eps()],
                    isolar: {
                        Phi: ['{q} ÷ {e0}', (x) => x.q / x.e0],
                        q: ['{Phi} · {e0}', (x) => x.Phi * x.e0],
                    },
                    notas: ['Só a carga de dentro importa; a forma da superfície não', 'Carga de fora: fluxo total zero'],
                },
                {
                    id: 'plano',
                    nome: 'Plano infinito: E = σ ÷ (2ε₀)',
                    formula: 'E = σ ÷ (2 · ε₀)',
                    variaveis: [p('E', 'E', 'Campo elétrico', 'N/C', ''), p('s', 'σ', 'Densidade superficial de carga', 'C/m²', '1 × 10^-6'), eps()],
                    isolar: {
                        E: ['{s} ÷ (2 · {e0})', (x) => x.s / (2 * x.e0)],
                        s: ['2 · {e0} · {E}', (x) => 2 * x.e0 * x.E],
                    },
                    notas: ['O campo não depende da distância ao plano', 'Duas placas com cargas opostas (capacitor): E = σ ÷ ε₀ entre elas'],
                },
                {
                    id: 'condutor',
                    nome: 'Superfície de condutor: E = σ ÷ ε₀',
                    formula: 'E = σ ÷ ε₀',
                    variaveis: [p('E', 'E', 'Campo junto à superfície', 'N/C', ''), p('s', 'σ', 'Densidade superficial de carga', 'C/m²', '1 × 10^-6'), eps()],
                    isolar: {
                        E: ['{s} ÷ {e0}', (x) => x.s / x.e0],
                        s: ['{e0} · {E}', (x) => x.e0 * x.E],
                    },
                    notas: ['Dentro de um condutor em equilíbrio, E = 0 (gaiola de Faraday)', 'A carga fica toda na superfície'],
                },
                {
                    id: 'linha',
                    nome: 'Fio infinito: E = λ ÷ (2π · ε₀ · r)',
                    formula: 'E = λ ÷ (2π · ε₀ · r)',
                    variaveis: [p('E', 'E', 'Campo elétrico', 'N/C', ''), p('l', 'λ', 'Densidade linear de carga', 'C/m', '2 × 10^-8'), eps(), p('r', 'r', 'Distância ao fio', 'm', '0,1')],
                    isolar: {
                        E: ['{l} ÷ (2π · {e0} · {r})', (x) => x.l / (2 * Math.PI * x.e0 * x.r)],
                        r: ['{l} ÷ (2π · {e0} · {E})', (x) => x.l / (2 * Math.PI * x.e0 * x.E)],
                        l: ['2π · {e0} · {r} · {E}', (x) => 2 * Math.PI * x.e0 * x.r * x.E],
                    },
                },
                {
                    id: 'esfera',
                    nome: 'Esfera ou casca, fora: E = q ÷ (4π · ε₀ · r²)',
                    formula: 'E = q ÷ (4π · ε₀ · r²) (fora); E = 0 dentro de casca ou condutor',
                    variaveis: [p('E', 'E', 'Campo fora da esfera', 'N/C', ''), p('q', 'q', 'Carga da esfera', 'C', '5 × 10^-9'), eps(), p('r', 'r', 'Distância ao centro', 'm', '0,3')],
                    isolar: {
                        E: ['{q} ÷ (4π · {e0} · {r}²)', (x) => x.q / (4 * Math.PI * x.e0 * x.r ** 2)],
                        q: ['4π · {e0} · {r}² · {E}', (x) => 4 * Math.PI * x.e0 * x.r ** 2 * x.E],
                    },
                    notas: ['Fora, a esfera age como se toda a carga estivesse no centro', 'Esfera isolante maciça, dentro: E = q · r ÷ (4π · ε₀ · R³)'],
                },
            ],
        });
    }
}
