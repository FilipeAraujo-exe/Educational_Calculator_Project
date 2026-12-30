/**
 * Física 1 · Mecânica: cinemática e energia da rotação.
 *   ω = ω₀ + α · t      Δθ = ω₀ · t + α · t² ÷ 2      ω² = ω₀² + 2 · α · Δθ
 *   v = ω · r      aₜ = α · r      K = I · ω² ÷ 2      L = I · ω      I₁ · ω₁ = I₂ · ω₂      P = τ · ω
 */
class Rotacao extends CalculadoraDeFormulas {
    constructor() {
        const v = CalculadoraDeFormulas.variavel;
        const p = CalculadoraDeFormulas.positiva;
        super({
            id: 'rotacao',
            area: 'fisica',
            nivel: 1,
            nome: 'Rotação (MCUV, energia e momento angular)',
            descricao: 'Movimento circular com aceleração angular, relação entre grandezas angulares e lineares, energia cinética de rotação e conservação do momento angular.',
            dica: 'Ângulos em radianos (1 volta = 2π rad), ω em rad/s e α em rad/s². De rpm para rad/s: multiplique por 2π ÷ 60.',
            tipos: [
                {
                    id: 'velocidade',
                    nome: 'Velocidade angular: ω = ω₀ + α · t',
                    formula: 'ω = ω₀ + α · t',
                    variaveis: [v('w', 'ω', 'Velocidade angular final', 'rad/s', '14'), v('w0', 'ω₀', 'Velocidade angular inicial', 'rad/s', '2'), v('a', 'α', 'Aceleração angular', 'rad/s²', '3'), p('t', 't', 'Tempo', 's', '4')],
                    isolar: {
                        w: ['{w0} + {a} · {t}', (x) => x.w0 + x.a * x.t],
                        a: ['({w} − {w0}) ÷ {t}', (x) => (x.w - x.w0) / x.t],
                        t: ['({w} − {w0}) ÷ {a}', (x) => (x.w - x.w0) / x.a],
                        w0: ['{w} − {a} · {t}', (x) => x.w - x.a * x.t],
                    },
                    notas: ['São as mesmas fórmulas do MRUV, trocando s por θ, v por ω e a por α'],
                },
                {
                    id: 'posicao',
                    nome: 'Ângulo girado: Δθ = ω₀ · t + α · t² ÷ 2',
                    formula: 'Δθ = ω₀ · t + α · t² ÷ 2',
                    variaveis: [v('dth', 'Δθ', 'Ângulo girado', 'rad', '32'), v('w0', 'ω₀', 'Velocidade angular inicial', 'rad/s', '2'), v('a', 'α', 'Aceleração angular', 'rad/s²', '3'), p('t', 't', 'Tempo', 's', '4')],
                    isolar: {
                        dth: ['{w0} · {t} + {a} · {t}² ÷ 2', (x) => x.w0 * x.t + (x.a * x.t ** 2) / 2],
                        a: ['2 · ({dth} − {w0} · {t}) ÷ {t}²', (x) => (2 * (x.dth - x.w0 * x.t)) / x.t ** 2],
                        w0: ['({dth} − {a} · {t}² ÷ 2) ÷ {t}', (x) => (x.dth - (x.a * x.t ** 2) / 2) / x.t],
                    },
                    extras({ x, resultado, f }) {
                        resultado.passo(`Em voltas: Δθ ÷ 2π = ${f(x.dth / (2 * Math.PI))} voltas`);
                    },
                },
                {
                    id: 'torricelli',
                    nome: 'Torricelli angular: ω² = ω₀² + 2 · α · Δθ',
                    formula: 'ω² = ω₀² + 2 · α · Δθ',
                    variaveis: [v('w', 'ω', 'Velocidade angular final', 'rad/s', '8'), v('w0', 'ω₀', 'Velocidade angular inicial', 'rad/s', '4'), v('a', 'α', 'Aceleração angular', 'rad/s²', '2'), v('dth', 'Δθ', 'Ângulo girado', 'rad', '12')],
                    isolar: {
                        w: ['√({w0}² + 2 · {a} · {dth})', (x) => Math.sqrt(x.w0 ** 2 + 2 * x.a * x.dth)],
                        a: ['({w}² − {w0}²) ÷ (2 · {dth})', (x) => (x.w ** 2 - x.w0 ** 2) / (2 * x.dth)],
                        dth: ['({w}² − {w0}²) ÷ (2 · {a})', (x) => (x.w ** 2 - x.w0 ** 2) / (2 * x.a)],
                    },
                },
                {
                    id: 'tangencial',
                    nome: 'Angular e linear: aₜ = α · r (e v = ω · r, s = θ · r)',
                    formula: 'aₜ = α · r',
                    variaveis: [v('at', 'aₜ', 'Aceleração tangencial', 'm/s²', '1,5'), v('a', 'α', 'Aceleração angular', 'rad/s²', '3'), p('r', 'r', 'Raio', 'm', '0,5')],
                    isolar: {
                        at: ['{a} · {r}', (x) => x.a * x.r],
                        a: ['{at} ÷ {r}', (x) => x.at / x.r],
                    },
                    notas: ['s = θ · r (arco); v = ω · r; a꜀ = ω² · r'],
                },
                {
                    id: 'energia',
                    nome: 'Energia cinética de rotação: K = I · ω² ÷ 2',
                    formula: 'K = I · ω² ÷ 2',
                    variaveis: [p('K', 'K', 'Energia cinética de rotação', 'J', '25'), p('I', 'I', 'Momento de inércia', 'kg·m²', '2'), p('w', 'ω', 'Velocidade angular', 'rad/s', '5')],
                    isolar: {
                        K: ['{I} · {w}² ÷ 2', (x) => (x.I * x.w ** 2) / 2],
                        w: ['√(2 · {K} ÷ {I})', (x) => Math.sqrt((2 * x.K) / x.I)],
                        I: ['2 · {K} ÷ {w}²', (x) => (2 * x.K) / x.w ** 2],
                    },
                    notas: ['Momento de inércia: I = Σ m · r² (veja a calculadora de Torque)'],
                },
                {
                    id: 'momento',
                    nome: 'Momento angular: L = I · ω',
                    formula: 'L = I · ω',
                    variaveis: [v('L', 'L', 'Momento angular', 'kg·m²/s', '10'), p('I', 'I', 'Momento de inércia', 'kg·m²', '2'), v('w', 'ω', 'Velocidade angular', 'rad/s', '5')],
                    isolar: {
                        L: ['{I} · {w}', (x) => x.I * x.w],
                        w: ['{L} ÷ {I}', (x) => x.L / x.I],
                        I: ['{L} ÷ {w}', (x) => x.L / x.w],
                    },
                    notas: ['Para uma partícula: L = r · p · sen θ = m · v · r (no círculo)'],
                },
                {
                    id: 'conservacao',
                    nome: 'Conservação do momento angular: I₁ · ω₁ = I₂ · ω₂',
                    formula: 'I₁ · ω₁ = I₂ · ω₂',
                    variaveis: [v('w2', 'ω₂', 'Velocidade angular final', 'rad/s', '6'), p('I1', 'I₁', 'Momento de inércia inicial', 'kg·m²', '3'), v('w1', 'ω₁', 'Velocidade angular inicial', 'rad/s', '2'), p('I2', 'I₂', 'Momento de inércia final', 'kg·m²', '1')],
                    isolar: {
                        w2: ['{I1} · {w1} ÷ {I2}', (x) => (x.I1 * x.w1) / x.I2],
                        I2: ['{I1} · {w1} ÷ {w2}', (x) => (x.I1 * x.w1) / x.w2],
                        w1: ['{I2} · {w2} ÷ {I1}', (x) => (x.I2 * x.w2) / x.I1],
                        I1: ['{I2} · {w2} ÷ {w1}', (x) => (x.I2 * x.w2) / x.w1],
                    },
                    notas: ['Sem torque externo, L não muda: a patinadora que fecha os braços (I menor) gira mais rápido'],
                },
                {
                    id: 'potencia',
                    nome: 'Potência na rotação: P = τ · ω',
                    formula: 'P = τ · ω',
                    variaveis: [v('P', 'P', 'Potência', 'W', '300'), v('tau', 'τ', 'Torque', 'N·m', '50'), v('w', 'ω', 'Velocidade angular', 'rad/s', '6')],
                    isolar: {
                        P: ['{tau} · {w}', (x) => x.tau * x.w],
                        tau: ['{P} ÷ {w}', (x) => x.P / x.w],
                        w: ['{P} ÷ {tau}', (x) => x.P / x.tau],
                    },
                    notas: ['Trabalho na rotação: W = τ · Δθ'],
                },
            ],
        });
    }
}
