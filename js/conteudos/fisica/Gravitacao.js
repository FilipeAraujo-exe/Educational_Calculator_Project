/**
 * Física 1 · Mecânica: gravitação universal.
 *   F = G · m₁ · m₂ ÷ r²      g = G · M ÷ r²      v = √(G · M ÷ r)      vₑ = √(2 · G · M ÷ R)
 *   T² = 4π² · r³ ÷ (G · M)      U = −G · M · m ÷ r      E = −G · M · m ÷ (2r)
 */
class Gravitacao extends CalculadoraDeFormulas {
    constructor() {
        const v = CalculadoraDeFormulas.variavel;
        const p = CalculadoraDeFormulas.positiva;
        const G = () => p('G', 'G', 'Constante gravitacional', 'N·m²/kg²', '6,67 × 10^-11');
        const terra = () => p('M', 'M', 'Massa do planeta', 'kg', '5,97 × 10^24');
        const notas = ['G = 6,67 × 10⁻¹¹ N·m²/kg²', 'Terra: M = 5,97 × 10²⁴ kg; R = 6,37 × 10⁶ m', 'r é medido do centro do planeta (raio + altura)'];
        super({
            id: 'gravitacao',
            area: 'fisica',
            nivel: 1,
            nome: 'Gravitação universal',
            descricao: 'Lei da gravitação de Newton, gravidade de um planeta, velocidade orbital e de escape, 3ª lei de Kepler e energia potencial gravitacional.',
            dica: 'Use o Sistema Internacional (kg, m, s). Os valores de exemplo são os da Terra. Escreva números grandes como 5,97 × 10^24.',
            tipos: [
                {
                    id: 'lei',
                    nome: 'Lei da gravitação: F = G · m₁ · m₂ ÷ r²',
                    formula: 'F = G · m₁ · m₂ ÷ r²',
                    variaveis: [p('F', 'F', 'Força gravitacional', 'N', ''), G(), p('m1', 'm₁', 'Massa 1', 'kg', '5,97 × 10^24'), p('m2', 'm₂', 'Massa 2', 'kg', '7,35 × 10^22'), p('r', 'r', 'Distância entre os centros', 'm', '3,84 × 10^8')],
                    isolar: {
                        F: ['{G} · {m1} · {m2} ÷ {r}²', (x) => (x.G * x.m1 * x.m2) / x.r ** 2],
                        r: ['√({G} · {m1} · {m2} ÷ {F})', (x) => Math.sqrt((x.G * x.m1 * x.m2) / x.F)],
                        m2: ['{F} · {r}² ÷ ({G} · {m1})', (x) => (x.F * x.r ** 2) / (x.G * x.m1)],
                    },
                    notas: ['Exemplo: Terra e Lua', 'Distância 2 vezes maior: força 4 vezes menor'],
                },
                {
                    id: 'gravidade',
                    nome: 'Gravidade de um planeta: g = G · M ÷ r²',
                    formula: 'g = G · M ÷ r²',
                    variaveis: [p('g', 'g', 'Aceleração da gravidade', 'm/s²', ''), G(), terra(), p('r', 'r', 'Distância ao centro', 'm', '6,37 × 10^6')],
                    isolar: {
                        g: ['{G} · {M} ÷ {r}²', (x) => (x.G * x.M) / x.r ** 2],
                        M: ['{g} · {r}² ÷ {G}', (x) => (x.g * x.r ** 2) / x.G],
                        r: ['√({G} · {M} ÷ {g})', (x) => Math.sqrt((x.G * x.M) / x.g)],
                    },
                    notas,
                },
                {
                    id: 'orbital',
                    nome: 'Velocidade orbital: v = √(G · M ÷ r)',
                    formula: 'v = √(G · M ÷ r)',
                    variaveis: [p('v', 'v', 'Velocidade em órbita circular', 'm/s', ''), G(), terra(), p('r', 'r', 'Raio da órbita', 'm', '6,77 × 10^6')],
                    isolar: {
                        v: ['√({G} · {M} ÷ {r})', (x) => Math.sqrt((x.G * x.M) / x.r)],
                        r: ['{G} · {M} ÷ {v}²', (x) => (x.G * x.M) / x.v ** 2],
                    },
                    notas: ['Exemplo: Estação Espacial, a 400 km de altura (r = 6.370 + 400 km)', 'Perto da superfície: v = √(g · R)'],
                    extras({ x, resultado, f }) {
                        resultado.passo(`Período da órbita: T = 2π · r ÷ v ≅ ${f((2 * Math.PI * x.r) / x.v)} s ≅ ${f((2 * Math.PI * x.r) / x.v / 60)} min`);
                    },
                },
                {
                    id: 'escape',
                    nome: 'Velocidade de escape: vₑ = √(2 · G · M ÷ R)',
                    formula: 'vₑ = √(2 · G · M ÷ R)',
                    variaveis: [p('ve', 'vₑ', 'Velocidade de escape', 'm/s', ''), G(), terra(), p('R', 'R', 'Raio do planeta', 'm', '6,37 × 10^6')],
                    isolar: {
                        ve: ['√(2 · {G} · {M} ÷ {R})', (x) => Math.sqrt((2 * x.G * x.M) / x.R)],
                        M: ['{ve}² · {R} ÷ (2 · {G})', (x) => (x.ve ** 2 * x.R) / (2 * x.G)],
                    },
                    notas: ['Terra: vₑ ≅ 11,2 km/s', 'Também vale vₑ = √(2 · g · R)'],
                    extras({ x, resultado, f }) {
                        resultado.passo(`Em km/s: ${f(x.ve / 1000)} km/s`);
                    },
                },
                {
                    id: 'kepler',
                    nome: '3ª lei de Kepler: T² = 4π² · r³ ÷ (G · M)',
                    formula: 'T² = 4π² · r³ ÷ (G · M)',
                    variaveis: [p('T', 'T', 'Período da órbita', 's', ''), p('r', 'r', 'Raio médio da órbita', 'm', '1,496 × 10^11'), G(), p('M', 'M', 'Massa do corpo central', 'kg', '1,99 × 10^30')],
                    isolar: {
                        T: ['√(4π² · {r}³ ÷ ({G} · {M}))', (x) => Math.sqrt((4 * Math.PI ** 2 * x.r ** 3) / (x.G * x.M))],
                        r: ['∛({G} · {M} · {T}² ÷ 4π²)', (x) => Math.cbrt((x.G * x.M * x.T ** 2) / (4 * Math.PI ** 2))],
                        M: ['4π² · {r}³ ÷ ({G} · {T}²)', (x) => (4 * Math.PI ** 2 * x.r ** 3) / (x.G * x.T ** 2)],
                    },
                    notas: ['Exemplo: Terra em volta do Sol', '1ª lei: órbitas elípticas; 2ª: áreas iguais em tempos iguais; 3ª: T² ∝ r³'],
                    extras({ x, resultado, f }) {
                        resultado.passo(`Em dias: ${f(x.T / 86400)} dias`);
                    },
                },
                {
                    id: 'potencial',
                    nome: 'Energia potencial gravitacional: U = −G · M · m ÷ r',
                    formula: 'U = −G · M · m ÷ r',
                    variaveis: [v('U', 'U', 'Energia potencial', 'J', ''), G(), terra(), p('m', 'm', 'Massa do corpo', 'kg', '1000'), p('r', 'r', 'Distância ao centro', 'm', '6,77 × 10^6')],
                    isolar: {
                        U: ['−{G} · {M} · {m} ÷ {r}', (x) => (-x.G * x.M * x.m) / x.r],
                    },
                    notas: ['U é negativa e vale zero no infinito', 'Energia total numa órbita circular: E = −G · M · m ÷ (2r)', 'Potencial gravitacional: V = −G · M ÷ r'],
                    extras({ x, resultado, f }) {
                        resultado.passo(`Energia total em órbita circular nesse raio: E = U ÷ 2 = ${f(x.U / 2)} J`);
                    },
                },
            ],
        });
    }
}
