/**
 * Física 4 · Óptica e Ondas: oscilações (movimento harmônico simples).
 *   T = 2π · √(m ÷ k)      T = 2π · √(L ÷ g)      T = 2π · √(I ÷ (m · g · d))
 *   x = A · cos(ω · t + φ)      vₘₐₓ = ω · A      aₘₐₓ = ω² · A      E = k · A² ÷ 2      ω = 2π · f
 */
class Mhs extends CalculadoraDeFormulas {
    constructor() {
        const v = CalculadoraDeFormulas.variavel;
        const p = CalculadoraDeFormulas.positiva;
        const frequencias = ({ x, resultado, f }) => {
            resultado.passo(`Frequência: f = 1 ÷ T = ${f(1 / x.T)} Hz; frequência angular: ω = 2π ÷ T = ${f((2 * Math.PI) / x.T)} rad/s`);
        };
        super({
            id: 'mhs',
            area: 'fisica',
            nivel: 2,
            nome: 'Oscilações (MHS, mola e pêndulo)',
            descricao: 'Período do sistema massa-mola e do pêndulo simples e físico, posição no MHS, velocidade e aceleração máximas e energia da oscilação.',
            dica: 'Use kg, N/m, metros e segundos. A fase φ e o produto ω · t ficam em radianos.',
            tipos: [
                {
                    id: 'mola',
                    nome: 'Massa-mola: T = 2π · √(m ÷ k)',
                    formula: 'T = 2π · √(m ÷ k)',
                    variaveis: [p('T', 'T', 'Período', 's', ''), p('m', 'm', 'Massa', 'kg', '0,5'), p('k', 'k', 'Constante da mola', 'N/m', '50')],
                    isolar: {
                        T: ['2π · √({m} ÷ {k})', (x) => 2 * Math.PI * Math.sqrt(x.m / x.k)],
                        m: ['{k} · ({T} ÷ 2π)²', (x) => x.k * (x.T / (2 * Math.PI)) ** 2],
                        k: ['{m} · (2π ÷ {T})²', (x) => x.m * ((2 * Math.PI) / x.T) ** 2],
                    },
                    notas: ['ω = √(k ÷ m)', 'O período não depende da amplitude'],
                    extras: frequencias,
                },
                {
                    id: 'pendulo',
                    nome: 'Pêndulo simples: T = 2π · √(L ÷ g)',
                    formula: 'T = 2π · √(L ÷ g)',
                    variaveis: [p('T', 'T', 'Período', 's', '2'), p('L', 'L', 'Comprimento do fio', 'm', '1'), p('g', 'g', 'Gravidade', 'm/s²', '9,8696')],
                    isolar: {
                        T: ['2π · √({L} ÷ {g})', (x) => 2 * Math.PI * Math.sqrt(x.L / x.g)],
                        L: ['{g} · ({T} ÷ 2π)²', (x) => x.g * (x.T / (2 * Math.PI)) ** 2],
                        g: ['{L} · (2π ÷ {T})²', (x) => x.L * ((2 * Math.PI) / x.T) ** 2],
                    },
                    notas: ['Vale para ângulos pequenos (até uns 15°)', 'Não depende da massa'],
                    extras: frequencias,
                },
                {
                    id: 'pendulo-fisico',
                    nome: 'Pêndulo físico: T = 2π · √(I ÷ (m · g · d))',
                    formula: 'T = 2π · √(I ÷ (m · g · d))',
                    variaveis: [p('T', 'T', 'Período', 's', ''), p('I', 'I', 'Momento de inércia no ponto de apoio', 'kg·m²', '0,3333'), p('m', 'm', 'Massa', 'kg', '1'), p('g', 'g', 'Gravidade', 'm/s²', '10'), p('d', 'd', 'Distância do apoio ao centro de massa', 'm', '0,5')],
                    isolar: {
                        T: ['2π · √({I} ÷ ({m} · {g} · {d}))', (x) => 2 * Math.PI * Math.sqrt(x.I / (x.m * x.g * x.d))],
                        I: ['{m} · {g} · {d} · ({T} ÷ 2π)²', (x) => x.m * x.g * x.d * (x.T / (2 * Math.PI)) ** 2],
                    },
                    notas: ['Exemplo: barra de 1 m presa na ponta (I = m · L² ÷ 3)', 'Pêndulo de torção: T = 2π · √(I ÷ κ)'],
                },
                {
                    id: 'posicao',
                    nome: 'Posição no MHS: x = A · cos(ω · t + φ)',
                    formula: 'x = A · cos(ω · t + φ)',
                    variaveis: [v('x', 'x', 'Posição', 'm', ''), p('A', 'A', 'Amplitude', 'm', '0,1'), p('w', 'ω', 'Frequência angular', 'rad/s', '10'), v('t', 't', 'Tempo', 's', '0,2'), v('fi', 'φ', 'Fase inicial', 'rad', '0')],
                    isolar: {
                        x: ['{A} · cos({w} · {t} + {fi})', (x) => x.A * Math.cos(x.w * x.t + x.fi)],
                    },
                    notas: ['Velocidade: v = −ω · A · sen(ω · t + φ)', 'Aceleração: a = −ω² · x'],
                    extras({ x, resultado, f }) {
                        const ang = x.w * x.t + x.fi;
                        resultado.passo(`Velocidade: v = −ω · A · sen(ω · t + φ) = ${f(-x.w * x.A * Math.sin(ang))} m/s; aceleração: a = −ω² · x = ${f(-(x.w ** 2) * x.x)} m/s²`);
                    },
                },
                {
                    id: 'maximos',
                    nome: 'Velocidade máxima: vₘₐₓ = ω · A',
                    formula: 'vₘₐₓ = ω · A',
                    variaveis: [p('vmax', 'vₘₐₓ', 'Velocidade máxima (no meio)', 'm/s', '1'), p('w', 'ω', 'Frequência angular', 'rad/s', '10'), p('A', 'A', 'Amplitude', 'm', '0,1')],
                    isolar: {
                        vmax: ['{w} · {A}', (x) => x.w * x.A],
                        A: ['{vmax} ÷ {w}', (x) => x.vmax / x.w],
                        w: ['{vmax} ÷ {A}', (x) => x.vmax / x.A],
                    },
                    notas: ['Aceleração máxima (nas pontas): aₘₐₓ = ω² · A'],
                    extras({ x, resultado, f }) {
                        resultado.passo(`Aceleração máxima: aₘₐₓ = ω² · A = ${f(x.w ** 2 * x.A)} m/s²`);
                    },
                },
                {
                    id: 'energia',
                    nome: 'Energia do MHS: E = k · A² ÷ 2',
                    formula: 'E = k · A² ÷ 2',
                    variaveis: [p('E', 'E', 'Energia mecânica', 'J', '0,25'), p('k', 'k', 'Constante da mola', 'N/m', '50'), p('A', 'A', 'Amplitude', 'm', '0,1')],
                    isolar: {
                        E: ['{k} · {A}² ÷ 2', (x) => (x.k * x.A ** 2) / 2],
                        A: ['√(2 · {E} ÷ {k})', (x) => Math.sqrt((2 * x.E) / x.k)],
                        k: ['2 · {E} ÷ {A}²', (x) => (2 * x.E) / x.A ** 2],
                    },
                    notas: ['Também vale E = m · vₘₐₓ² ÷ 2', 'Com atrito (amortecido), a amplitude cai: x = A · e<sup>−b·t ÷ 2m</sup> · cos(ω′ · t)', 'Ressonância: quando a força externa tem a mesma frequência natural'],
                },
                {
                    id: 'torcao',
                    nome: 'Pêndulo de torção: T = 2π · √(I ÷ κ)',
                    formula: 'T = 2π · √(I ÷ κ)',
                    variaveis: [p('T', 'T', 'Período', 's', ''), p('I', 'I', 'Momento de inércia', 'kg·m²', '0,002'), p('kappa', 'κ', 'Constante de torção do fio', 'N·m/rad', '0,08')],
                    isolar: {
                        T: ['2π · √({I} ÷ {kappa})', (x) => 2 * Math.PI * Math.sqrt(x.I / x.kappa)],
                        I: ['{kappa} · ({T} ÷ 2π)²', (x) => x.kappa * (x.T / (2 * Math.PI)) ** 2],
                        kappa: ['{I} · (2π ÷ {T})²', (x) => x.I * ((2 * Math.PI) / x.T) ** 2],
                    },
                    notas: ['O fio torcido faz um torque restaurador τ = −κ · θ'],
                    extras: frequencias,
                },
                {
                    id: 'amortecido',
                    nome: 'Amortecido: ω′ = √(ω² − (b ÷ 2m)²)',
                    formula: 'ω′ = √(k ÷ m − (b ÷ 2m)²)',
                    variaveis: [p('wl', 'ω′', 'Frequência angular amortecida', 'rad/s', ''), p('k', 'k', 'Constante da mola', 'N/m', '50'), p('m', 'm', 'Massa', 'kg', '0,5'), p('b', 'b', 'Constante de amortecimento', 'kg/s', '2')],
                    isolar: {
                        wl: ['√({k} ÷ {m} − ({b} ÷ (2 · {m}))²)', (x) => {
                            const r = x.k / x.m - (x.b / (2 * x.m)) ** 2;
                            if (r <= 0) throw new ErroEntrada('Com esse amortecimento não há oscilação: o corpo volta ao meio sem passar dele (amortecimento crítico ou forte).');
                            return Math.sqrt(r);
                        }],
                    },
                    notas: ['Sem amortecimento (b = 0), ω′ = ω = √(k ÷ m)', 'Amplitude: xₘ · e<sup>−b·t ÷ 2m</sup>'],
                    extras({ x, resultado, f }) {
                        resultado.passo(`Sem amortecimento seria ω = √(k ÷ m) = ${f(Math.sqrt(x.k / x.m))} rad/s; período amortecido T′ = 2π ÷ ω′ = ${f((2 * Math.PI) / x.wl)} s`);
                    },
                },
                {
                    id: 'amplitude',
                    nome: 'Amplitude amortecida: A = xₘ · e^(−b·t ÷ 2m)',
                    formula: 'A = xₘ · e<sup>−b·t ÷ 2m</sup>',
                    variaveis: [p('A', 'A', 'Amplitude no instante t', 'm', ''), p('xm', 'xₘ', 'Amplitude inicial', 'm', '0,1'), p('b', 'b', 'Constante de amortecimento', 'kg/s', '0,2'), p('t', 't', 'Tempo', 's', '5'), p('m', 'm', 'Massa', 'kg', '0,5')],
                    isolar: {
                        A: ['{xm} · e<sup>−{b} · {t} ÷ (2 · {m})</sup>', (x) => x.xm * Math.exp((-x.b * x.t) / (2 * x.m))],
                        t: ['2 · {m} · ln({xm} ÷ {A}) ÷ {b}', (x) => (2 * x.m * Math.log(x.xm / x.A)) / x.b],
                    },
                    notas: ['A energia cai mais rápido: E = k · A² ÷ 2'],
                    extras({ x, resultado, f }) {
                        resultado.passo(`A amplitude caiu para ${f((x.A / x.xm) * 100)}% da inicial; a energia, para ${f((x.A / x.xm) ** 2 * 100)}%`);
                    },
                },
                {
                    id: 'ressonancia',
                    nome: 'Ressonância: ω(d) = ω = √(k ÷ m)',
                    formula: 'ω<sub>d</sub> = ω = √(k ÷ m)',
                    variaveis: [p('wd', 'ω(d)', 'Frequência angular da força que causa ressonância', 'rad/s', ''), p('k', 'k', 'Constante da mola', 'N/m', '50'), p('m', 'm', 'Massa', 'kg', '0,5')],
                    isolar: {
                        wd: ['√({k} ÷ {m})', (x) => Math.sqrt(x.k / x.m)],
                        k: ['{wd}² · {m}', (x) => x.wd ** 2 * x.m],
                    },
                    notas: ['Quando a força externa tem a frequência natural, a amplitude fica máxima', 'Exemplos: balanço empurrado no ritmo certo, ponte de Tacoma'],
                    extras({ x, resultado, f }) {
                        resultado.passo(`Em hertz: f = ω ÷ 2π = ${f(x.wd / (2 * Math.PI))} Hz`);
                    },
                },
            ],
        });
    }
}
