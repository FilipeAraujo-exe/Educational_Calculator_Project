/**
 * Física 5 · Física Moderna: fótons, efeito fotoelétrico, E = m · c², de Broglie e relatividade.
 *   E = h · f      Ec = h · f − W      E = m · c²      λ = h ÷ (m · v)
 *   Δt = Δt₀ ÷ √(1 − β²)      L = L₀ · √(1 − β²)   (β = v ÷ c)
 */
class FisicaModerna extends CalculadoraDeFormulas {
    constructor() {
        const p = CalculadoraDeFormulas.positiva;
        const v = CalculadoraDeFormulas.variavel;
        const beta = () => p('b', 'β', 'Velocidade como fração da luz (v ÷ c)', '', '0,8');
        const menorQueUm = (x, incognita) => {
            if (incognita !== 'b' && x.b >= 1) throw new ErroEntrada('Nada com massa chega à velocidade da luz: β = v ÷ c precisa ser menor que 1.');
        };
        const gama = ({ x, resultado, f }) => {
            resultado.passo(`Fator de Lorentz: γ = 1 ÷ √(1 − β²) = 1 ÷ √(1 − ${f(x.b)}²) ≅ ${f(1 / Math.sqrt(1 - x.b ** 2))}`);
        };
        super({
            id: 'fisica-moderna',
            area: 'fisica',
            nivel: 3,
            nome: 'Física moderna (fótons e relatividade)',
            descricao: 'Energia do fóton (E = h · f), efeito fotoelétrico, equivalência massa-energia (E = m · c²), onda de de Broglie e relatividade restrita (tempo e comprimento).',
            dica: 'Números muito grandes ou pequenos: escreva 6,63 × 10^-34. Na relatividade, a velocidade entra como fração da luz: 0,8 = 80% de c.',
            tipos: [
                {
                    id: 'foton',
                    nome: 'Energia do fóton: E = h · f',
                    formula: 'E = h · f',
                    variaveis: [p('E', 'E', 'Energia do fóton', 'J', '3,315 × 10^-19'), p('h', 'h', 'Constante de Planck', 'J·s', '6,63 × 10^-34'), p('f', 'f', 'Frequência da luz', 'Hz', '5 × 10^14')],
                    isolar: {
                        E: ['{h} · {f}', (x) => x.h * x.f],
                        f: ['{E} ÷ {h}', (x) => x.E / x.h],
                    },
                    notas: ['h = 6,63 × 10⁻³⁴ J·s = 4,14 × 10⁻¹⁵ eV·s', 'Com f = c ÷ λ: E = h · c ÷ λ', '1 eV = 1,6 × 10⁻¹⁹ J'],
                    extras({ x, resultado, f }) {
                        resultado.passo(`Em elétron-volts: ${f(x.E)} ÷ (1,6 × 10<sup>−19</sup>) ≅ ${f(x.E / 1.6e-19)} eV. Comprimento de onda: λ = c ÷ f ≅ ${f(3e8 / x.f)} m`);
                    },
                },
                {
                    id: 'fotoeletrico',
                    nome: 'Efeito fotoelétrico: Ec = h · f − W',
                    formula: 'Ec = h · f − W',
                    variaveis: [v('Ec', 'Ec', 'Energia cinética máxima do elétron', 'eV', '1,84'), p('h', 'h', 'Constante de Planck', 'eV·s', '4,14 × 10^-15'), p('f', 'f', 'Frequência da luz', 'Hz', '1 × 10^15'), p('W', 'W', 'Função trabalho do metal', 'eV', '2,3')],
                    isolar: {
                        Ec: ['{h} · {f} − {W}', (x) => x.h * x.f - x.W],
                        W: ['{h} · {f} − {Ec}', (x) => x.h * x.f - x.Ec],
                        f: ['({Ec} + {W}) ÷ {h}', (x) => (x.Ec + x.W) / x.h],
                    },
                    notas: ['Frequência de corte (a menor que arranca elétrons): f₀ = W ÷ h', 'Einstein ganhou o Nobel por explicar esse efeito'],
                    extras({ x, resultado, f }) {
                        resultado.passo(`Frequência de corte: f₀ = W ÷ h ≅ ${f(x.W / x.h)} Hz`);
                        if (x.Ec < 0) resultado.passo('Ec deu negativa: a luz não tem energia para arrancar elétrons (não há efeito fotoelétrico).', null);
                    },
                },
                {
                    id: 'einstein',
                    nome: 'Massa e energia: E = m · c²',
                    formula: 'E = m · c²',
                    variaveis: [p('E', 'E', 'Energia', 'J', '9 × 10^13'), p('m', 'm', 'Massa', 'kg', '0,001'), p('c', 'c', 'Velocidade da luz', 'm/s', '3 × 10^8')],
                    isolar: {
                        E: ['{m} · {c}²', (x) => x.m * x.c ** 2],
                        m: ['{E} ÷ {c}²', (x) => x.E / x.c ** 2],
                    },
                    notas: ['Um pouquinho de massa vira muita energia (usinas nucleares, o Sol)'],
                },
                {
                    id: 'broglie',
                    nome: 'Onda de matéria (de Broglie): λ = h ÷ (m · v)',
                    formula: 'λ = h ÷ (m · v)',
                    variaveis: [p('lambda', 'λ', 'Comprimento de onda', 'm', '7,2857 × 10^-10'), p('h', 'h', 'Constante de Planck', 'J·s', '6,63 × 10^-34'), p('m', 'm', 'Massa', 'kg', '9,1 × 10^-31'), p('v', 'v', 'Velocidade', 'm/s', '1 × 10^6')],
                    isolar: {
                        lambda: ['{h} ÷ ({m} · {v})', (x) => x.h / (x.m * x.v)],
                        v: ['{h} ÷ ({m} · {lambda})', (x) => x.h / (x.m * x.lambda)],
                        m: ['{h} ÷ ({lambda} · {v})', (x) => x.h / (x.lambda * x.v)],
                    },
                    notas: ['Massa do elétron: 9,1 × 10⁻³¹ kg', 'Partículas também se comportam como ondas (dualidade onda-partícula)'],
                },
                {
                    id: 'tempo',
                    nome: 'Dilatação do tempo: Δt = Δt₀ ÷ √(1 − β²)',
                    formula: 'Δt = Δt₀ ÷ √(1 − β²)',
                    variaveis: [p('dt', 'Δt', 'Tempo medido por quem está parado', '', '10'), p('dt0', 'Δt₀', 'Tempo próprio (de quem viaja)', '', '6'), beta()],
                    isolar: {
                        dt: ['{dt0} ÷ √(1 − {b}²)', (x) => x.dt0 / Math.sqrt(1 - x.b ** 2)],
                        dt0: ['{dt} · √(1 − {b}²)', (x) => x.dt * Math.sqrt(1 - x.b ** 2)],
                        b: ['√(1 − ({dt0} ÷ {dt})²)', (x) => Math.sqrt(1 - (x.dt0 / x.dt) ** 2)],
                    },
                    notas: ['β = v ÷ c (0,8 = 80% da velocidade da luz)', 'Relógio em movimento anda mais devagar (paradoxo dos gêmeos)', 'Use a mesma unidade de tempo (anos, s...)'],
                    validar: menorQueUm,
                    extras: gama,
                },
                {
                    id: 'comprimento',
                    nome: 'Contração do comprimento: L = L₀ · √(1 − β²)',
                    formula: 'L = L₀ · √(1 − β²)',
                    variaveis: [p('L', 'L', 'Comprimento medido por quem está parado', 'm', '60'), p('L0', 'L₀', 'Comprimento próprio (em repouso)', 'm', '100'), beta()],
                    isolar: {
                        L: ['{L0} · √(1 − {b}²)', (x) => x.L0 * Math.sqrt(1 - x.b ** 2)],
                        L0: ['{L} ÷ √(1 − {b}²)', (x) => x.L / Math.sqrt(1 - x.b ** 2)],
                        b: ['√(1 − ({L} ÷ {L0})²)', (x) => Math.sqrt(1 - (x.L / x.L0) ** 2)],
                    },
                    notas: ['O objeto encolhe só na direção do movimento'],
                    validar: menorQueUm,
                    extras: gama,
                },
                {
                    id: 'foton-lambda',
                    nome: 'Fóton pelo comprimento de onda: E = h · c ÷ λ',
                    formula: 'E = h · c ÷ λ; p = h ÷ λ',
                    variaveis: [p('E', 'E', 'Energia do fóton', 'J', ''), p('h', 'h', 'Constante de Planck', 'J·s', '6,63 × 10^-34'), p('c', 'c', 'Velocidade da luz', 'm/s', '3 × 10^8'), p('l', 'λ', 'Comprimento de onda', 'm', '500 × 10^-9')],
                    isolar: {
                        E: ['{h} · {c} ÷ {l}', (x) => (x.h * x.c) / x.l],
                        l: ['{h} · {c} ÷ {E}', (x) => (x.h * x.c) / x.E],
                    },
                    notas: ['Atalho: E (eV) ≅ 1.240 ÷ λ (nm)', 'Luz azul tem fótons mais energéticos que luz vermelha'],
                    extras({ x, resultado, f }) {
                        resultado.passo(`Em elétron-volts: E = ${f(x.E / 1.602e-19)} eV; momento do fóton: p = h ÷ λ = ${CalculadoraDeFormulas.numero(x.h / x.l)} kg·m/s`);
                    },
                },
                {
                    id: 'limiar',
                    nome: 'Função trabalho: Φ = h · f₀',
                    formula: 'Φ = h · f₀',
                    variaveis: [p('W', 'Φ', 'Função trabalho', 'J', ''), p('h', 'h', 'Constante de Planck', 'J·s', '6,63 × 10^-34'), p('f0', 'f₀', 'Frequência de corte', 'Hz', '5,5 × 10^14')],
                    isolar: {
                        W: ['{h} · {f0}', (x) => x.h * x.f0],
                        f0: ['{W} ÷ {h}', (x) => x.W / x.h],
                    },
                    notas: ['Abaixo de f₀ nenhum elétron sai, não importa a intensidade da luz'],
                    extras({ x, resultado, f }) {
                        resultado.passo(`Em elétron-volts: Φ = ${f(x.W / 1.602e-19)} eV; comprimento de onda de corte λ₀ = c ÷ f₀ = ${f((3e8 / x.f0) * 1e9)} nm`);
                    },
                },
                {
                    id: 'compton',
                    nome: 'Efeito Compton: Δλ = h ÷ (mₑ · c) · (1 − cos θ)',
                    formula: 'Δλ = h ÷ (mₑ · c) · (1 − cos θ)',
                    variaveis: [v('dl', 'Δλ', 'Aumento do comprimento de onda', 'm', ''), p('h', 'h', 'Constante de Planck', 'J·s', '6,63 × 10^-34'), p('me', 'mₑ', 'Massa do elétron', 'kg', '9,11 × 10^-31'), p('c', 'c', 'Velocidade da luz', 'm/s', '3 × 10^8'), v('th', 'θ', 'Ângulo de espalhamento', '°', '90')],
                    isolar: {
                        dl: ['{h} ÷ ({me} · {c}) · (1 − cos {th}°)', (x) => (x.h / (x.me * x.c)) * (1 - Math.cos((x.th * Math.PI) / 180))],
                    },
                    notas: ['h ÷ (mₑ · c) ≅ 2,43 × 10⁻¹² m (comprimento de onda Compton)', 'Mostra que o fóton tem momento, como uma partícula'],
                    extras({ x, resultado, f }) {
                        resultado.passo(`Em picômetros: Δλ = ${f(x.dl * 1e12)} pm`);
                    },
                },
                {
                    id: 'lorentz',
                    nome: 'Fator de Lorentz: γ = 1 ÷ √(1 − v² ÷ c²)',
                    formula: 'γ = 1 ÷ √(1 − β²), com β = v ÷ c',
                    variaveis: [p('g', 'γ', 'Fator de Lorentz', '', ''), beta()],
                    isolar: {
                        g: ['1 ÷ √(1 − {b}²)', (x) => 1 / Math.sqrt(1 - x.b ** 2)],
                        b: ['√(1 − 1 ÷ {g}²)', (x) => {
                            if (x.g < 1) throw new ErroEntrada('γ é sempre 1 ou mais.');
                            return Math.sqrt(1 - 1 / x.g ** 2);
                        }],
                    },
                    validar: menorQueUm,
                    notas: ['Postulados: as leis da física são iguais em todo referencial inercial, e c é a mesma para todos', 'Transformação de Lorentz: x′ = γ · (x − v · t); t′ = γ · (t − v · x ÷ c²)'],
                },
                {
                    id: 'momento-rel',
                    nome: 'Momento relativístico: p = γ · m · v',
                    formula: 'p = γ · m · v = m · β · c ÷ √(1 − β²)',
                    variaveis: [p('pr', 'p', 'Momento', 'kg·m/s', ''), p('m', 'm', 'Massa', 'kg', '9,11 × 10^-31'), beta(), p('c', 'c', 'Velocidade da luz', 'm/s', '3 × 10^8')],
                    isolar: {
                        pr: ['{m} · {b} · {c} ÷ √(1 − {b}²)', (x) => (x.m * x.b * x.c) / Math.sqrt(1 - x.b ** 2)],
                    },
                    validar: menorQueUm,
                    extras: gama,
                },
                {
                    id: 'cinetica-rel',
                    nome: 'Energia relativística: K = (γ − 1) · m · c²',
                    formula: 'E = γ · m · c²; K = (γ − 1) · m · c²',
                    variaveis: [p('K', 'K', 'Energia cinética', 'J', ''), p('m', 'm', 'Massa', 'kg', '9,11 × 10^-31'), beta(), p('c', 'c', 'Velocidade da luz', 'm/s', '3 × 10^8')],
                    isolar: {
                        K: ['(1 ÷ √(1 − {b}²) − 1) · {m} · {c}²', (x) => (1 / Math.sqrt(1 - x.b ** 2) - 1) * x.m * x.c ** 2],
                    },
                    validar: menorQueUm,
                    notas: ['Energia de repouso: E₀ = m · c²', 'Para v pequeno, K ≅ m · v² ÷ 2'],
                    extras({ x, resultado, f }) {
                        const g = 1 / Math.sqrt(1 - x.b ** 2);
                        resultado.passo(`γ ≅ ${f(g)}; energia total E = γ · m · c² = ${CalculadoraDeFormulas.numero(g * x.m * x.c ** 2)} J; repouso E₀ = ${CalculadoraDeFormulas.numero(x.m * x.c ** 2)} J`);
                    },
                },
                {
                    id: 'energia-momento',
                    nome: 'Energia e momento: E² = (p · c)² + (m · c²)²',
                    formula: 'E² = (p · c)² + (m · c²)²',
                    variaveis: [p('E', 'E', 'Energia total', 'J', ''), p('pr', 'p', 'Momento', 'kg·m/s', '3,644 × 10^-22'), p('m', 'm', 'Massa', 'kg', '9,11 × 10^-31'), p('c', 'c', 'Velocidade da luz', 'm/s', '3 × 10^8')],
                    isolar: {
                        E: ['√(({pr} · {c})² + ({m} · {c}²)²)', (x) => Math.sqrt((x.pr * x.c) ** 2 + (x.m * x.c ** 2) ** 2)],
                        pr: ['√({E}² − ({m} · {c}²)²) ÷ {c}', (x) => Math.sqrt(x.E ** 2 - (x.m * x.c ** 2) ** 2) / x.c],
                    },
                    notas: ['Para o fóton (m = 0): E = p · c'],
                },
                {
                    id: 'doppler-rel',
                    nome: 'Doppler da luz: f = f₀ · √((1 + β) ÷ (1 − β))',
                    formula: 'f = f₀ · √((1 + β) ÷ (1 − β)) (aproximando)',
                    variaveis: [p('f', 'f', 'Frequência observada', 'Hz', ''), p('f0', 'f₀', 'Frequência emitida', 'Hz', '5 × 10^14'), v('b', 'β', 'v ÷ c (+ aproximando, − afastando)', '', '−0,1')],
                    isolar: {
                        f: ['{f0} · √((1 + {b}) ÷ (1 − {b}))', (x) => x.f0 * Math.sqrt((1 + x.b) / (1 - x.b))],
                    },
                    validar(x) {
                        if (Math.abs(x.b) >= 1) throw new ErroEntrada('β = v ÷ c precisa ficar entre −1 e 1.');
                    },
                    notas: ['Afastando: a luz fica mais vermelha (desvio para o vermelho das galáxias)'],
                },
                {
                    id: 'wien',
                    nome: 'Corpo negro (lei de Wien): λmáx · T = 2,898 × 10⁻³ m·K',
                    formula: 'λ<sub>máx</sub> · T = b, com b = 2,898 × 10<sup>−3</sup> m·K',
                    variaveis: [p('l', 'λmáx', 'Comprimento de onda do pico', 'm', ''), p('T', 'T', 'Temperatura', 'K', '5800')],
                    isolar: {
                        l: ['2,898 × 10<sup>−3</sup> ÷ {T}', (x) => 2.898e-3 / x.T],
                        T: ['2,898 × 10<sup>−3</sup> ÷ {l}', (x) => 2.898e-3 / x.l],
                    },
                    notas: ['Exemplo: superfície do Sol (≅ 5800 K) tem pico na luz visível (≅ 500 nm)', 'Quanto mais quente, menor λmáx: o objeto passa de vermelho para branco e azulado'],
                    extras({ x, resultado, f }) {
                        resultado.passo(`Em nanômetros: λmáx ≅ ${f(x.l * 1e9)} nm`);
                    },
                },
                {
                    id: 'stefan',
                    nome: 'Radiação térmica (Stefan-Boltzmann): P = σ · A · T⁴',
                    formula: 'P = e · σ · A · T<sup>4</sup>, com σ = 5,67 × 10<sup>−8</sup> W/(m²·K⁴)',
                    variaveis: [p('P', 'P', 'Potência irradiada', 'W', ''), p('e', 'e', 'Emissividade (corpo negro = 1)', '', '1'), p('A', 'A', 'Área', 'm²', '1'), p('T', 'T', 'Temperatura', 'K', '310')],
                    isolar: {
                        P: ['{e} · 5,67 × 10<sup>−8</sup> · {A} · {T}<sup>4</sup>', (x) => x.e * 5.67e-8 * x.A * x.T ** 4],
                        T: ['(P ÷ (e · σ · A))<sup>1/4</sup>', (x) => (x.P / (x.e * 5.67e-8 * x.A)) ** 0.25],
                    },
                    notas: ['Dobrar a temperatura multiplica a potência por 2⁴ = 16', 'Planck explicou o corpo negro supondo energia em pacotes: E = h · f'],
                },
            ],
        });
    }
}
