/**
 * Física 3 · Eletricidade: leis de Ohm e potência elétrica.
 *   U = R · i      P = U · i      P = R · i²      P = U² ÷ R      R = ρ · L ÷ A
 */
class LeiDeOhm extends CalculadoraDeFormulas {
    constructor() {
        const v = CalculadoraDeFormulas.variavel;
        const p = CalculadoraDeFormulas.positiva;
        super({
            id: 'ohm',
            area: 'fisica',
            nivel: 3,
            nome: 'Lei de Ohm e potência elétrica',
            descricao: 'Primeira lei de Ohm (U = R · i), potência elétrica (P = U · i, P = R · i², P = U² ÷ R) e segunda lei de Ohm (R = ρ · L ÷ A).',
            dica: 'Use volts (V), ampères (A), ohms (Ω) e watts (W). 1 mA = 0,001 A; 1 kΩ = 1.000 Ω.',
            tipos: [
                {
                    id: 'primeira',
                    nome: '1ª lei de Ohm: U = R · i',
                    formula: 'U = R · i',
                    variaveis: [p('U', 'U', 'Tensão (voltagem)', 'V', '20'), p('R', 'R', 'Resistência', 'Ω', '10'), p('i', 'i', 'Corrente', 'A', '2')],
                    isolar: {
                        U: ['{R} · {i}', (x) => x.R * x.i],
                        i: ['{U} ÷ {R}', (x) => x.U / x.R],
                        R: ['{U} ÷ {i}', (x) => x.U / x.i],
                    },
                    notas: ['Dica do triângulo: U em cima; R e i embaixo'],
                    extras({ x, resultado, f }) {
                        resultado.passo(`Potência dissipada: P = U · i = ${f(x.U)} · ${f(x.i)} = ${f(x.U * x.i)} W`);
                    },
                },
                {
                    id: 'potencia',
                    nome: 'Potência: P = U · i',
                    formula: 'P = U · i',
                    variaveis: [p('P', 'P', 'Potência', 'W', '1100'), p('U', 'U', 'Tensão', 'V', '220'), p('i', 'i', 'Corrente', 'A', '5')],
                    isolar: {
                        P: ['{U} · {i}', (x) => x.U * x.i],
                        i: ['{P} ÷ {U}', (x) => x.P / x.U],
                        U: ['{P} ÷ {i}', (x) => x.P / x.i],
                    },
                    notas: ['Chuveiro de 5.500 W em 220 V: i = 25 A'],
                },
                {
                    id: 'potencia-ri',
                    nome: 'Potência: P = R · i²',
                    formula: 'P = R · i²',
                    variaveis: [p('P', 'P', 'Potência', 'W', '40'), p('R', 'R', 'Resistência', 'Ω', '10'), p('i', 'i', 'Corrente', 'A', '2')],
                    isolar: {
                        P: ['{R} · {i}²', (x) => x.R * x.i ** 2],
                        i: ['√({P} ÷ {R})', (x) => Math.sqrt(x.P / x.R)],
                        R: ['{P} ÷ {i}²', (x) => x.P / x.i ** 2],
                    },
                },
                {
                    id: 'potencia-ur',
                    nome: 'Potência: P = U² ÷ R',
                    formula: 'P = U² ÷ R',
                    variaveis: [p('P', 'P', 'Potência', 'W', '4840'), p('U', 'U', 'Tensão', 'V', '220'), p('R', 'R', 'Resistência', 'Ω', '10')],
                    isolar: {
                        P: ['{U}² ÷ {R}', (x) => x.U ** 2 / x.R],
                        R: ['{U}² ÷ {P}', (x) => x.U ** 2 / x.P],
                        U: ['√({P} · {R})', (x) => Math.sqrt(x.P * x.R)],
                    },
                    notas: ['Mesma tensão: resistência menor dá potência maior (chuveiro no "inverno")'],
                },
                {
                    id: 'segunda',
                    nome: '2ª lei de Ohm: R = ρ · L ÷ A',
                    formula: 'R = ρ · L ÷ A',
                    variaveis: [
                        p('R', 'R', 'Resistência do fio', 'Ω', '0,68'),
                        p('rho', 'ρ', 'Resistividade', 'Ω·mm²/m', '0,017'),
                        p('L', 'L', 'Comprimento', 'm', '100'),
                        p('A', 'A', 'Área da seção do fio', 'mm²', '2,5'),
                    ],
                    isolar: {
                        R: ['{rho} · {L} ÷ {A}', (x) => (x.rho * x.L) / x.A],
                        L: ['{R} · {A} ÷ {rho}', (x) => (x.R * x.A) / x.rho],
                        A: ['{rho} · {L} ÷ {R}', (x) => (x.rho * x.L) / x.R],
                        rho: ['{R} · {A} ÷ {L}', (x) => (x.R * x.A) / x.L],
                    },
                    notas: ['Cobre: ρ ≅ 0,017 Ω·mm²/m (= 1,7 × 10⁻⁸ Ω·m)', 'Fio mais comprido: mais resistência; fio mais grosso: menos resistência'],
                },
                {
                    id: 'corrente',
                    nome: 'Corrente elétrica: i = Δq ÷ Δt',
                    formula: 'i = Δq ÷ Δt',
                    variaveis: [p('i', 'i', 'Corrente', 'A', ''), p('q', 'Δq', 'Carga que passou', 'C', '30'), p('t', 'Δt', 'Tempo', 's', '10')],
                    isolar: {
                        i: ['{q} ÷ {t}', (x) => x.q / x.t],
                        q: ['{i} · {t}', (x) => x.i * x.t],
                        t: ['{q} ÷ {i}', (x) => x.q / x.i],
                    },
                    notas: ['Número de elétrons: n = Δq ÷ e (e = 1,6 × 10⁻¹⁹ C)'],
                    extras({ x, resultado, f }) {
                        resultado.passo(`Elétrons que passaram: n = Δq ÷ e = ${CalculadoraDeFormulas.numero(x.q / 1.6e-19)}`);
                    },
                },
                {
                    id: 'densidade',
                    nome: 'Densidade de corrente: J = i ÷ A',
                    formula: 'J = i ÷ A',
                    variaveis: [p('J', 'J', 'Densidade de corrente', 'A/m²', ''), p('i', 'i', 'Corrente', 'A', '2'), p('A', 'A', 'Área da seção do fio', 'm²', '1 × 10^-6')],
                    isolar: {
                        J: ['{i} ÷ {A}', (x) => x.i / x.A],
                        i: ['{J} · {A}', (x) => x.J * x.A],
                    },
                    notas: ['1 mm² = 10⁻⁶ m²'],
                },
                {
                    id: 'deriva',
                    nome: 'Velocidade de deriva: i = n · A · e · v(d)',
                    formula: 'i = n · A · e · v<sub>d</sub>',
                    variaveis: [p('vd', 'v(d)', 'Velocidade de deriva dos elétrons', 'm/s', ''), p('i', 'i', 'Corrente', 'A', '2'), p('n', 'n', 'Elétrons livres por m³', '1/m³', '8,5 × 10^28'), p('A', 'A', 'Área da seção', 'm²', '1 × 10^-6'), p('e', 'e', 'Carga elementar', 'C', '1,6 × 10^-19')],
                    isolar: {
                        vd: ['{i} ÷ ({n} · {A} · {e})', (x) => x.i / (x.n * x.A * x.e)],
                        i: ['{n} · {A} · {e} · {vd}', (x) => x.n * x.A * x.e * x.vd],
                    },
                    notas: ['Exemplo: fio de cobre (n ≅ 8,5 × 10²⁸ elétrons/m³)', 'Os elétrons andam devagar (frações de mm/s); o sinal elétrico é que é rápido'],
                },
                {
                    id: 'condutividade',
                    nome: 'Condutividade: σ = 1 ÷ ρ',
                    formula: 'σ = 1 ÷ ρ',
                    variaveis: [p('s', 'σ', 'Condutividade', 'S/m', ''), p('rho', 'ρ', 'Resistividade', 'Ω·m', '1,7 × 10^-8')],
                    isolar: {
                        s: ['1 ÷ {rho}', (x) => 1 / x.rho],
                        rho: ['1 ÷ {s}', (x) => 1 / x.s],
                    },
                    notas: ['Cobre: ρ ≅ 1,7 × 10⁻⁸ Ω·m', 'Também vale J = σ · E', 'Modelo de Drude: ρ = m ÷ (n · e² · τ), com τ o tempo médio entre colisões'],
                },
                {
                    id: 'temperatura',
                    nome: 'Resistividade e temperatura: ρ = ρ₀ · [1 + α · (T − T₀)]',
                    formula: 'ρ = ρ₀ · [1 + α · (T − T₀)]',
                    variaveis: [p('rho', 'ρ', 'Resistividade na temperatura T', 'Ω·m', ''), p('rho0', 'ρ₀', 'Resistividade na temperatura T₀', 'Ω·m', '1,7 × 10^-8'), v('a', 'α', 'Coeficiente de temperatura', '°C⁻¹', '0,0039'), v('T', 'T', 'Temperatura', '°C', '100'), v('T0', 'T₀', 'Temperatura de referência', '°C', '20')],
                    isolar: {
                        rho: ['{rho0} · [1 + {a} · ({T} − {T0})]', (x) => x.rho0 * (1 + x.a * (x.T - x.T0))],
                        T: ['{T0} + ({rho} ÷ {rho0} − 1) ÷ {a}', (x) => x.T0 + (x.rho / x.rho0 - 1) / x.a],
                    },
                    notas: ['Metais: esquentando, a resistência sobe (α > 0)', 'Semicondutores: esquentando, a resistência cai (α < 0)', 'Vale igual para a resistência: R = R₀ · [1 + α · (T − T₀)]'],
                },
            ],
        });
    }
}
