/**
 * Física 4 · Óptica e Ondas: ondas.
 *   v = λ · f      f = 1 ÷ T      d = v · t ÷ 2 (eco)
 */
class Ondas extends CalculadoraDeFormulas {
    constructor() {
        const v = CalculadoraDeFormulas.variavel;
        const p = CalculadoraDeFormulas.positiva;
        super({
            id: 'ondas',
            area: 'fisica',
            nivel: 2,
            nome: 'Ondas (velocidade, frequência e período)',
            descricao: 'Equação fundamental da ondulatória (v = λ · f), frequência e período (f = 1 ÷ T) e distância pelo eco.',
            dica: 'Use metros, segundos e hertz (Hz). 1 kHz = 1.000 Hz; 1 MHz = 1.000.000 Hz.',
            tipos: [
                {
                    id: 'fundamental',
                    nome: 'Velocidade da onda: v = λ · f',
                    formula: 'v = λ · f',
                    variaveis: [p('v', 'v', 'Velocidade', 'm/s', '340'), p('lambda', 'λ', 'Comprimento de onda', 'm', '2'), p('f', 'f', 'Frequência', 'Hz', '170')],
                    isolar: {
                        v: ['{lambda} · {f}', (x) => x.lambda * x.f],
                        lambda: ['{v} ÷ {f}', (x) => x.v / x.f],
                        f: ['{v} ÷ {lambda}', (x) => x.v / x.lambda],
                    },
                    notas: ['Som no ar ≅ 340 m/s; luz no vácuo ≅ 3 × 10⁸ m/s', 'Ao mudar de meio, a frequência não muda'],
                    extras({ x, resultado, f }) {
                        resultado.passo(`Período: T = 1 ÷ f = 1 ÷ ${f(x.f)} = ${f(1 / x.f)} s`);
                    },
                },
                {
                    id: 'periodo',
                    nome: 'Frequência e período: f = 1 ÷ T',
                    formula: 'f = 1 ÷ T',
                    variaveis: [p('f', 'f', 'Frequência', 'Hz', '2'), p('T', 'T', 'Período', 's', '0,5')],
                    isolar: {
                        f: ['1 ÷ {T}', (x) => 1 / x.T],
                        T: ['1 ÷ {f}', (x) => 1 / x.f],
                    },
                    notas: ['Frequência: quantas oscilações por segundo; período: tempo de uma oscilação'],
                },
                {
                    id: 'eco',
                    nome: 'Eco (ida e volta): d = v · t ÷ 2',
                    formula: 'd = v · t ÷ 2',
                    variaveis: [p('d', 'd', 'Distância até o obstáculo', 'm', '68'), p('v', 'v', 'Velocidade do som', 'm/s', '340'), p('t', 't', 'Tempo até ouvir o eco', 's', '0,4')],
                    isolar: {
                        d: ['{v} · {t} ÷ 2', (x) => (x.v * x.t) / 2],
                        t: ['2 · {d} ÷ {v}', (x) => (2 * x.d) / x.v],
                        v: ['2 · {d} ÷ {t}', (x) => (2 * x.d) / x.t],
                    },
                    notas: ['Divide por 2 porque o som vai até o obstáculo e volta (sonar, morcego)'],
                },
                {
                    id: 'numero-onda',
                    nome: 'Número de onda: k = 2π ÷ λ',
                    formula: 'k = 2π ÷ λ',
                    variaveis: [p('k', 'k', 'Número de onda', 'rad/m', ''), p('lambda', 'λ', 'Comprimento de onda', 'm', '0,5')],
                    isolar: {
                        k: ['2π ÷ {lambda}', (x) => (2 * Math.PI) / x.lambda],
                        lambda: ['2π ÷ {k}', (x) => (2 * Math.PI) / x.k],
                    },
                    notas: ['Equação da onda: y = yₘ · sen(k · x − ω · t)', 'ω = 2π · f e v = ω ÷ k'],
                },
                {
                    id: 'corda',
                    nome: 'Onda numa corda: v = √(F ÷ μ)',
                    formula: 'v = √(F ÷ μ)',
                    variaveis: [p('v', 'v', 'Velocidade da onda', 'm/s', '20'), p('F', 'F', 'Tração na corda', 'N', '40'), p('mu', 'μ', 'Densidade linear (massa ÷ comprimento)', 'kg/m', '0,1')],
                    isolar: {
                        v: ['√({F} ÷ {mu})', (x) => Math.sqrt(x.F / x.mu)],
                        F: ['{v}² · {mu}', (x) => x.v ** 2 * x.mu],
                        mu: ['{F} ÷ {v}²', (x) => x.F / x.v ** 2],
                    },
                    notas: ['μ = m ÷ L (massa da corda ÷ comprimento)', 'Corda mais esticada: onda mais rápida (som mais agudo)'],
                },
                {
                    id: 'estacionaria',
                    nome: 'Onda estacionária (corda presa nas pontas): fₙ = n · v ÷ (2L)',
                    formula: 'fₙ = n · v ÷ (2L)',
                    variaveis: [p('f', 'fₙ', 'Frequência do harmônico', 'Hz', '50'), p('n', 'n', 'Número do harmônico (1, 2, 3...)', '', '1'), p('v', 'v', 'Velocidade da onda', 'm/s', '100'), p('L', 'L', 'Comprimento da corda', 'm', '1')],
                    isolar: {
                        f: ['{n} · {v} ÷ (2 · {L})', (x) => (x.n * x.v) / (2 * x.L)],
                        v: ['2 · {L} · {f} ÷ {n}', (x) => (2 * x.L * x.f) / x.n],
                        L: ['{n} · {v} ÷ (2 · {f})', (x) => (x.n * x.v) / (2 * x.f)],
                    },
                    notas: ['λₙ = 2L ÷ n', 'n = 1: harmônico fundamental (um ventre só)'],
                    extras({ x, resultado, f }) {
                        resultado.passo(`Comprimento de onda: λ = 2L ÷ n = ${f((2 * x.L) / x.n)} m`);
                    },
                },
                {
                    id: 'batimento',
                    nome: 'Batimentos: f_bat = |f₁ − f₂|',
                    formula: 'f<sub>bat</sub> = |f₁ − f₂|',
                    variaveis: [p('fb', 'f(bat)', 'Frequência de batimento', 'Hz', ''), p('f1', 'f₁', 'Frequência 1', 'Hz', '440'), p('f2', 'f₂', 'Frequência 2', 'Hz', '436')],
                    isolar: {
                        fb: ['|{f1} − {f2}|', (x) => Math.abs(x.f1 - x.f2)],
                    },
                    notas: ['Duas notas quase iguais: o som fica "pulsando" (é assim que se afina violão)'],
                },
                {
                    id: 'angular',
                    nome: 'Frequência angular: ω = 2π · f e v = ω ÷ k',
                    formula: 'ω = 2π · f = 2π ÷ T; v = ω ÷ k',
                    variaveis: [p('w', 'ω', 'Frequência angular', 'rad/s', ''), p('f', 'f', 'Frequência', 'Hz', '5'), p('k', 'k', 'Número de onda', 'rad/m', '2')],
                    isolar: {
                        w: ['2π · {f}', (x) => 2 * Math.PI * x.f],
                        f: ['{w} ÷ 2π', (x) => x.w / (2 * Math.PI)],
                    },
                    extras({ x, resultado, f }) {
                        resultado.passo(`Período: T = 1 ÷ f = ${f(1 / x.f)} s; velocidade: v = ω ÷ k = ${f(x.w / x.k)} m/s; λ = 2π ÷ k = ${f((2 * Math.PI) / x.k)} m`);
                    },
                },
                {
                    id: 'progressiva',
                    nome: 'Onda progressiva: y = yₘ · sen(k · x − ω · t + φ)',
                    formula: 'y(x, t) = yₘ · sen(k · x − ω · t + φ)',
                    variaveis: [v('y', 'y', 'Deslocamento do ponto', 'm', ''), p('ym', 'yₘ', 'Amplitude', 'm', '0,05'), p('k', 'k', 'Número de onda', 'rad/m', '2'), v('xx', 'x', 'Posição', 'm', '1'), p('w', 'ω', 'Frequência angular', 'rad/s', '10'), v('t', 't', 'Tempo', 's', '0,1'), v('fi', 'φ', 'Fase inicial', 'rad', '0')],
                    isolar: {
                        y: ['{ym} · sen({k} · {xx} − {w} · {t} + {fi})', (x) => x.ym * Math.sin(x.k * x.xx - x.w * x.t + x.fi)],
                    },
                    notas: ['Ângulos em radianos', 'Sinal − (k·x − ω·t): a onda anda para a direita'],
                    extras({ x, resultado, f }) {
                        resultado
                            .passo(`Velocidade da onda: v = ω ÷ k = ${f(x.w / x.k)} m/s`)
                            .passo(`Velocidade do ponto da corda: u = −ω · yₘ · cos(k·x − ω·t + φ) = ${f(-x.w * x.ym * Math.cos(x.k * x.xx - x.w * x.t + x.fi))} m/s`);
                    },
                },
                {
                    id: 'densidade',
                    nome: 'Densidade linear: μ = m ÷ L',
                    formula: 'μ = m ÷ L',
                    variaveis: [p('mu', 'μ', 'Densidade linear', 'kg/m', ''), p('m', 'm', 'Massa da corda', 'kg', '0,02'), p('L', 'L', 'Comprimento', 'm', '2')],
                    isolar: {
                        mu: ['{m} ÷ {L}', (x) => x.m / x.L],
                        m: ['{mu} · {L}', (x) => x.mu * x.L],
                        L: ['{m} ÷ {mu}', (x) => x.m / x.mu],
                    },
                    notas: ['Use μ na velocidade da corda: v = √(F ÷ μ)'],
                },
                {
                    id: 'potencia',
                    nome: 'Potência na corda: P = μ · v · ω² · yₘ² ÷ 2',
                    formula: 'P<sub>méd</sub> = μ · v · ω² · yₘ² ÷ 2',
                    variaveis: [p('P', 'P', 'Potência média transmitida', 'W', ''), p('mu', 'μ', 'Densidade linear', 'kg/m', '0,01'), p('vel', 'v', 'Velocidade da onda', 'm/s', '20'), p('w', 'ω', 'Frequência angular', 'rad/s', '50'), p('ym', 'yₘ', 'Amplitude', 'm', '0,02')],
                    isolar: {
                        P: ['{mu} · {vel} · {w}² · {ym}² ÷ 2', (x) => (x.mu * x.vel * x.w ** 2 * x.ym ** 2) / 2],
                        ym: ['√(2 · {P} ÷ ({mu} · {vel} · {w}²))', (x) => Math.sqrt((2 * x.P) / (x.mu * x.vel * x.w ** 2))],
                    },
                    notas: ['Amplitude 2 vezes maior: potência 4 vezes maior'],
                },
                {
                    id: 'interferencia',
                    nome: 'Interferência: ϕ = Δx · 2π ÷ λ',
                    formula: 'ϕ = Δx · 2π ÷ λ',
                    variaveis: [v('fase', 'ϕ', 'Diferença de fase', 'rad', ''), v('dx', 'Δx', 'Diferença de caminho', 'm', '0,75'), p('lambda', 'λ', 'Comprimento de onda', 'm', '0,5')],
                    isolar: {
                        fase: ['{dx} · 2π ÷ {lambda}', (x) => (x.dx * 2 * Math.PI) / x.lambda],
                        dx: ['{fase} · {lambda} ÷ 2π', (x) => (x.fase * x.lambda) / (2 * Math.PI)],
                    },
                    notas: ['Δx = 0, λ, 2λ...: construtiva (ondas se somam)', 'Δx = λ/2, 3λ/2...: destrutiva (ondas se anulam)', 'Amplitude resultante: 2 · yₘ · |cos(ϕ ÷ 2)|'],
                    extras({ x, resultado, f }) {
                        const r = Math.abs(Math.cos(x.fase / 2));
                        const tipo = r > 0.999 ? 'construtiva' : r < 0.001 ? 'destrutiva' : 'intermediária';
                        resultado
                            .passo(`Δx ÷ λ = ${f(x.dx / x.lambda)} comprimentos de onda → interferência <b>${tipo}</b>`)
                            .passo(`Amplitude resultante: 2 · yₘ · |cos(ϕ ÷ 2)| = ${f(2 * r)} · yₘ`);
                    },
                },
            ],
        });
    }
}
