/**
 * Química: propriedades coligativas.
 *   Δp ÷ p₀ = Kt · W · i      ΔTe = Ke · W · i      ΔTc = Kc · W · i      π = M · R · T · i      i = 1 + α · (q − 1)
 */
class Coligativas extends CalculadoraDeFormulas {
    constructor() {
        const p = CalculadoraDeFormulas.positiva;
        const W = () => p('W', 'W', 'Molalidade (mol de soluto por kg de solvente)', 'mol/kg', '0,5');
        const i = () => p('i', 'i', 'Fator de Van’t Hoff (1 para moleculares)', '', '1');
        super({
            id: 'coligativas',
            area: 'quimica',
            nivel: 2,
            nome: 'Propriedades coligativas',
            descricao: 'Tonoscopia (pressão de vapor), ebulioscopia (ponto de ebulição), crioscopia (ponto de congelamento), osmoscopia (pressão osmótica) e fator de Van’t Hoff.',
            dica: 'Água: Ke = 0,52 °C·kg/mol e Kc = 1,86 °C·kg/mol. Soluto iônico: use o fator i (NaCl ≅ 2; CaCl₂ ≅ 3).',
            tipos: [
                {
                    id: 'ebulioscopia',
                    nome: 'Ebulioscopia: ΔTe = Ke · W · i',
                    formula: 'ΔT<sub>e</sub> = K<sub>e</sub> · W · i',
                    variaveis: [p('dT', 'ΔTe', 'Aumento do ponto de ebulição', '°C', ''), p('K', 'Ke', 'Constante ebulioscópica', '°C·kg/mol', '0,52'), W(), i()],
                    isolar: {
                        dT: ['{K} · {W} · {i}', (x) => x.K * x.W * x.i],
                        W: ['{dT} ÷ ({K} · {i})', (x) => x.dT / (x.K * x.i)],
                    },
                    notas: ['Água com soluto ferve acima de 100 °C', 'Molalidade: W = n(soluto) ÷ massa do solvente em kg'],
                    extras({ x, resultado, f }) {
                        resultado.passo(`Se o solvente for água: ferve a ${f(100 + x.dT)} °C`);
                    },
                },
                {
                    id: 'crioscopia',
                    nome: 'Crioscopia: ΔTc = Kc · W · i',
                    formula: 'ΔT<sub>c</sub> = K<sub>c</sub> · W · i',
                    variaveis: [p('dT', 'ΔTc', 'Abaixamento do ponto de congelamento', '°C', ''), p('K', 'Kc', 'Constante crioscópica', '°C·kg/mol', '1,86'), W(), p('i', 'i', 'Fator de Van’t Hoff', '', '2')],
                    isolar: {
                        dT: ['{K} · {W} · {i}', (x) => x.K * x.W * x.i],
                        W: ['{dT} ÷ ({K} · {i})', (x) => x.dT / (x.K * x.i)],
                    },
                    notas: ['Sal na estrada derrete o gelo; aditivo no radiador não deixa a água congelar'],
                    extras({ x, resultado, f }) {
                        resultado.passo(`Se o solvente for água: congela a ${f(-x.dT)} °C`);
                    },
                },
                {
                    id: 'tonoscopia',
                    nome: 'Tonoscopia: Δp ÷ p₀ = Kt · W · i',
                    formula: 'Δp ÷ p₀ = K<sub>t</sub> · W · i, com K<sub>t</sub> = M(solvente) ÷ 1000',
                    variaveis: [p('dp', 'Δp', 'Abaixamento da pressão de vapor', 'mmHg', ''), p('p0', 'p₀', 'Pressão de vapor do solvente puro', 'mmHg', '23,8'), p('Kt', 'Kt', 'Constante tonoscópica (água: 0,018)', 'kg/mol', '0,018'), W(), i()],
                    isolar: {
                        dp: ['{p0} · {Kt} · {W} · {i}', (x) => x.p0 * x.Kt * x.W * x.i],
                        W: ['{dp} ÷ ({p0} · {Kt} · {i})', (x) => x.dp / (x.p0 * x.Kt * x.i)],
                    },
                    notas: ['Lei de Raoult: p = x(solvente) · p₀', 'Exemplo: água a 25 °C (p₀ = 23,8 mmHg)'],
                },
                {
                    id: 'osmotica',
                    nome: 'Pressão osmótica: π = M · R · T · i',
                    formula: 'π = M · R · T · i',
                    variaveis: [p('pi', 'π', 'Pressão osmótica', 'atm', ''), p('M', 'M', 'Concentração', 'mol/L', '0,15'), p('R', 'R', 'Constante dos gases', 'atm·L/(mol·K)', '0,082'), p('T', 'T', 'Temperatura', 'K', '310'), p('i', 'i', 'Fator de Van’t Hoff', '', '2')],
                    isolar: {
                        pi: ['{M} · {R} · {T} · {i}', (x) => x.M * x.R * x.T * x.i],
                        M: ['{pi} ÷ ({R} · {T} · {i})', (x) => x.pi / (x.R * x.T * x.i)],
                    },
                    notas: ['Exemplo: soro fisiológico (NaCl 0,15 mol/L) no corpo (37 °C)', 'Osmose: o solvente passa do lado menos concentrado para o mais concentrado', 'Soluções isotônicas têm a mesma π'],
                },
                {
                    id: 'vant-hoff',
                    nome: 'Fator de Van’t Hoff: i = 1 + α · (q − 1)',
                    formula: 'i = 1 + α · (q − 1)',
                    variaveis: [p('i', 'i', 'Fator de Van’t Hoff', '', ''), CalculadoraDeFormulas.variavel('a', 'α', 'Grau de dissociação (0 a 1)', '', '1'), p('q', 'q', 'Íons formados por fórmula (NaCl = 2; CaCl₂ = 3)', '', '3')],
                    isolar: {
                        i: ['1 + {a} · ({q} − 1)', (x) => 1 + x.a * (x.q - 1)],
                        a: ['({i} − 1) ÷ ({q} − 1)', (x) => (x.i - 1) / (x.q - 1)],
                    },
                    notas: ['Soluto molecular (açúcar): i = 1', 'Al₂(SO₄)₃ → 2 Al³⁺ + 3 SO₄²⁻: q = 5'],
                },
            ],
        });
    }
}
