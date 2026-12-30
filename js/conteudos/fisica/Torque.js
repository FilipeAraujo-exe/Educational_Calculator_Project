/**
 * Física 1 · Mecânica: torque, momento de inércia, rolagem e equilíbrio.
 *   τ = r · F · sen θ      τ = I · α      F₁ · d₁ = F₂ · d₂      I = c · M · R²      I = I꜀ₘ + M · h²
 *   K = (c + 1) · M · v² ÷ 2 (rolagem)      Ω = M · g · r ÷ (I · ω) (precessão)
 */
class Torque extends CalculadoraDeFormulas {
    constructor() {
        const v = CalculadoraDeFormulas.variavel;
        const p = CalculadoraDeFormulas.positiva;
        const { rad } = CalculadoraDeFormulas;
        const formas = 'c: anel fino = 1; disco ou cilindro = 1/2; esfera maciça = 2/5; casca esférica = 2/3; barra pelo centro (com L no lugar de R) = 1/12';
        super({
            id: 'torque',
            area: 'fisica',
            nivel: 1,
            nome: 'Torque, momento de inércia e equilíbrio',
            descricao: 'Torque de uma força, 2ª lei da rotação (τ = I · α), alavancas e equilíbrio, momento de inércia, teorema dos eixos paralelos, rolagem e precessão.',
            dica: 'Distâncias em metros e forças em newtons: o torque sai em N·m. θ é o ângulo entre a força e a barra.',
            tipos: [
                {
                    id: 'torque',
                    nome: 'Torque: τ = r · F · sen θ',
                    formula: 'τ = r · F · sen θ',
                    variaveis: [v('tau', 'τ', 'Torque (momento da força)', 'N·m', '10'), p('r', 'r', 'Distância até o eixo', 'm', '0,5'), p('F', 'F', 'Força', 'N', '20'), v('th', 'θ', 'Ângulo entre a força e a barra', '°', '90')],
                    isolar: {
                        tau: ['{r} · {F} · sen {th}°', (x) => x.r * x.F * Math.sin(rad(x.th))],
                        F: ['{tau} ÷ ({r} · sen {th}°)', (x) => x.tau / (x.r * Math.sin(rad(x.th)))],
                        r: ['{tau} ÷ ({F} · sen {th}°)', (x) => x.tau / (x.F * Math.sin(rad(x.th)))],
                    },
                    notas: ['Força perpendicular (θ = 90°): τ = r · F', 'Por isso a maçaneta fica longe da dobradiça'],
                },
                {
                    id: 'segunda',
                    nome: '2ª lei da rotação: τ = I · α',
                    formula: 'τ = I · α',
                    variaveis: [v('tau', 'τ', 'Torque resultante', 'N·m', '12'), p('I', 'I', 'Momento de inércia', 'kg·m²', '4'), v('a', 'α', 'Aceleração angular', 'rad/s²', '3')],
                    isolar: {
                        tau: ['{I} · {a}', (x) => x.I * x.a],
                        a: ['{tau} ÷ {I}', (x) => x.tau / x.I],
                        I: ['{tau} ÷ {a}', (x) => x.tau / x.a],
                    },
                    notas: ['Também vale τ = ΔL ÷ Δt'],
                },
                {
                    id: 'alavanca',
                    nome: 'Equilíbrio (alavanca, gangorra): F₁ · d₁ = F₂ · d₂',
                    formula: 'F₁ · d₁ = F₂ · d₂',
                    variaveis: [p('F2', 'F₂', 'Força 2', 'N', '200'), p('F1', 'F₁', 'Força 1', 'N', '400'), p('d1', 'd₁', 'Distância da força 1 ao apoio', 'm', '1'), p('d2', 'd₂', 'Distância da força 2 ao apoio', 'm', '2')],
                    isolar: {
                        F2: ['{F1} · {d1} ÷ {d2}', (x) => (x.F1 * x.d1) / x.d2],
                        d2: ['{F1} · {d1} ÷ {F2}', (x) => (x.F1 * x.d1) / x.F2],
                        F1: ['{F2} · {d2} ÷ {d1}', (x) => (x.F2 * x.d2) / x.d1],
                        d1: ['{F2} · {d2} ÷ {F1}', (x) => (x.F2 * x.d2) / x.F1],
                    },
                    notas: ['Equilíbrio: soma das forças = 0 e soma dos torques = 0', 'Centro de gravidade: onde se pode considerar todo o peso'],
                },
                {
                    id: 'inercia',
                    nome: 'Momento de inércia: I = c · M · R²',
                    formula: 'I = c · M · R²',
                    variaveis: [p('I', 'I', 'Momento de inércia', 'kg·m²', '1'), p('c', 'c', 'Fator da forma (veja abaixo)', '', '0,5'), p('M', 'M', 'Massa', 'kg', '2'), p('R', 'R', 'Raio', 'm', '1')],
                    isolar: {
                        I: ['{c} · {M} · {R}²', (x) => x.c * x.M * x.R ** 2],
                        M: ['{I} ÷ ({c} · {R}²)', (x) => x.I / (x.c * x.R ** 2)],
                        R: ['√({I} ÷ ({c} · {M}))', (x) => Math.sqrt(x.I / (x.c * x.M))],
                    },
                    notas: [formas, 'Partículas: I = Σ m · r²'],
                },
                {
                    id: 'eixos',
                    nome: 'Eixos paralelos: I = I꜀ₘ + M · h²',
                    formula: 'I = I꜀ₘ + M · h²',
                    variaveis: [p('I', 'I', 'Momento de inércia no eixo novo', 'kg·m²', '3'), p('Icm', 'I꜀ₘ', 'Momento de inércia pelo centro de massa', 'kg·m²', '1'), p('M', 'M', 'Massa', 'kg', '2'), p('h', 'h', 'Distância entre os eixos', 'm', '1')],
                    isolar: {
                        I: ['{Icm} + {M} · {h}²', (x) => x.Icm + x.M * x.h ** 2],
                        Icm: ['{I} − {M} · {h}²', (x) => x.I - x.M * x.h ** 2],
                        h: ['√(({I} − {Icm}) ÷ {M})', (x) => Math.sqrt((x.I - x.Icm) / x.M)],
                    },
                },
                {
                    id: 'rolagem',
                    nome: 'Rolagem sem deslizar: K = (c + 1) · M · v² ÷ 2',
                    formula: 'K = I꜀ₘ · ω² ÷ 2 + M · v² ÷ 2 = (c + 1) · M · v² ÷ 2',
                    variaveis: [p('K', 'K', 'Energia cinética total', 'J', ''), p('c', 'c', 'Fator da forma (I꜀ₘ = c · M · R²)', '', '0,5'), p('M', 'M', 'Massa', 'kg', '4'), p('v', 'v', 'Velocidade do centro', 'm/s', '3')],
                    isolar: {
                        K: ['({c} + 1) · {M} · {v}² ÷ 2', (x) => ((x.c + 1) * x.M * x.v ** 2) / 2],
                        v: ['√(2 · {K} ÷ (({c} + 1) · {M}))', (x) => Math.sqrt((2 * x.K) / ((x.c + 1) * x.M))],
                    },
                    notas: ['Rolando sem deslizar: v꜀ₘ = ω · R e a꜀ₘ = α · R', 'Descendo uma rampa de altura h: v = √(2 · g · h ÷ (1 + c))', formas],
                },
                {
                    id: 'precessao',
                    nome: 'Precessão do pião: Ω = M · g · r ÷ (I · ω)',
                    formula: 'Ω = M · g · r ÷ (I · ω)',
                    variaveis: [p('Om', 'Ω', 'Velocidade angular de precessão', 'rad/s', ''), p('M', 'M', 'Massa', 'kg', '0,5'), p('g', 'g', 'Gravidade', 'm/s²', '10'), p('r', 'r', 'Distância do apoio ao centro de massa', 'm', '0,04'), p('I', 'I', 'Momento de inércia', 'kg·m²', '0,0005'), p('w', 'ω', 'Velocidade angular do pião', 'rad/s', '100')],
                    isolar: {
                        Om: ['{M} · {g} · {r} ÷ ({I} · {w})', (x) => (x.M * x.g * x.r) / (x.I * x.w)],
                    },
                    notas: ['Quanto mais rápido o pião gira, mais devagar ele precessiona'],
                },
            ],
        });
    }
}
