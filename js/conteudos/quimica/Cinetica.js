/**
 * Química: cinética química.
 *   v = |Δ[ ]| ÷ Δt      v = k · [A]^a · [B]^b      k = A · e^(−Ea ÷ RT)      ln(k₂ ÷ k₁) = Ea ÷ R · (1/T₁ − 1/T₂)      t½ = ln 2 ÷ k
 */
class Cinetica extends CalculadoraDeFormulas {
    constructor() {
        const v = CalculadoraDeFormulas.variavel;
        const p = CalculadoraDeFormulas.positiva;
        super({
            id: 'cinetica',
            area: 'quimica',
            nivel: 2,
            nome: 'Cinética química (velocidade das reações)',
            descricao: 'Velocidade média de reação, lei da velocidade (ordem da reação), efeito da temperatura (Arrhenius) e reação de 1ª ordem com meia-vida.',
            dica: 'Concentrações em mol/L e tempo em segundos ou minutos (a velocidade sai na mesma unidade). Ea em J/mol e R = 8,31 J/(mol·K).',
            tipos: [
                {
                    id: 'media',
                    nome: 'Velocidade média: v = |Δ[ ]| ÷ Δt',
                    formula: 'v = |Δ[ ]| ÷ Δt',
                    variaveis: [p('v', 'v', 'Velocidade média', 'mol/(L·s)', ''), p('dc', '|Δ[ ]|', 'Variação da concentração', 'mol/L', '0,6'), p('dt', 'Δt', 'Intervalo de tempo', 's', '30')],
                    isolar: {
                        v: ['{dc} ÷ {dt}', (x) => x.dc / x.dt],
                        dt: ['{dc} ÷ {v}', (x) => x.dc / x.v],
                        dc: ['{v} · {dt}', (x) => x.v * x.dt],
                    },
                    notas: ['Velocidade da reação = velocidade de cada substância ÷ seu coeficiente'],
                },
                {
                    id: 'lei',
                    nome: 'Lei da velocidade: v = k · [A]^a · [B]^b',
                    formula: 'v = k · [A]<sup>a</sup> · [B]<sup>b</sup>',
                    variaveis: [p('v', 'v', 'Velocidade', 'mol/(L·s)', ''), p('k', 'k', 'Constante de velocidade', '', '0,5'), p('A', '[A]', 'Concentração de A', 'mol/L', '0,2'), v('a', 'a', 'Ordem em A', '', '2'), p('B', '[B]', 'Concentração de B', 'mol/L', '0,4'), v('b', 'b', 'Ordem em B', '', '1')],
                    isolar: {
                        v: ['{k} · {A}<sup>{a}</sup> · {B}<sup>{b}</sup>', (x) => x.k * x.A ** x.a * x.B ** x.b],
                        k: ['{v} ÷ ({A}<sup>{a}</sup> · {B}<sup>{b}</sup>)', (x) => x.v / (x.A ** x.a * x.B ** x.b)],
                    },
                    notas: ['Reação elementar: as ordens são os coeficientes', 'Ordem global = a + b', 'Dobrar [A] com ordem 2 quadruplica a velocidade'],
                    extras({ x, resultado, f }) {
                        resultado.passo(`Ordem global: ${f(x.a + x.b)}; dobrando [A], a velocidade fica ${f(2 ** x.a)} vezes maior`);
                    },
                },
                {
                    id: 'arrhenius',
                    nome: 'Temperatura (Arrhenius): ln(k₂ ÷ k₁) = (Ea ÷ R) · (1/T₁ − 1/T₂)',
                    formula: 'k₂ = k₁ · e<sup>(Ea ÷ R) · (1/T₁ − 1/T₂)</sup>',
                    variaveis: [p('k2', 'k₂', 'Constante na temperatura T₂', '', ''), p('k1', 'k₁', 'Constante na temperatura T₁', '', '0,01'), p('Ea', 'Ea', 'Energia de ativação', 'J/mol', '50000'), p('R', 'R', 'Constante dos gases', 'J/(mol·K)', '8,31'), p('T1', 'T₁', 'Temperatura 1', 'K', '300'), p('T2', 'T₂', 'Temperatura 2', 'K', '310')],
                    isolar: {
                        k2: ['{k1} · e<sup>({Ea} ÷ {R}) · (1 ÷ {T1} − 1 ÷ {T2})</sup>', (x) => x.k1 * Math.exp((x.Ea / x.R) * (1 / x.T1 - 1 / x.T2))],
                        Ea: ['{R} · ln({k2} ÷ {k1}) ÷ (1 ÷ {T1} − 1 ÷ {T2})', (x) => (x.R * Math.log(x.k2 / x.k1)) / (1 / x.T1 - 1 / x.T2)],
                    },
                    notas: ['Arrhenius: k = A · e<sup>−Ea ÷ RT</sup>', 'Catalisador diminui a energia de ativação e acelera a reação', 'Regra prática: +10 °C dobra a velocidade (aproximadamente)'],
                    extras({ x, resultado, f }) {
                        resultado.passo(`A reação ficou ${f(x.k2 / x.k1)} vezes mais rápida`);
                    },
                },
                {
                    id: 'primeira-ordem',
                    nome: '1ª ordem: [A] = [A]₀ · e^(−k · t)',
                    formula: '[A] = [A]₀ · e<sup>−k · t</sup>; t<sub>½</sub> = ln 2 ÷ k',
                    variaveis: [p('A', '[A]', 'Concentração no tempo t', 'mol/L', ''), p('A0', '[A]₀', 'Concentração inicial', 'mol/L', '1'), p('k', 'k', 'Constante de velocidade', '1/s', '0,01'), p('t', 't', 'Tempo', 's', '100')],
                    isolar: {
                        A: ['{A0} · e<sup>−{k} · {t}</sup>', (x) => x.A0 * Math.exp(-x.k * x.t)],
                        t: ['ln({A0} ÷ {A}) ÷ {k}', (x) => Math.log(x.A0 / x.A) / x.k],
                        k: ['ln({A0} ÷ {A}) ÷ {t}', (x) => Math.log(x.A0 / x.A) / x.t],
                    },
                    extras({ x, resultado, f }) {
                        resultado.passo(`Meia-vida: t½ = ln 2 ÷ k = ${f(Math.LN2 / x.k)} s`);
                    },
                },
            ],
        });
    }
}
