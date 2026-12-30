/**
 * Química: pH e pOH (a 25 °C).
 *   pH = −log [H⁺]      [H⁺] = 10^−pH      pOH = −log [OH⁻]      pH + pOH = 14
 */
class Ph extends CalculadoraDeFormulas {
    constructor() {
        const v = CalculadoraDeFormulas.variavel;
        const p = CalculadoraDeFormulas.positiva;
        /** Diz se a solução é ácida, neutra ou básica. */
        const classificar = (ph, resultado) => {
            const f = Formatador.numero;
            const tipo = Math.abs(ph - 7) < 1e-9 ? 'neutra (pH = 7)' : ph < 7 ? `ácida (pH ${f(ph)} < 7)` : `básica ou alcalina (pH ${f(ph)} > 7)`;
            resultado.passo(`A solução é ${tipo}.`, null);
        };
        super({
            id: 'ph',
            area: 'quimica',
            nivel: 2,
            nome: 'pH e pOH',
            descricao: 'pH pela concentração de H⁺ (pH = −log [H⁺]), concentração pelo pH, pOH e a relação pH + pOH = 14, dizendo se a solução é ácida ou básica.',
            dica: 'Concentrações pequenas podem ser escritas como 1 × 10^-3 (= 0,001 mol/L). Vale para soluções a 25 °C.',
            tipos: [
                {
                    id: 'ph',
                    nome: 'pH e [H⁺]: pH = −log [H⁺]',
                    formula: 'pH = −log [H⁺]',
                    variaveis: [v('ph', 'pH', 'pH', '', '3'), p('H', '[H⁺]', 'Concentração de H⁺', 'mol/L', '1 × 10^-3')],
                    isolar: {
                        ph: ['−log {H}', (x) => -Math.log10(x.H)],
                        H: ['10<sup>−{ph}</sup>', (x) => 10 ** -x.ph],
                    },
                    notas: ['[H⁺] = 10⁻³ mol/L → pH = 3', 'Cada unidade de pH a menos: 10 vezes mais ácido'],
                    extras({ x, resultado, f }) {
                        resultado.passo(`pOH = 14 − pH = 14 − ${CalculadoraDeFormulas.valor(x.ph)} = ${f(14 - x.ph)}`);
                        classificar(x.ph, resultado);
                    },
                },
                {
                    id: 'poh',
                    nome: 'pOH e [OH⁻]: pOH = −log [OH⁻]',
                    formula: 'pOH = −log [OH⁻]',
                    variaveis: [v('poh', 'pOH', 'pOH', '', '2'), p('OH', '[OH⁻]', 'Concentração de OH⁻', 'mol/L', '1 × 10^-2')],
                    isolar: {
                        poh: ['−log {OH}', (x) => -Math.log10(x.OH)],
                        OH: ['10<sup>−{poh}</sup>', (x) => 10 ** -x.poh],
                    },
                    extras({ x, resultado, f }) {
                        resultado.passo(`pH = 14 − pOH = 14 − ${CalculadoraDeFormulas.valor(x.poh)} = ${f(14 - x.poh)}`);
                        classificar(14 - x.poh, resultado);
                    },
                },
                {
                    id: 'soma',
                    nome: 'pH + pOH = 14',
                    formula: 'pH + pOH = 14',
                    variaveis: [v('ph', 'pH', 'pH', '', '11'), v('poh', 'pOH', 'pOH', '', '3')],
                    isolar: {
                        ph: ['14 − {poh}', (x) => 14 - x.poh],
                        poh: ['14 − {ph}', (x) => 14 - x.ph],
                    },
                    notas: ['pH < 7: ácido; pH = 7: neutro; pH > 7: básico'],
                    extras({ x, resultado }) {
                        classificar(x.ph, resultado);
                    },
                },
                {
                    id: 'acido-forte',
                    nome: 'Ácido forte: [H⁺] = M · nº de H⁺',
                    formula: '[H⁺] = M · x; pH = −log[H⁺]',
                    variaveis: [v('ph', 'pH', 'pH', '', ''), p('M', 'M', 'Concentração do ácido', 'mol/L', '0,01'), p('x', 'x', 'H⁺ liberados por molécula (HCl = 1; H₂SO₄ = 2)', '', '1')],
                    isolar: {
                        ph: ['−log({M} · {x})', (x) => -Math.log10(x.M * x.x)],
                        M: ['10<sup>−{ph}</sup> ÷ {x}', (x) => 10 ** -x.ph / x.x],
                    },
                    notas: ['Ácidos fortes ionizam 100% (HCl, HBr, HI, HNO₃, H₂SO₄, HClO₄)'],
                },
                {
                    id: 'base-forte',
                    nome: 'Base forte: [OH⁻] = M · nº de OH⁻',
                    formula: '[OH⁻] = M · y; pOH = −log[OH⁻]; pH = 14 − pOH',
                    variaveis: [v('ph', 'pH', 'pH', '', ''), p('M', 'M', 'Concentração da base', 'mol/L', '0,001'), p('y', 'y', 'OH⁻ por fórmula (NaOH = 1; Ca(OH)₂ = 2)', '', '1')],
                    isolar: {
                        ph: ['14 + log({M} · {y})', (x) => 14 + Math.log10(x.M * x.y)],
                        M: ['10<sup>{ph} − 14</sup> ÷ {y}', (x) => 10 ** (x.ph - 14) / x.y],
                    },
                    notas: ['Bases fortes: hidróxidos dos grupos 1 e 2 (NaOH, KOH, Ca(OH)₂)'],
                    extras({ x, resultado, f }) {
                        resultado.passo(`pOH = 14 − pH = ${f(14 - x.ph)}`);
                    },
                },
                {
                    id: 'neutralizacao',
                    nome: 'Mistura ácido + base forte: o que sobra',
                    formula: 'n(H⁺) = M<sub>a</sub> · V<sub>a</sub> · x; n(OH⁻) = M<sub>b</sub> · V<sub>b</sub> · y; o excesso dá o pH',
                    variaveis: [v('ph', 'pH', 'pH da mistura', '', ''), p('Ma', 'M(ácido)', 'Concentração do ácido', 'mol/L', '0,1'), p('Va', 'V(ácido)', 'Volume do ácido', 'L', '0,1'), p('x', 'x', 'H⁺ por molécula', '', '1'), p('Mb', 'M(base)', 'Concentração da base', 'mol/L', '0,1'), p('Vb', 'V(base)', 'Volume da base', 'L', '0,05'), p('y', 'y', 'OH⁻ por fórmula', '', '1')],
                    isolar: {
                        ph: ['pH do excesso ÷ (V(ácido) + V(base))', (x) => {
                            const sobra = (x.Ma * x.Va * x.x - x.Mb * x.Vb * x.y) / (x.Va + x.Vb);
                            if (Math.abs(sobra) < 1e-12) return 7;
                            return sobra > 0 ? -Math.log10(sobra) : 14 + Math.log10(-sobra);
                        }],
                    },
                    notas: ['Se n(H⁺) = n(OH⁻): solução neutra (pH = 7) — é o ponto de equivalência'],
                    extras({ x, resultado, f }) {
                        const h = x.Ma * x.Va * x.x;
                        const oh = x.Mb * x.Vb * x.y;
                        resultado.passo(`n(H⁺) = ${f(h)} mol; n(OH⁻) = ${f(oh)} mol → sobra ${h > oh ? `${f(h - oh)} mol de H⁺` : h < oh ? `${f(oh - h)} mol de OH⁻` : 'nada (neutro)'} em ${f(x.Va + x.Vb)} L`);
                    },
                },
            ],
        });
    }
}
