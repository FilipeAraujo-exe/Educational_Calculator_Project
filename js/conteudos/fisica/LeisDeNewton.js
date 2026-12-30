/**
 * Física 1 · Mecânica: leis de Newton.
 *   F = m · a      P = m · g      Fat = μ · N      a = (F − Fat) ÷ m
 */
class LeisDeNewton extends CalculadoraDeFormulas {
    constructor() {
        const v = CalculadoraDeFormulas.variavel;
        const p = CalculadoraDeFormulas.positiva;
        super({
            id: 'newton',
            area: 'fisica',
            nivel: 1,
            nome: 'Leis de Newton (força, peso e atrito)',
            descricao: 'Segunda lei de Newton (F = m · a), peso (P = m · g), força de atrito (Fat = μ · N) e aceleração com atrito.',
            dica: 'Use quilogramas (kg), m/s² e newtons (N). 1 N é a força que acelera 1 kg em 1 m/s².',
            tipos: [
                {
                    id: 'segunda',
                    nome: '2ª lei: F = m · a',
                    formula: 'F = m · a',
                    variaveis: [v('F', 'F', 'Força resultante', 'N', '10'), p('m', 'm', 'Massa', 'kg', '5'), v('a', 'a', 'Aceleração', 'm/s²', '2')],
                    isolar: {
                        F: ['{m} · {a}', (x) => x.m * x.a],
                        a: ['{F} ÷ {m}', (x) => x.F / x.m],
                        m: ['{F} ÷ {a}', (x) => x.F / x.a],
                    },
                    notas: ['1ª lei (inércia): com força resultante zero, o corpo fica parado ou em MRU', '3ª lei (ação e reação): forças iguais e opostas, em corpos diferentes'],
                },
                {
                    id: 'peso',
                    nome: 'Peso: P = m · g',
                    formula: 'P = m · g',
                    variaveis: [p('P', 'P', 'Peso', 'N', '600'), p('m', 'm', 'Massa', 'kg', '60'), p('g', 'g', 'Gravidade', 'm/s²', '10')],
                    isolar: {
                        P: ['{m} · {g}', (x) => x.m * x.g],
                        m: ['{P} ÷ {g}', (x) => x.P / x.g],
                        g: ['{P} ÷ {m}', (x) => x.P / x.m],
                    },
                    notas: ['Massa (kg) é a mesma em qualquer lugar; o peso (N) muda com a gravidade', 'Terra: g ≅ 10 m/s²; Lua: g ≅ 1,6 m/s²'],
                },
                {
                    id: 'atrito',
                    nome: 'Atrito: Fat = μ · N',
                    formula: 'Fat = μ · N',
                    variaveis: [p('Fat', 'Fat', 'Força de atrito', 'N', '30'), p('mu', 'μ', 'Coeficiente de atrito', '', '0,3'), p('N', 'N', 'Força normal', 'N', '100')],
                    isolar: {
                        Fat: ['{mu} · {N}', (x) => x.mu * x.N],
                        mu: ['{Fat} ÷ {N}', (x) => x.Fat / x.N],
                        N: ['{Fat} ÷ {mu}', (x) => x.Fat / x.mu],
                    },
                    notas: ['Num piso horizontal, a normal é igual ao peso: N = P = m · g'],
                },
                {
                    id: 'hooke',
                    nome: 'Força elástica (lei de Hooke): F = k · x',
                    formula: 'F = k · x',
                    variaveis: [p('F', 'F', 'Força elástica', 'N', ''), p('k', 'k', 'Constante elástica da mola', 'N/m', '200'), p('x', 'x', 'Deformação da mola', 'm', '0,1')],
                    isolar: {
                        F: ['{k} · {x}', (x) => x.k * x.x],
                        k: ['{F} ÷ {x}', (x) => x.F / x.x],
                        x: ['{F} ÷ {k}', (x) => x.F / x.k],
                    },
                    notas: ['A deformação é quanto a mola esticou ou encolheu, em metros: 10 cm = 0,1 m'],
                },
                {
                    id: 'com-atrito',
                    nome: 'Aceleração com atrito: a = (F − Fat) ÷ m',
                    formula: 'a = (F − Fat) ÷ m',
                    variaveis: [
                        v('a', 'a', 'Aceleração', 'm/s²', '2'),
                        p('F', 'F', 'Força aplicada', 'N', '50'),
                        p('Fat', 'Fat', 'Força de atrito', 'N', '30'),
                        p('m', 'm', 'Massa', 'kg', '10'),
                    ],
                    isolar: {
                        a: ['({F} − {Fat}) ÷ {m}', (x) => (x.F - x.Fat) / x.m],
                        F: ['{m} · {a} + {Fat}', (x) => x.m * x.a + x.Fat],
                        Fat: ['{F} − {m} · {a}', (x) => x.F - x.m * x.a],
                        m: ['({F} − {Fat}) ÷ {a}', (x) => (x.F - x.Fat) / x.a],
                    },
                    notas: ['Força resultante: Fr = F − Fat (forças em sentidos opostos se subtraem)'],
                },
                {
                    id: 'plano',
                    nome: 'Plano inclinado: a = g · (sen θ − μ · cos θ)',
                    formula: 'a = g · (sen θ − μ · cos θ)',
                    variaveis: [v('a', 'a', 'Aceleração (descendo a rampa)', 'm/s²', '5'), p('g', 'g', 'Gravidade', 'm/s²', '10'), v('th', 'θ', 'Inclinação da rampa', '°', '30'), v('mu', 'μ', 'Coeficiente de atrito (0 = sem atrito)', '', '0')],
                    isolar: {
                        a: ['{g} · (sen {th}° − {mu} · cos {th}°)', (x) => x.g * (Math.sin(CalculadoraDeFormulas.rad(x.th)) - x.mu * Math.cos(CalculadoraDeFormulas.rad(x.th)))],
                        mu: ['(sen {th}° − {a} ÷ {g}) ÷ cos {th}°', (x) => (Math.sin(CalculadoraDeFormulas.rad(x.th)) - x.a / x.g) / Math.cos(CalculadoraDeFormulas.rad(x.th))],
                    },
                    notas: ['Peso ao longo da rampa: Pₓ = m · g · sen θ', 'Normal: N = m · g · cos θ', 'Sem atrito: a = g · sen θ'],
                    extras({ x, resultado }) {
                        if (x.a < 0) resultado.passo('Aceleração negativa: o atrito é maior que a parte do peso que puxa para baixo, então o bloco não desce sozinho.', null);
                    },
                },
                {
                    id: 'atwood',
                    nome: 'Máquina de Atwood: a = (m₂ − m₁) · g ÷ (m₁ + m₂)',
                    formula: 'a = (m₂ − m₁) · g ÷ (m₁ + m₂)',
                    variaveis: [v('a', 'a', 'Aceleração', 'm/s²', '2,5'), p('m1', 'm₁', 'Massa 1 (a mais leve)', 'kg', '3'), p('m2', 'm₂', 'Massa 2 (a mais pesada)', 'kg', '5'), p('g', 'g', 'Gravidade', 'm/s²', '10')],
                    isolar: {
                        a: ['({m2} − {m1}) · {g} ÷ ({m1} + {m2})', (x) => ((x.m2 - x.m1) * x.g) / (x.m1 + x.m2)],
                    },
                    notas: ['Duas massas penduradas numa polia, ligadas por um fio', 'Tração no fio: T = 2 · m₁ · m₂ · g ÷ (m₁ + m₂)'],
                    extras({ x, resultado, f }) {
                        resultado.passo(`Tração no fio: T = 2 · m₁ · m₂ · g ÷ (m₁ + m₂) = 2 · ${f(x.m1)} · ${f(x.m2)} · ${f(x.g)} ÷ ${f(x.m1 + x.m2)} = ${f((2 * x.m1 * x.m2 * x.g) / (x.m1 + x.m2))} N`);
                    },
                },
                {
                    id: 'arrasto',
                    nome: 'Força de arrasto (resistência do ar): F = C · ρ · A · v² ÷ 2',
                    formula: 'F = C · ρ · A · v² ÷ 2',
                    variaveis: [p('F', 'F', 'Força de arrasto', 'N', '60'), p('C', 'C', 'Coeficiente de arrasto', '', '0,5'), p('rho', 'ρ', 'Densidade do ar', 'kg/m³', '1,2'), p('A', 'A', 'Área frontal', 'm²', '0,5'), p('v', 'v', 'Velocidade', 'm/s', '20')],
                    isolar: {
                        F: ['{C} · {rho} · {A} · {v}² ÷ 2', (x) => (x.C * x.rho * x.A * x.v ** 2) / 2],
                        v: ['√(2 · {F} ÷ ({C} · {rho} · {A}))', (x) => Math.sqrt((2 * x.F) / (x.C * x.rho * x.A))],
                    },
                    notas: ['Densidade do ar ≅ 1,2 kg/m³', 'Velocidade 2 vezes maior: arrasto 4 vezes maior'],
                },
                {
                    id: 'terminal',
                    nome: 'Velocidade terminal: vₜ = √(2 · m · g ÷ (C · ρ · A))',
                    formula: 'vₜ = √(2 · m · g ÷ (C · ρ · A))',
                    variaveis: [p('vt', 'vₜ', 'Velocidade terminal', 'm/s', ''), p('m', 'm', 'Massa', 'kg', '80'), p('g', 'g', 'Gravidade', 'm/s²', '10'), p('C', 'C', 'Coeficiente de arrasto', '', '1'), p('rho', 'ρ', 'Densidade do ar', 'kg/m³', '1,2'), p('A', 'A', 'Área frontal', 'm²', '0,7')],
                    isolar: {
                        vt: ['√(2 · {m} · {g} ÷ ({C} · {rho} · {A}))', (x) => Math.sqrt((2 * x.m * x.g) / (x.C * x.rho * x.A))],
                        m: ['{vt}² · {C} · {rho} · {A} ÷ (2 · {g})', (x) => (x.vt ** 2 * x.C * x.rho * x.A) / (2 * x.g)],
                    },
                    notas: ['Na velocidade terminal, o arrasto fica igual ao peso e a aceleração vira zero (paraquedista)'],
                    extras({ x, resultado, f }) {
                        resultado.passo(`Em km/h: ${f(x.vt)} × 3,6 ≅ ${f(x.vt * 3.6)} km/h`);
                    },
                },
            ],
        });
    }
}
