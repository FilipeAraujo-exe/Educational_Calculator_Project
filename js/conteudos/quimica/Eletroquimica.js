/**
 * Química: eletroquímica (pilhas e eletrólise).
 *   ΔE = E(red maior) − E(red menor)      Q = i · t      m = M · i · t ÷ (n · F)      E = E° − (0,059 ÷ n) · log Q
 */
class Eletroquimica extends CalculadoraDeFormulas {
    constructor() {
        const v = CalculadoraDeFormulas.variavel;
        const p = CalculadoraDeFormulas.positiva;
        super({
            id: 'eletroquimica',
            area: 'quimica',
            nivel: 2,
            nome: 'Eletroquímica (pilhas e eletrólise)',
            descricao: 'Diferença de potencial de uma pilha, carga elétrica, massa depositada na eletrólise (leis de Faraday) e equação de Nernst.',
            dica: 'Potenciais de redução padrão, em volts (Cu²⁺/Cu = +0,34; Zn²⁺/Zn = −0,76; Ag⁺/Ag = +0,80). F = 96.500 C/mol.',
            tipos: [
                {
                    id: 'pilha',
                    nome: 'Pilha: ΔE = E(red cátodo) − E(red ânodo)',
                    formula: 'ΔE° = E°<sub>red</sub>(cátodo) − E°<sub>red</sub>(ânodo)',
                    variaveis: [v('dE', 'ΔE°', 'Diferença de potencial', 'V', ''), v('Ec', 'E(cátodo)', 'Potencial de redução do cátodo (o maior)', 'V', '0,34'), v('Ea', 'E(ânodo)', 'Potencial de redução do ânodo (o menor)', 'V', '−0,76')],
                    isolar: {
                        dE: ['{Ec} − {Ea}', (x) => x.Ec - x.Ea],
                        Ea: ['{Ec} − {dE}', (x) => x.Ec - x.dE],
                    },
                    notas: ['Exemplo: pilha de Daniell (Zn e Cu)', 'Cátodo (+): sofre redução; ânodo (−): sofre oxidação e se desgasta', 'ΔE > 0: reação espontânea'],
                    extras({ x, resultado }) {
                        resultado.passo(x.dE > 0 ? 'ΔE > 0: a pilha funciona (reação espontânea).' : 'ΔE ≤ 0: não é espontânea; inverta cátodo e ânodo.', null);
                    },
                },
                {
                    id: 'carga',
                    nome: 'Carga elétrica: Q = i · t',
                    formula: 'Q = i · t; mols de elétrons = Q ÷ F',
                    variaveis: [p('Q', 'Q', 'Carga', 'C', ''), p('i', 'i', 'Corrente', 'A', '5'), p('t', 't', 'Tempo', 's', '1930')],
                    isolar: {
                        Q: ['{i} · {t}', (x) => x.i * x.t],
                        t: ['{Q} ÷ {i}', (x) => x.Q / x.i],
                        i: ['{Q} ÷ {t}', (x) => x.Q / x.t],
                    },
                    notas: ['1 mol de elétrons = 96.500 C (1 faraday)'],
                    extras({ x, resultado, f }) {
                        resultado.passo(`Mols de elétrons: Q ÷ 96.500 = ${f(x.Q / 96500)} mol`);
                    },
                },
                {
                    id: 'faraday',
                    nome: 'Eletrólise (Faraday): m = M · i · t ÷ (n · F)',
                    formula: 'm = M · i · t ÷ (n · 96.500)',
                    variaveis: [p('m', 'm', 'Massa depositada', 'g', ''), p('M', 'M', 'Massa molar do metal', 'g/mol', '63,5'), p('i', 'i', 'Corrente', 'A', '5'), p('t', 't', 'Tempo', 's', '1930'), p('n', 'n', 'Elétrons por íon (Cu²⁺ = 2)', '', '2')],
                    isolar: {
                        m: ['{M} · {i} · {t} ÷ ({n} · 96.500)', (x) => (x.M * x.i * x.t) / (x.n * 96500)],
                        t: ['{m} · {n} · 96.500 ÷ ({M} · {i})', (x) => (x.m * x.n * 96500) / (x.M * x.i)],
                        i: ['{m} · {n} · 96.500 ÷ ({M} · {t})', (x) => (x.m * x.n * 96500) / (x.M * x.t)],
                    },
                    notas: ['Exemplo: cobreação (Cu²⁺ + 2 e⁻ → Cu)', 'Na eletrólise: cátodo (−) recebe o metal; ânodo (+) oxida'],
                },
                {
                    id: 'nernst',
                    nome: 'Nernst: E = E° − (0,059 ÷ n) · log Q',
                    formula: 'E = E° − (0,059 ÷ n) · log Q (a 25 °C)',
                    variaveis: [v('E', 'E', 'Potencial da pilha', 'V', ''), v('E0', 'E°', 'Potencial padrão', 'V', '1,10'), p('n', 'n', 'Elétrons trocados', '', '2'), p('Q', 'Q', 'Quociente da reação ([produtos] ÷ [reagentes])', '', '0,01')],
                    isolar: {
                        E: ['{E0} − (0,059 ÷ {n}) · log {Q}', (x) => x.E0 - (0.059 / x.n) * Math.log10(x.Q)],
                        Q: ['10<sup>({E0} − {E}) · {n} ÷ 0,059</sup>', (x) => 10 ** (((x.E0 - x.E) * x.n) / 0.059)],
                    },
                    notas: ['Pilha de Daniell: Q = [Zn²⁺] ÷ [Cu²⁺]', 'No equilíbrio (pilha descarregada), E = 0'],
                },
            ],
        });
    }
}
