/**
 * Física 3 · Eletricidade e Magnetismo: magnetismo e indução.
 *   F = |q| · v · B · sen θ      F = B · i · L · sen θ      B = μ₀ · i ÷ (2π · d)
 *   B = μ₀ · i ÷ (2R)      B = μ₀ · N · i ÷ L      ε = ΔΦ ÷ Δt
 */
class Magnetismo extends CalculadoraDeFormulas {
    static MI0 = 4 * Math.PI * 1e-7;

    constructor() {
        const v = CalculadoraDeFormulas.variavel;
        const p = CalculadoraDeFormulas.positiva;
        const { rad } = CalculadoraDeFormulas;
        const sen = (angulo) => Math.sin(rad(angulo));
        const mi0 = Magnetismo.MI0;
        const MI = '4π × 10<sup>−7</sup>';
        const angulo = () => v('th', 'θ', 'Ângulo entre o campo e o movimento (ou o fio)', '°', '90');
        const semSeno = (x, incognita) => {
            if (incognita !== 'F' && Math.abs(sen(x.th)) < 1e-9) {
                throw new ErroEntrada('Com θ = 0° ou 180°, sen θ = 0 e a força é sempre zero: não dá para descobrir os outros valores.');
            }
        };
        super({
            id: 'magnetismo',
            area: 'fisica',
            nivel: 3,
            nome: 'Magnetismo e indução',
            descricao: 'Força magnética numa carga e num fio, campo magnético de fio reto, espira e solenoide, e lei de Faraday da indução.',
            dica: 'Use tesla (T), ampères (A), metros e coulombs. μ₀ = 4π × 10⁻⁷ T·m/A. Números pequenos: 2 × 10^-5.',
            tipos: [
                {
                    id: 'carga',
                    nome: 'Força numa carga: F = |q| · v · B · sen θ',
                    formula: 'F = |q| · v · B · sen θ',
                    variaveis: [p('F', 'F', 'Força magnética', 'N', '0,012'), p('q', '|q|', 'Carga', 'C', '2 × 10^-6'), p('v', 'v', 'Velocidade', 'm/s', '3000'), p('B', 'B', 'Campo magnético', 'T', '2'), angulo()],
                    isolar: {
                        F: ['{q} · {v} · {B} · sen {th}°', (x) => x.q * x.v * x.B * sen(x.th)],
                        B: ['{F} ÷ ({q} · {v} · sen {th}°)', (x) => x.F / (x.q * x.v * sen(x.th))],
                        v: ['{F} ÷ ({q} · {B} · sen {th}°)', (x) => x.F / (x.q * x.B * sen(x.th))],
                    },
                    notas: ['Carga parada ou andando na direção do campo: não sente força', 'Sentido da força: regra da mão direita (espalmada)'],
                    validar: semSeno,
                },
                {
                    id: 'fio',
                    nome: 'Força num fio: F = B · i · L · sen θ',
                    formula: 'F = B · i · L · sen θ',
                    variaveis: [p('F', 'F', 'Força magnética', 'N', '1,5'), p('B', 'B', 'Campo magnético', 'T', '0,5'), p('i', 'i', 'Corrente', 'A', '6'), p('L', 'L', 'Comprimento do fio no campo', 'm', '0,5'), angulo()],
                    isolar: {
                        F: ['{B} · {i} · {L} · sen {th}°', (x) => x.B * x.i * x.L * sen(x.th)],
                        B: ['{F} ÷ ({i} · {L} · sen {th}°)', (x) => x.F / (x.i * x.L * sen(x.th))],
                        i: ['{F} ÷ ({B} · {L} · sen {th}°)', (x) => x.F / (x.B * x.L * sen(x.th))],
                    },
                    notas: ['É a força que faz os motores elétricos girarem'],
                    validar: semSeno,
                },
                {
                    id: 'campo-fio',
                    nome: 'Campo de um fio reto: B = μ₀ · i ÷ (2π · d)',
                    formula: 'B = μ₀ · i ÷ (2π · d)',
                    variaveis: [p('B', 'B', 'Campo magnético', 'T', '2 × 10^-5'), p('i', 'i', 'Corrente', 'A', '10'), p('d', 'd', 'Distância até o fio', 'm', '0,1')],
                    isolar: {
                        B: [`${MI} · {i} ÷ (2π · {d})`, (x) => (mi0 * x.i) / (2 * Math.PI * x.d)],
                        i: [`2π · {d} · {B} ÷ (${MI})`, (x) => (2 * Math.PI * x.d * x.B) / mi0],
                        d: [`${MI} · {i} ÷ (2π · {B})`, (x) => (mi0 * x.i) / (2 * Math.PI * x.B)],
                    },
                    notas: ['μ₀ = 4π × 10⁻⁷ T·m/A (permeabilidade do vácuo)', 'As linhas do campo são círculos em volta do fio (regra da mão direita)'],
                },
                {
                    id: 'espira',
                    nome: 'Campo no centro de uma espira: B = μ₀ · i ÷ (2R)',
                    formula: 'B = μ₀ · i ÷ (2R)',
                    variaveis: [p('B', 'B', 'Campo magnético', 'T', '6,2832 × 10^-5'), p('i', 'i', 'Corrente', 'A', '5'), p('R', 'R', 'Raio da espira', 'm', '0,05')],
                    isolar: {
                        B: [`${MI} · {i} ÷ (2 · {R})`, (x) => (mi0 * x.i) / (2 * x.R)],
                        i: [`2 · {R} · {B} ÷ (${MI})`, (x) => (2 * x.R * x.B) / mi0],
                        R: [`${MI} · {i} ÷ (2 · {B})`, (x) => (mi0 * x.i) / (2 * x.B)],
                    },
                    notas: ['Com N espiras juntas (bobina chata): B = N · μ₀ · i ÷ (2R)'],
                },
                {
                    id: 'solenoide',
                    nome: 'Campo dentro de um solenoide: B = μ₀ · N · i ÷ L',
                    formula: 'B = μ₀ · N · i ÷ L',
                    variaveis: [p('B', 'B', 'Campo magnético', 'T', '0,01'), p('N', 'N', 'Número de espiras', '', '1000'), p('i', 'i', 'Corrente', 'A', '2'), p('L', 'L', 'Comprimento do solenoide', 'm', '0,25')],
                    isolar: {
                        B: [`${MI} · {N} · {i} ÷ {L}`, (x) => (mi0 * x.N * x.i) / x.L],
                        i: [`{B} · {L} ÷ (${MI} · {N})`, (x) => (x.B * x.L) / (mi0 * x.N)],
                        N: [`{B} · {L} ÷ (${MI} · {i})`, (x) => (x.B * x.L) / (mi0 * x.i)],
                    },
                    notas: ['Dentro do solenoide o campo é quase uniforme (eletroímã)'],
                },
                {
                    id: 'faraday',
                    nome: 'Lei de Faraday: ε = ΔΦ ÷ Δt',
                    formula: 'ε = ΔΦ ÷ Δt',
                    variaveis: [v('e', 'ε', 'Força eletromotriz induzida', 'V', '0,6'), v('dPhi', 'ΔΦ', 'Variação do fluxo magnético', 'Wb', '0,12'), p('dt', 'Δt', 'Tempo', 's', '0,2')],
                    isolar: {
                        e: ['{dPhi} ÷ {dt}', (x) => x.dPhi / x.dt],
                        dPhi: ['{e} · {dt}', (x) => x.e * x.dt],
                        dt: ['{dPhi} ÷ {e}', (x) => x.dPhi / x.e],
                    },
                    notas: ['Fluxo magnético: Φ = B · A · cos θ (em weber, Wb = T·m²)', 'Lenz: a corrente induzida se opõe à variação do fluxo', 'É assim que funcionam os geradores das usinas'],
                },
                {
                    id: 'raio',
                    nome: 'Carga em órbita no campo: r = m · v ÷ (|q| · B)',
                    formula: 'r = m · v ÷ (|q| · B)',
                    variaveis: [p('r', 'r', 'Raio da trajetória', 'm', ''), p('m', 'm', 'Massa', 'kg', '1,67 × 10^-27'), p('vel', 'v', 'Velocidade', 'm/s', '1 × 10^6'), p('q', '|q|', 'Carga', 'C', '1,6 × 10^-19'), p('B', 'B', 'Campo magnético', 'T', '0,5')],
                    isolar: {
                        r: ['{m} · {vel} ÷ ({q} · {B})', (x) => (x.m * x.vel) / (x.q * x.B)],
                        vel: ['{r} · {q} · {B} ÷ {m}', (x) => (x.r * x.q * x.B) / x.m],
                        B: ['{m} · {vel} ÷ ({q} · {r})', (x) => (x.m * x.vel) / (x.q * x.r)],
                    },
                    notas: ['Exemplo: próton', 'Velocidade perpendicular ao campo: a carga faz um círculo'],
                    extras({ x, resultado, f }) {
                        const T = (2 * Math.PI * x.m) / (x.q * x.B);
                        resultado.passo(`Período: T = 2π · m ÷ (|q| · B) = ${CalculadoraDeFormulas.numero(T)} s (não depende da velocidade); frequência de cíclotron f = ${CalculadoraDeFormulas.numero(1 / T)} Hz`);
                    },
                },
                {
                    id: 'hall',
                    nome: 'Efeito Hall: V = i · B ÷ (n · q · t)',
                    formula: 'V<sub>H</sub> = i · B ÷ (n · q · t)',
                    variaveis: [p('VH', 'V(H)', 'Tensão Hall', 'V', ''), p('i', 'i', 'Corrente', 'A', '10'), p('B', 'B', 'Campo magnético', 'T', '1'), p('n', 'n', 'Portadores por m³', '1/m³', '8,5 × 10^28'), p('q', 'q', 'Carga do portador', 'C', '1,6 × 10^-19'), p('t', 't', 'Espessura da fita', 'm', '0,0001')],
                    isolar: {
                        VH: ['{i} · {B} ÷ ({n} · {q} · {t})', (x) => (x.i * x.B) / (x.n * x.q * x.t)],
                        n: ['{i} · {B} ÷ ({VH} · {q} · {t})', (x) => (x.i * x.B) / (x.VH * x.q * x.t)],
                    },
                    notas: ['Em semicondutores n é bem menor, então a tensão Hall é maior (sensores de campo)', 'O sinal da tensão diz se os portadores são positivos ou negativos'],
                },
                {
                    id: 'torque-espira',
                    nome: 'Torque numa espira: τ = N · i · A · B · sen θ',
                    formula: 'τ = μ · B · sen θ, com μ = N · i · A',
                    variaveis: [v('tau', 'τ', 'Torque', 'N·m', ''), p('N', 'N', 'Número de voltas', '', '100'), p('i', 'i', 'Corrente', 'A', '2'), p('A', 'A', 'Área da espira', 'm²', '0,01'), p('B', 'B', 'Campo magnético', 'T', '0,5'), v('th', 'θ', 'Ângulo entre a normal da espira e o campo', '°', '90')],
                    isolar: {
                        tau: ['{N} · {i} · {A} · {B} · sen {th}°', (x) => x.N * x.i * x.A * x.B * sen(x.th)],
                        i: ['{tau} ÷ ({N} · {A} · {B} · sen {th}°)', (x) => x.tau / (x.N * x.A * x.B * sen(x.th))],
                    },
                    notas: ['É o princípio do motor elétrico', 'Momento magnético: μ = N · i · A'],
                    extras({ x, resultado, f }) {
                        resultado.passo(`Momento magnético: μ = N · i · A = ${f(x.N * x.i * x.A)} A·m²`);
                    },
                },
                {
                    id: 'toroide',
                    nome: 'Toroide: B = μ₀ · N · i ÷ (2π · r)',
                    formula: `B = μ₀ · N · i ÷ (2π · r), com μ₀ = ${MI} T·m/A`,
                    variaveis: [p('B', 'B', 'Campo dentro do toroide', 'T', ''), p('N', 'N', 'Número de voltas', '', '500'), p('i', 'i', 'Corrente', 'A', '2'), p('r', 'r', 'Raio (até o centro do toroide)', 'm', '0,1')],
                    isolar: {
                        B: [`${MI} · {N} · {i} ÷ (2π · {r})`, (x) => (mi0 * x.N * x.i) / (2 * Math.PI * x.r)],
                        i: [`2π · {r} · {B} ÷ (${MI} · {N})`, (x) => (2 * Math.PI * x.r * x.B) / (mi0 * x.N)],
                    },
                    notas: ['Lei de Ampère: ∮ B · ds = μ₀ · i(envolvida)', 'Fora do toroide, B ≅ 0'],
                },
                {
                    id: 'fios',
                    nome: 'Força entre fios paralelos: F ÷ L = μ₀ · i₁ · i₂ ÷ (2π · d)',
                    formula: `F ÷ L = μ₀ · i₁ · i₂ ÷ (2π · d), com μ₀ = ${MI} T·m/A`,
                    variaveis: [p('FL', 'F/L', 'Força por metro de fio', 'N/m', ''), p('i1', 'i₁', 'Corrente no fio 1', 'A', '10'), p('i2', 'i₂', 'Corrente no fio 2', 'A', '5'), p('d', 'd', 'Distância entre os fios', 'm', '0,1')],
                    isolar: {
                        FL: [`${MI} · {i1} · {i2} ÷ (2π · {d})`, (x) => (mi0 * x.i1 * x.i2) / (2 * Math.PI * x.d)],
                        d: [`${MI} · {i1} · {i2} ÷ (2π · {FL})`, (x) => (mi0 * x.i1 * x.i2) / (2 * Math.PI * x.FL)],
                    },
                    notas: ['Correntes no mesmo sentido: os fios se atraem; em sentidos opostos: se repelem'],
                },
                {
                    id: 'espira-eixo',
                    nome: 'Espira, no eixo: B = μ₀ · i · R² ÷ [2 · (R² + z²)^(3/2)]',
                    formula: `B = μ₀ · i · R² ÷ [2 · (R² + z²)<sup>3/2</sup>]`,
                    variaveis: [p('B', 'B', 'Campo no eixo', 'T', ''), p('i', 'i', 'Corrente', 'A', '5'), p('R', 'R', 'Raio da espira', 'm', '0,1'), v('z', 'z', 'Distância do centro, ao longo do eixo', 'm', '0,1')],
                    isolar: {
                        B: [`${MI} · {i} · {R}² ÷ [2 · ({R}² + {z}²)<sup>3/2</sup>]`, (x) => (mi0 * x.i * x.R ** 2) / (2 * (x.R ** 2 + x.z ** 2) ** 1.5)],
                    },
                    notas: ['No centro (z = 0) vira B = μ₀ · i ÷ (2R)', 'Lei de Biot-Savart: cada pedacinho do fio contribui com dB = μ₀ · i · ds · sen θ ÷ (4π · r²)'],
                },
                {
                    id: 'carga-movimento',
                    nome: 'Campo de uma carga em movimento: B = μ₀ · q · v · sen θ ÷ (4π · r²)',
                    formula: 'B = μ₀ · q · v · sen θ ÷ (4π · r²)',
                    variaveis: [p('B', 'B', 'Campo magnético', 'T', ''), p('q', 'q', 'Carga', 'C', '1,6 × 10^-19'), p('vel', 'v', 'Velocidade', 'm/s', '2 × 10^6'), v('th', 'θ', 'Ângulo entre a velocidade e a reta até o ponto', '°', '90'), p('r', 'r', 'Distância', 'm', '5,3 × 10^-11')],
                    isolar: {
                        B: [`${MI} · {q} · {vel} · sen {th}° ÷ (4π · {r}²)`, (x) => (mi0 * x.q * x.vel * sen(x.th)) / (4 * Math.PI * x.r ** 2)],
                    },
                    notas: ['Exemplo: elétron do hidrogênio visto do núcleo'],
                },
                {
                    id: 'fluxo',
                    nome: 'Fluxo magnético: Φ = B · A · cos θ',
                    formula: 'Φ = B · A · cos θ',
                    variaveis: [v('Phi', 'Φ', 'Fluxo magnético', 'Wb', ''), p('B', 'B', 'Campo magnético', 'T', '0,2'), p('A', 'A', 'Área', 'm²', '0,05'), v('th', 'θ', 'Ângulo entre o campo e a normal da área', '°', '0')],
                    isolar: {
                        Phi: ['{B} · {A} · cos {th}°', (x) => x.B * x.A * Math.cos(rad(x.th))],
                        B: ['{Phi} ÷ ({A} · cos {th}°)', (x) => x.Phi / (x.A * Math.cos(rad(x.th)))],
                    },
                    notas: ['1 Wb = 1 T·m²', 'Lei de Lenz: a corrente induzida se opõe à variação do fluxo'],
                },
                {
                    id: 'movimento',
                    nome: 'Fem de movimento: ε = B · L · v',
                    formula: 'ε = B · L · v',
                    variaveis: [v('e', 'ε', 'Força eletromotriz induzida', 'V', ''), p('B', 'B', 'Campo magnético', 'T', '0,5'), p('L', 'L', 'Comprimento da barra', 'm', '0,4'), v('vel', 'v', 'Velocidade da barra', 'm/s', '3')],
                    isolar: {
                        e: ['{B} · {L} · {vel}', (x) => x.B * x.L * x.vel],
                        vel: ['{e} ÷ ({B} · {L})', (x) => x.e / (x.B * x.L)],
                        B: ['{e} ÷ ({L} · {vel})', (x) => x.e / (x.L * x.vel)],
                    },
                    notas: ['Barra deslizando em trilhos dentro de um campo perpendicular'],
                },
                {
                    id: 'transformador',
                    nome: 'Transformador: U₁ ÷ U₂ = N₁ ÷ N₂',
                    formula: 'U₁ ÷ U₂ = N₁ ÷ N₂; i₁ · U₁ = i₂ · U₂ (ideal)',
                    variaveis: [p('U2', 'U₂', 'Tensão no secundário', 'V', ''), p('U1', 'U₁', 'Tensão no primário', 'V', '220'), p('N1', 'N₁', 'Espiras do primário', '', '1000'), p('N2', 'N₂', 'Espiras do secundário', '', '50')],
                    isolar: {
                        U2: ['{U1} · {N2} ÷ {N1}', (x) => (x.U1 * x.N2) / x.N1],
                        U1: ['{U2} · {N1} ÷ {N2}', (x) => (x.U2 * x.N1) / x.N2],
                        N2: ['{N1} · {U2} ÷ {U1}', (x) => (x.N1 * x.U2) / x.U1],
                        N1: ['{N2} · {U1} ÷ {U2}', (x) => (x.N2 * x.U1) / x.U2],
                    },
                    notas: ['Só funciona com corrente alternada (o fluxo magnético precisa variar)', 'N₂ < N₁: abaixador (carregador de celular); N₂ > N₁: elevador (usinas e linhas de transmissão)'],
                    extras({ x, resultado }) {
                        resultado.passo(`Transformador ${x.N2 < x.N1 ? 'abaixador' : x.N2 > x.N1 ? 'elevador' : 'isolador (1 : 1)'}; a corrente muda na proporção inversa: i₂ = i₁ · ${Formatador.numero(x.N1 / x.N2)}`);
                    },
                },
            ],
        });
    }
}
