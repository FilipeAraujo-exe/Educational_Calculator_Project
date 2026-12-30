/**
 * Física 2 · Termologia: gases ideais.
 *   P · V = n · R · T (Clapeyron)      P₁ · V₁ ÷ T₁ = P₂ · V₂ ÷ T₂ (lei geral)
 */
class Gases extends CalculadoraDeFormulas {
    constructor() {
        const v = CalculadoraDeFormulas.variavel;
        const p = CalculadoraDeFormulas.positiva;
        super({
            id: 'gases',
            area: 'fisica',
            nivel: 2,
            nome: 'Gases ideais (Clapeyron e lei geral)',
            descricao: 'Equação de Clapeyron (P · V = n · R · T) e lei geral dos gases (P₁ · V₁ ÷ T₁ = P₂ · V₂ ÷ T₂), com a temperatura em kelvin.',
            dica: 'A temperatura precisa estar em kelvin: K = °C + 273. Com P em atm e V em litros, use R = 0,082 atm·L/(mol·K).',
            tipos: [
                {
                    id: 'clapeyron',
                    nome: 'Clapeyron: P · V = n · R · T',
                    formula: 'P · V = n · R · T',
                    variaveis: [
                        p('P', 'P', 'Pressão', 'atm', '2,46'),
                        p('V', 'V', 'Volume', 'L', '10'),
                        p('n', 'n', 'Número de mols', 'mol', '1'),
                        p('R', 'R', 'Constante dos gases', 'atm·L/(mol·K)', '0,082'),
                        p('T', 'T', 'Temperatura', 'K', '300'),
                    ],
                    isolar: {
                        P: ['{n} · {R} · {T} ÷ {V}', (x) => (x.n * x.R * x.T) / x.V],
                        V: ['{n} · {R} · {T} ÷ {P}', (x) => (x.n * x.R * x.T) / x.P],
                        n: ['{P} · {V} ÷ ({R} · {T})', (x) => (x.P * x.V) / (x.R * x.T)],
                        T: ['{P} · {V} ÷ ({n} · {R})', (x) => (x.P * x.V) / (x.n * x.R)],
                    },
                    notas: ['R = 0,082 atm·L/(mol·K) = 8,31 J/(mol·K) (com P em Pa e V em m³)', 'Nas CNTP (0 °C e 1 atm), 1 mol de gás ocupa 22,4 L'],
                },
                {
                    id: 'geral',
                    nome: 'Lei geral: P₁ · V₁ ÷ T₁ = P₂ · V₂ ÷ T₂',
                    formula: 'P₁ · V₁ ÷ T₁ = P₂ · V₂ ÷ T₂',
                    variaveis: [
                        p('P2', 'P₂', 'Pressão final', 'atm', '2'),
                        p('V2', 'V₂', 'Volume final', 'L', '4'),
                        p('T2', 'T₂', 'Temperatura final', 'K', '400'),
                        p('P1', 'P₁', 'Pressão inicial', 'atm', '1'),
                        p('V1', 'V₁', 'Volume inicial', 'L', '6'),
                        p('T1', 'T₁', 'Temperatura inicial', 'K', '300'),
                    ],
                    isolar: {
                        P2: ['{P1} · {V1} · {T2} ÷ ({T1} · {V2})', (x) => (x.P1 * x.V1 * x.T2) / (x.T1 * x.V2)],
                        V2: ['{P1} · {V1} · {T2} ÷ ({T1} · {P2})', (x) => (x.P1 * x.V1 * x.T2) / (x.T1 * x.P2)],
                        T2: ['{P2} · {V2} · {T1} ÷ ({P1} · {V1})', (x) => (x.P2 * x.V2 * x.T1) / (x.P1 * x.V1)],
                        P1: ['{P2} · {V2} · {T1} ÷ ({T2} · {V1})', (x) => (x.P2 * x.V2 * x.T1) / (x.T2 * x.V1)],
                        V1: ['{P2} · {V2} · {T1} ÷ ({T2} · {P1})', (x) => (x.P2 * x.V2 * x.T1) / (x.T2 * x.P1)],
                        T1: ['{P1} · {V1} · {T2} ÷ ({P2} · {V2})', (x) => (x.P1 * x.V1 * x.T2) / (x.P2 * x.V2)],
                    },
                    notas: ['Isotérmica (T igual): P₁ · V₁ = P₂ · V₂', 'Isobárica (P igual): V₁ ÷ T₁ = V₂ ÷ T₂', 'Isocórica (V igual): P₁ ÷ T₁ = P₂ ÷ T₂'],
                },
                {
                    id: 'isotermico',
                    nome: 'Trabalho isotérmico: W = n · R · T · ln(V₂ ÷ V₁)',
                    formula: 'W = n · R · T · ln(V₂ ÷ V₁)',
                    variaveis: [CalculadoraDeFormulas.variavel('W', 'W', 'Trabalho do gás', 'J', ''), p('n', 'n', 'Número de mols', 'mol', '1'), p('R', 'R', 'Constante dos gases', 'J/(mol·K)', '8,31'), p('T', 'T', 'Temperatura', 'K', '300'), p('V1', 'V₁', 'Volume inicial', 'L', '10'), p('V2', 'V₂', 'Volume final', 'L', '20')],
                    isolar: {
                        W: ['{n} · {R} · {T} · ln({V2} ÷ {V1})', (x) => x.n * x.R * x.T * Math.log(x.V2 / x.V1)],
                    },
                    notas: ['Temperatura constante: ΔU = 0, então Q = W', 'V₁ e V₂ podem estar em qualquer unidade igual (só a razão importa)'],
                },
                {
                    id: 'adiabatico',
                    nome: 'Adiabático: P₁ · V₁^γ = P₂ · V₂^γ',
                    formula: 'P₁ · V₁<sup>γ</sup> = P₂ · V₂<sup>γ</sup>',
                    variaveis: [p('P2', 'P₂', 'Pressão final', 'atm', ''), p('P1', 'P₁', 'Pressão inicial', 'atm', '1'), p('V1', 'V₁', 'Volume inicial', 'L', '10'), p('V2', 'V₂', 'Volume final', 'L', '5'), p('g', 'γ', 'Expoente adiabático (cₚ ÷ cᵥ)', '', '1,4')],
                    isolar: {
                        P2: ['{P1} · ({V1} ÷ {V2})<sup>{g}</sup>', (x) => x.P1 * (x.V1 / x.V2) ** x.g],
                        P1: ['{P2} · ({V2} ÷ {V1})<sup>{g}</sup>', (x) => x.P2 * (x.V2 / x.V1) ** x.g],
                    },
                    notas: ['Sem troca de calor: Q = 0, então W = −ΔU', 'γ = 5/3 ≅ 1,67 (monoatômico); 7/5 = 1,4 (diatômico, como o ar)'],
                },
                {
                    id: 'energia-interna',
                    nome: 'Energia interna (gás monoatômico): U = 3 · n · R · T ÷ 2',
                    formula: 'U = 3 · n · R · T ÷ 2',
                    variaveis: [p('U', 'U', 'Energia interna', 'J', '3739,5'), p('n', 'n', 'Número de mols', 'mol', '1'), p('R', 'R', 'Constante dos gases', 'J/(mol·K)', '8,31'), p('T', 'T', 'Temperatura', 'K', '300')],
                    isolar: {
                        U: ['3 · {n} · {R} · {T} ÷ 2', (x) => (3 * x.n * x.R * x.T) / 2],
                        T: ['2 · {U} ÷ (3 · {n} · {R})', (x) => (2 * x.U) / (3 * x.n * x.R)],
                        n: ['2 · {U} ÷ (3 · {R} · {T})', (x) => (2 * x.U) / (3 * x.R * x.T)],
                    },
                    notas: ['Diatômico: U = 5 · n · R · T ÷ 2', 'cₚ − cᵥ = R (calores específicos molares do gás ideal)'],
                },
                {
                    id: 'mayer',
                    nome: 'Relação de Mayer e γ: cₚ − cᵥ = R; γ = cₚ ÷ cᵥ',
                    formula: 'cₚ = cᵥ + R; γ = cₚ ÷ cᵥ',
                    variaveis: [p('cp', 'cₚ', 'Calor específico molar a pressão constante', 'J/(mol·K)', ''), p('cv', 'cᵥ', 'Calor específico molar a volume constante', 'J/(mol·K)', '12,465'), p('R', 'R', 'Constante dos gases', 'J/(mol·K)', '8,31')],
                    isolar: {
                        cp: ['{cv} + {R}', (x) => x.cv + x.R],
                        cv: ['{cp} − {R}', (x) => x.cp - x.R],
                    },
                    notas: ['Monoatômico: cᵥ = 3R/2, cₚ = 5R/2, γ = 5/3 ≅ 1,67', 'Diatômico: cᵥ = 5R/2, cₚ = 7R/2, γ = 7/5 = 1,4'],
                    extras({ x, resultado, f }) {
                        resultado.passo(`Coeficiente de Poisson do gás: γ = cₚ ÷ cᵥ = ${f(x.cp / x.cv)}`);
                    },
                },
                {
                    id: 'adiabatico-temperatura',
                    nome: 'Adiabático com temperatura: T₁ · V₁^(γ−1) = T₂ · V₂^(γ−1)',
                    formula: 'T₁ · V₁<sup>γ−1</sup> = T₂ · V₂<sup>γ−1</sup>',
                    variaveis: [p('T2', 'T₂', 'Temperatura final', 'K', ''), p('T1', 'T₁', 'Temperatura inicial', 'K', '300'), p('V1', 'V₁', 'Volume inicial', 'L', '10'), p('V2', 'V₂', 'Volume final', 'L', '5'), p('g', 'γ', 'Coeficiente γ = cₚ ÷ cᵥ', '', '1,4')],
                    isolar: {
                        T2: ['{T1} · ({V1} ÷ {V2})<sup>{g} − 1</sup>', (x) => x.T1 * (x.V1 / x.V2) ** (x.g - 1)],
                        T1: ['{T2} · ({V2} ÷ {V1})<sup>{g} − 1</sup>', (x) => x.T2 * (x.V2 / x.V1) ** (x.g - 1)],
                        V2: ['{V1} · ({T1} ÷ {T2})<sup>1 ÷ ({g} − 1)</sup>', (x) => x.V1 * (x.T1 / x.T2) ** (1 / (x.g - 1))],
                    },
                    notas: ['Comprimir de repente esquenta o gás (bomba de bicicleta)', 'Na adiabática Q = 0'],
                },
                {
                    id: 'equiparticao',
                    nome: 'Equipartição: U = f · n · R · T ÷ 2',
                    formula: 'E<sub>int</sub> = f · n · R · T ÷ 2',
                    variaveis: [p('U', 'U', 'Energia interna', 'J', ''), p('gl', 'f', 'Graus de liberdade (3 mono, 5 di, 6 poli)', '', '5'), p('n', 'n', 'Quantidade de matéria', 'mol', '2'), p('R', 'R', 'Constante dos gases', 'J/(mol·K)', '8,31'), p('T', 'T', 'Temperatura', 'K', '300')],
                    isolar: {
                        U: ['{gl} · {n} · {R} · {T} ÷ 2', (x) => (x.gl * x.n * x.R * x.T) / 2],
                        T: ['2 · {U} ÷ ({gl} · {n} · {R})', (x) => (2 * x.U) / (x.gl * x.n * x.R)],
                    },
                    notas: ['Cada grau de liberdade recebe k · T ÷ 2 por molécula', 'cᵥ = f · R ÷ 2'],
                    extras({ x, resultado, f }) {
                        resultado.passo(`cᵥ = f · R ÷ 2 = ${f((x.gl * x.R) / 2)} J/(mol·K); cₚ = cᵥ + R = ${f((x.gl * x.R) / 2 + x.R)} J/(mol·K); γ = ${f((x.gl + 2) / x.gl)}`);
                    },
                },
            ],
        });
    }
}
