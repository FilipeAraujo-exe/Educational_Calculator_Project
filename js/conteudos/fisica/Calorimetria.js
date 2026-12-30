/**
 * Física 2 · Termologia: calorimetria.
 *   Q = m · c · ΔT      Q = m · L      C = m · c      equilíbrio térmico: Q₁ + Q₂ = 0
 */
class Calorimetria extends CalculadoraDeFormulas {
    constructor() {
        const v = CalculadoraDeFormulas.variavel;
        const p = CalculadoraDeFormulas.positiva;
        super({
            id: 'calorimetria',
            area: 'fisica',
            nivel: 2,
            nome: 'Calorimetria (calor sensível e latente)',
            descricao: 'Calor sensível (Q = m · c · ΔT), calor latente (Q = m · L), capacidade térmica e temperatura de equilíbrio de uma mistura.',
            dica: 'Use gramas, °C e calorias. Água: c = 1 cal/(g·°C). Q positivo: o corpo recebeu calor; negativo: cedeu calor.',
            tipos: [
                {
                    id: 'sensivel',
                    nome: 'Calor sensível: Q = m · c · ΔT',
                    formula: 'Q = m · c · ΔT',
                    variaveis: [
                        v('Q', 'Q', 'Quantidade de calor', 'cal', '6000'),
                        p('m', 'm', 'Massa', 'g', '200'),
                        p('c', 'c', 'Calor específico', 'cal/(g·°C)', '1'),
                        v('dT', 'ΔT', 'Variação de temperatura', '°C', '30'),
                    ],
                    isolar: {
                        Q: ['{m} · {c} · {dT}', (x) => x.m * x.c * x.dT],
                        dT: ['{Q} ÷ ({m} · {c})', (x) => x.Q / (x.m * x.c)],
                        m: ['{Q} ÷ ({c} · {dT})', (x) => x.Q / (x.c * x.dT)],
                        c: ['{Q} ÷ ({m} · {dT})', (x) => x.Q / (x.m * x.dT)],
                    },
                    notas: ['ΔT = temperatura final − temperatura inicial', 'Calor específico: água 1; gelo 0,5; ferro ≅ 0,11 cal/(g·°C)', '1 cal ≅ 4,18 J'],
                    extras({ x, resultado, f }) {
                        if (x.Q !== 0) {
                            resultado.passo(`Q ${x.Q > 0 ? '> 0: o corpo recebeu calor (esquentou)' : '< 0: o corpo cedeu calor (esfriou)'}. Em joules: ${f(x.Q)} × 4,18 ≅ ${f(x.Q * 4.18)} J`);
                        }
                    },
                },
                {
                    id: 'latente',
                    nome: 'Calor latente (mudança de estado): Q = m · L',
                    formula: 'Q = m · L',
                    variaveis: [v('Q', 'Q', 'Quantidade de calor', 'cal', '8000'), p('m', 'm', 'Massa', 'g', '100'), v('L', 'L', 'Calor latente', 'cal/g', '80')],
                    isolar: {
                        Q: ['{m} · {L}', (x) => x.m * x.L],
                        m: ['{Q} ÷ {L}', (x) => x.Q / x.L],
                        L: ['{Q} ÷ {m}', (x) => x.Q / x.m],
                    },
                    notas: ['Gelo derretendo (fusão): L = 80 cal/g', 'Água fervendo (vaporização): L = 540 cal/g', 'Durante a mudança de estado, a temperatura não muda'],
                },
                {
                    id: 'capacidade',
                    nome: 'Capacidade térmica: C = m · c',
                    formula: 'C = m · c',
                    variaveis: [p('C', 'C', 'Capacidade térmica', 'cal/°C', '100'), p('m', 'm', 'Massa', 'g', '500'), p('c', 'c', 'Calor específico', 'cal/(g·°C)', '0,2')],
                    isolar: {
                        C: ['{m} · {c}', (x) => x.m * x.c],
                        m: ['{C} ÷ {c}', (x) => x.C / x.c],
                        c: ['{C} ÷ {m}', (x) => x.C / x.m],
                    },
                    notas: ['Também vale C = Q ÷ ΔT: calor para mudar 1 °C do corpo inteiro'],
                },
                {
                    id: 'equilibrio',
                    nome: 'Equilíbrio térmico (mistura de dois corpos)',
                    formula: 'Tf = (m₁ · c₁ · T₁ + m₂ · c₂ · T₂) ÷ (m₁ · c₁ + m₂ · c₂)',
                    variaveis: [
                        v('Tf', 'Tf', 'Temperatura de equilíbrio', '°C', ''),
                        p('m1', 'm₁', 'Massa do corpo 1', 'g', '200'),
                        p('c1', 'c₁', 'Calor específico do corpo 1', 'cal/(g·°C)', '1'),
                        v('T1', 'T₁', 'Temperatura do corpo 1', '°C', '80'),
                        p('m2', 'm₂', 'Massa do corpo 2', 'g', '300'),
                        p('c2', 'c₂', 'Calor específico do corpo 2', 'cal/(g·°C)', '1'),
                        v('T2', 'T₂', 'Temperatura do corpo 2', '°C', '20'),
                    ],
                    isolar: {
                        Tf: ['({m1} · {c1} · {T1} + {m2} · {c2} · {T2}) ÷ ({m1} · {c1} + {m2} · {c2})', (x) => (x.m1 * x.c1 * x.T1 + x.m2 * x.c2 * x.T2) / (x.m1 * x.c1 + x.m2 * x.c2)],
                    },
                    notas: ['Vem de Q₁ + Q₂ = 0: o calor que o corpo quente cede, o frio recebe', 'Vale quando não há mudança de estado nem perda de calor'],
                    extras({ x, resultado, f }) {
                        const q1 = x.m1 * x.c1 * (x.Tf - x.T1);
                        const q2 = x.m2 * x.c2 * (x.Tf - x.T2);
                        resultado
                            .passo(`Conferindo: Q₁ = m₁ · c₁ · (Tf − T₁) = ${f(q1)} cal e Q₂ = m₂ · c₂ · (Tf − T₂) = ${f(q2)} cal`)
                            .passo(`Q₁ + Q₂ = ${f(q1)} + ${CalculadoraDeFormulas.valor(q2)} = ${f(q1 + q2)} ✓`);
                    },
                },
                {
                    id: 'capacidade-calor',
                    nome: 'Calor com capacidade térmica: Q = C · ΔT',
                    formula: 'Q = C · ΔT',
                    variaveis: [v('Q', 'Q', 'Calor', 'cal', ''), p('C', 'C', 'Capacidade térmica', 'cal/°C', '50'), v('dT', 'ΔT', 'Variação de temperatura', '°C', '20')],
                    isolar: {
                        Q: ['{C} · {dT}', (x) => x.C * x.dT],
                        C: ['{Q} ÷ {dT}', (x) => x.Q / x.dT],
                        dT: ['{Q} ÷ {C}', (x) => x.Q / x.C],
                    },
                    notas: ['C = m · c: calor para aquecer o corpo inteiro em 1 °C', '1 cal ≅ 4,186 J'],
                },
                {
                    id: 'fourier',
                    nome: 'Condução do calor (lei de Fourier): Φ = k · A · ΔT ÷ L',
                    formula: 'Φ = Q ÷ Δt = k · A · ΔT ÷ L',
                    variaveis: [p('fl', 'Φ', 'Fluxo de calor', 'W', ''), p('k', 'k', 'Condutividade térmica', 'W/(m·K)', '0,8'), p('A', 'A', 'Área', 'm²', '2'), p('dT', 'ΔT', 'Diferença de temperatura', '°C', '20'), p('L', 'L', 'Espessura', 'm', '0,1')],
                    isolar: {
                        fl: ['{k} · {A} · {dT} ÷ {L}', (x) => (x.k * x.A * x.dT) / x.L],
                        k: ['{fl} · {L} ÷ ({A} · {dT})', (x) => (x.fl * x.L) / (x.A * x.dT)],
                        dT: ['{fl} · {L} ÷ ({k} · {A})', (x) => (x.fl * x.L) / (x.k * x.A)],
                        L: ['{k} · {A} · {dT} ÷ {fl}', (x) => (x.k * x.A * x.dT) / x.fl],
                    },
                    notas: ['Exemplo: parede de tijolo (k ≅ 0,8 W/(m·K))', 'Bons condutores: metais (cobre k ≅ 400); isolantes: isopor (k ≅ 0,03), ar', 'Outras formas de propagação: convecção (fluidos) e irradiação (ondas eletromagnéticas)'],
                    extras({ x, resultado, f }) {
                        resultado.passo(`Em 1 hora passam Q = Φ · Δt = ${f(x.fl)} · 3600 = ${f(x.fl * 3600)} J`);
                    },
                },
            ],
        });
    }
}
