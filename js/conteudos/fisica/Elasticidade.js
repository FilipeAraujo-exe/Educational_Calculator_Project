/**
 * Física 1 · Mecânica: elasticidade dos materiais.
 *   E = (F ÷ A) ÷ (ΔL ÷ L)      G = (F ÷ A) ÷ (Δx ÷ L)      B = −Δp ÷ (ΔV ÷ V)      ν = −(Δd ÷ d) ÷ (ΔL ÷ L)      γ = ρ · g
 */
class Elasticidade extends CalculadoraDeFormulas {
    constructor() {
        const v = CalculadoraDeFormulas.variavel;
        const p = CalculadoraDeFormulas.positiva;
        super({
            id: 'elasticidade',
            area: 'fisica',
            nivel: 1,
            nome: 'Elasticidade (módulo de Young)',
            descricao: 'Tensão e deformação: módulo de Young, módulo de cisalhamento, módulo volumétrico, coeficiente de Poisson e peso específico.',
            dica: 'Use newtons, metros e pascals (Pa). Aço: E ≅ 2 × 10^11 Pa. Tensão = força ÷ área; deformação = variação ÷ tamanho inicial.',
            tipos: [
                {
                    id: 'young',
                    nome: 'Módulo de Young: E = (F ÷ A) ÷ (ΔL ÷ L)',
                    formula: 'E = (F ÷ A) ÷ (ΔL ÷ L)',
                    variaveis: [p('dL', 'ΔL', 'Quanto esticou', 'm', ''), p('F', 'F', 'Força', 'N', '10000'), p('A', 'A', 'Área da seção', 'm²', '1 × 10^-4'), p('L', 'L', 'Comprimento inicial', 'm', '2'), p('E', 'E', 'Módulo de Young', 'Pa', '2 × 10^11')],
                    isolar: {
                        dL: ['{F} · {L} ÷ ({A} · {E})', (x) => (x.F * x.L) / (x.A * x.E)],
                        E: ['({F} ÷ {A}) ÷ ({dL} ÷ {L})', (x) => x.F / x.A / (x.dL / x.L)],
                        F: ['{E} · {A} · {dL} ÷ {L}', (x) => (x.E * x.A * x.dL) / x.L],
                    },
                    notas: ['Aço ≅ 2 × 10¹¹ Pa; alumínio ≅ 7 × 10¹⁰ Pa; osso ≅ 1,5 × 10¹⁰ Pa'],
                    extras({ x, resultado, f }) {
                        resultado.passo(`Tensão: F ÷ A = ${f(x.F / x.A)} Pa; deformação: ΔL ÷ L = ${f(x.dL / x.L)}`);
                    },
                },
                {
                    id: 'cisalhamento',
                    nome: 'Cisalhamento: G = (F ÷ A) ÷ (Δx ÷ L)',
                    formula: 'G = (F ÷ A) ÷ (Δx ÷ L)',
                    variaveis: [p('dx', 'Δx', 'Deslocamento lateral', 'm', ''), p('F', 'F', 'Força paralela à face', 'N', '5000'), p('A', 'A', 'Área da face', 'm²', '0,01'), p('L', 'L', 'Altura do bloco', 'm', '0,1'), p('G', 'G', 'Módulo de cisalhamento', 'Pa', '8 × 10^10')],
                    isolar: {
                        dx: ['{F} · {L} ÷ ({A} · {G})', (x) => (x.F * x.L) / (x.A * x.G)],
                        G: ['({F} ÷ {A}) ÷ ({dx} ÷ {L})', (x) => x.F / x.A / (x.dx / x.L)],
                    },
                },
                {
                    id: 'volumetrico',
                    nome: 'Módulo volumétrico: B = −Δp ÷ (ΔV ÷ V)',
                    formula: 'B = −Δp ÷ (ΔV ÷ V)',
                    variaveis: [v('dV', 'ΔV', 'Variação de volume', 'm³', ''), p('dp', 'Δp', 'Aumento de pressão', 'Pa', '1 × 10^7'), p('V', 'V', 'Volume inicial', 'm³', '1'), p('B', 'B', 'Módulo volumétrico', 'Pa', '2,2 × 10^9')],
                    isolar: {
                        dV: ['−{dp} · {V} ÷ {B}', (x) => (-x.dp * x.V) / x.B],
                        B: ['−{dp} ÷ ({dV} ÷ {V})', (x) => -x.dp / (x.dV / x.V)],
                    },
                    notas: ['Água: B ≅ 2,2 × 10⁹ Pa (quase incompressível)'],
                },
                {
                    id: 'poisson',
                    nome: 'Coeficiente de Poisson: ν = −(Δd ÷ d) ÷ (ΔL ÷ L)',
                    formula: 'ν = −(Δd ÷ d) ÷ (ΔL ÷ L)',
                    variaveis: [v('nu', 'ν', 'Coeficiente de Poisson', '', ''), v('dd', 'Δd', 'Variação do diâmetro', 'm', '−0,000003'), p('d', 'd', 'Diâmetro inicial', 'm', '0,01'), v('dL', 'ΔL', 'Variação do comprimento', 'm', '0,002'), p('L', 'L', 'Comprimento inicial', 'm', '2')],
                    isolar: {
                        nu: ['−({dd} ÷ {d}) ÷ ({dL} ÷ {L})', (x) => -(x.dd / x.d) / (x.dL / x.L)],
                    },
                    notas: ['Esticando, o fio fica mais fino; ν costuma ficar entre 0,2 e 0,5'],
                },
                {
                    id: 'peso-especifico',
                    nome: 'Peso específico: γ = ρ · g',
                    formula: 'γ = ρ · g',
                    variaveis: [p('gama', 'γ', 'Peso específico', 'N/m³', '10000'), p('rho', 'ρ', 'Densidade', 'kg/m³', '1000'), p('g', 'g', 'Gravidade', 'm/s²', '10')],
                    isolar: {
                        gama: ['{rho} · {g}', (x) => x.rho * x.g],
                        rho: ['{gama} ÷ {g}', (x) => x.gama / x.g],
                    },
                },
            ],
        });
    }
}
