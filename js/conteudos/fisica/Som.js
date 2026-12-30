/**
 * Física 4 · Óptica e Ondas: acústica (som).
 *   β = 10 · log(I ÷ I₀)      I = P ÷ (4π · r²)      f′ = f · (v + vₒ) ÷ (v − v_f)
 *   fₙ = n · v ÷ (2L) (tubo aberto)      fₙ = n · v ÷ (4L) (tubo fechado)      sen θ = v ÷ v_obj      v = √(B ÷ ρ)
 */
class Som extends CalculadoraDeFormulas {
    constructor() {
        const v = CalculadoraDeFormulas.variavel;
        const p = CalculadoraDeFormulas.positiva;
        const { graus } = CalculadoraDeFormulas;
        const somNoAr = () => p('v', 'v', 'Velocidade do som', 'm/s', '340');
        const harmonicos = (div) => ({ x, resultado, f }) => {
            resultado.passo(`Comprimento de onda: λ = v ÷ f = ${f(x.v / x.f)} m (o ${f(x.n)}º harmônico tem ${div === 2 ? '' : 'só '}${div === 2 ? 'todos os harmônicos' : 'harmônicos ímpares'})`, null);
        };
        super({
            id: 'som',
            area: 'fisica',
            nivel: 2,
            nome: 'Som (decibéis, Doppler e tubos)',
            descricao: 'Nível sonoro em decibéis, intensidade do som, efeito Doppler, frequências de tubos abertos e fechados, cone de Mach e velocidade do som.',
            dica: 'Som no ar ≅ 340 m/s. No Doppler, as velocidades são positivas quando um se aproxima do outro.',
            tipos: [
                {
                    id: 'nivel',
                    nome: 'Nível sonoro: β = 10 · log(I ÷ I₀)',
                    formula: 'β = 10 · log(I ÷ I₀), com I₀ = 10⁻¹² W/m²',
                    variaveis: [v('beta', 'β', 'Nível sonoro', 'dB', '60'), p('I', 'I', 'Intensidade', 'W/m²', '1 × 10^-6')],
                    isolar: {
                        beta: ['10 · log({I} ÷ 10<sup>−12</sup>)', (x) => 10 * Math.log10(x.I / 1e-12)],
                        I: ['10<sup>−12</sup> · 10<sup>{beta} ÷ 10</sup>', (x) => 1e-12 * 10 ** (x.beta / 10)],
                    },
                    notas: ['Conversa ≅ 60 dB; trânsito ≅ 80 dB; a partir de 85 dB faz mal ao ouvido', '+10 dB = intensidade 10 vezes maior'],
                },
                {
                    id: 'intensidade',
                    nome: 'Intensidade: I = P ÷ (4π · r²)',
                    formula: 'I = P ÷ (4π · r²)',
                    variaveis: [p('I', 'I', 'Intensidade', 'W/m²', ''), p('P', 'P', 'Potência da fonte', 'W', '1'), p('r', 'r', 'Distância até a fonte', 'm', '10')],
                    isolar: {
                        I: ['{P} ÷ (4π · {r}²)', (x) => x.P / (4 * Math.PI * x.r ** 2)],
                        P: ['{I} · 4π · {r}²', (x) => x.I * 4 * Math.PI * x.r ** 2],
                        r: ['√({P} ÷ (4π · {I}))', (x) => Math.sqrt(x.P / (4 * Math.PI * x.I))],
                    },
                    notas: ['Distância 2 vezes maior: intensidade 4 vezes menor'],
                    extras({ x, resultado, f }) {
                        resultado.passo(`Nível sonoro: β = 10 · log(I ÷ 10<sup>−12</sup>) ≅ ${f(10 * Math.log10(x.I / 1e-12))} dB`);
                    },
                },
                {
                    id: 'doppler',
                    nome: 'Efeito Doppler: f′ = f · (v + vₒ) ÷ (v − v_f)',
                    formula: 'f′ = f · (v + vₒ) ÷ (v − v<sub>f</sub>)',
                    variaveis: [p('fl', 'f′', 'Frequência ouvida', 'Hz', ''), p('f', 'f', 'Frequência emitida', 'Hz', '500'), somNoAr(), v('vo', 'vₒ', 'Velocidade do observador (+ se aproxima)', 'm/s', '0'), v('vf', 'v(fonte)', 'Velocidade da fonte (+ se aproxima)', 'm/s', '20')],
                    isolar: {
                        fl: ['{f} · ({v} + {vo}) ÷ ({v} − {vf})', (x) => (x.f * (x.v + x.vo)) / (x.v - x.vf)],
                        f: ['{fl} · ({v} − {vf}) ÷ ({v} + {vo})', (x) => (x.fl * (x.v - x.vf)) / (x.v + x.vo)],
                    },
                    notas: ['Aproximando: som mais agudo (f′ maior); afastando: mais grave', 'Afastando: use velocidade negativa'],
                },
                {
                    id: 'tubo-aberto',
                    nome: 'Tubo aberto: fₙ = n · v ÷ (2L)',
                    formula: 'fₙ = n · v ÷ (2L)',
                    variaveis: [p('f', 'fₙ', 'Frequência', 'Hz', ''), p('n', 'n', 'Harmônico (1, 2, 3...)', '', '1'), somNoAr(), p('L', 'L', 'Comprimento do tubo', 'm', '0,5')],
                    isolar: {
                        f: ['{n} · {v} ÷ (2 · {L})', (x) => (x.n * x.v) / (2 * x.L)],
                        L: ['{n} · {v} ÷ (2 · {f})', (x) => (x.n * x.v) / (2 * x.f)],
                    },
                    notas: ['Flauta: tubo aberto nas duas pontas'],
                    extras: harmonicos(2),
                },
                {
                    id: 'tubo-fechado',
                    nome: 'Tubo fechado: fₙ = n · v ÷ (4L), n ímpar',
                    formula: 'fₙ = n · v ÷ (4L), com n = 1, 3, 5...',
                    variaveis: [p('f', 'fₙ', 'Frequência', 'Hz', ''), p('n', 'n', 'Harmônico (ímpar: 1, 3, 5...)', '', '1'), somNoAr(), p('L', 'L', 'Comprimento do tubo', 'm', '0,5')],
                    isolar: {
                        f: ['{n} · {v} ÷ (4 · {L})', (x) => (x.n * x.v) / (4 * x.L)],
                        L: ['{n} · {v} ÷ (4 · {f})', (x) => (x.n * x.v) / (4 * x.f)],
                    },
                    notas: ['Fechado numa ponta só: aparecem só os harmônicos ímpares'],
                    validar(x) {
                        if (!Number.isInteger(x.n) || x.n % 2 === 0) throw new ErroEntrada('No tubo fechado, o harmônico precisa ser ímpar (1, 3, 5...).');
                    },
                    extras: harmonicos(4),
                },
                {
                    id: 'mach',
                    nome: 'Cone de Mach: sen θ = v ÷ v_obj',
                    formula: 'sen θ = v ÷ v<sub>obj</sub>',
                    variaveis: [p('th', 'θ', 'Meio-ângulo do cone', '°', ''), somNoAr(), p('vobj', 'v(objeto)', 'Velocidade do avião', 'm/s', '680')],
                    isolar: {
                        th: ['arcsen({v} ÷ {vobj})', (x) => {
                            if (x.vobj <= x.v) throw new ErroEntrada('Só há cone de Mach (estrondo sônico) quando o objeto é mais rápido que o som.');
                            return graus(Math.asin(x.v / x.vobj));
                        }],
                    },
                    notas: ['Número de Mach = v<sub>obj</sub> ÷ v (2 = duas vezes a velocidade do som)'],
                    extras({ x, resultado, f }) {
                        resultado.passo(`Número de Mach: ${f(x.vobj / x.v)}`);
                    },
                },
                {
                    id: 'velocidade',
                    nome: 'Velocidade do som num fluido: v = √(B ÷ ρ)',
                    formula: 'v = √(B ÷ ρ)',
                    variaveis: [p('v', 'v', 'Velocidade do som', 'm/s', ''), p('B', 'B', 'Módulo volumétrico', 'Pa', '2,2 × 10^9'), p('rho', 'ρ', 'Densidade', 'kg/m³', '1000')],
                    isolar: {
                        v: ['√({B} ÷ {rho})', (x) => Math.sqrt(x.B / x.rho)],
                        B: ['{v}² · {rho}', (x) => x.v ** 2 * x.rho],
                    },
                    notas: ['Em sólidos: v = √(E ÷ ρ), com E o módulo de Young', 'Som: ar ≅ 340 m/s; água ≅ 1.480 m/s; aço ≅ 5.000 m/s'],
                },
                {
                    id: 'solido',
                    nome: 'Som num sólido: v = √(E ÷ ρ)',
                    formula: 'v = √(E ÷ ρ)',
                    variaveis: [p('v', 'v', 'Velocidade do som', 'm/s', ''), p('E', 'E', 'Módulo de Young', 'Pa', '2 × 10^11'), p('rho', 'ρ', 'Densidade', 'kg/m³', '7800')],
                    isolar: {
                        v: ['√({E} ÷ {rho})', (x) => Math.sqrt(x.E / x.rho)],
                        E: ['{v}² · {rho}', (x) => x.v ** 2 * x.rho],
                    },
                    notas: ['Exemplo: barra de aço', 'Por isso ouvir o trem encostando o ouvido no trilho funciona: o som chega antes'],
                },
            ],
        });
    }
}
