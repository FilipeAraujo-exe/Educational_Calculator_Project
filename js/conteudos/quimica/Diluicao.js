/**
 * Química: diluição, mistura de soluções e titulação.
 *   C₁ · V₁ = C₂ · V₂      Cf = (C₁ · V₁ + C₂ · V₂) ÷ (V₁ + V₂)      M₁ · V₁ = M₂ · V₂ (titulação)
 */
class Diluicao extends CalculadoraDeFormulas {
    constructor() {
        const p = CalculadoraDeFormulas.positiva;
        super({
            id: 'diluicao',
            area: 'quimica',
            nivel: 2,
            nome: 'Diluição e mistura de soluções',
            descricao: 'Diluição (C₁ · V₁ = C₂ · V₂), volume de água a acrescentar, mistura de soluções do mesmo soluto e titulação ácido-base.',
            dica: 'Use a mesma unidade dos dois lados (mL com mL, g/L com g/L ou mol/L com mol/L).',
            tipos: [
                {
                    id: 'diluicao',
                    nome: 'Diluição: C₁ · V₁ = C₂ · V₂',
                    formula: 'C₁ · V₁ = C₂ · V₂',
                    variaveis: [p('C2', 'C₂', 'Concentração final', 'mol/L', '0,5'), p('C1', 'C₁', 'Concentração inicial', 'mol/L', '2'), p('V1', 'V₁', 'Volume inicial', 'mL', '100'), p('V2', 'V₂', 'Volume final', 'mL', '400')],
                    isolar: {
                        C2: ['{C1} · {V1} ÷ {V2}', (x) => (x.C1 * x.V1) / x.V2],
                        V2: ['{C1} · {V1} ÷ {C2}', (x) => (x.C1 * x.V1) / x.C2],
                        C1: ['{C2} · {V2} ÷ {V1}', (x) => (x.C2 * x.V2) / x.V1],
                        V1: ['{C2} · {V2} ÷ {C1}', (x) => (x.C2 * x.V2) / x.C1],
                    },
                    notas: ['Na diluição, a quantidade de soluto não muda: só se acrescenta solvente'],
                    extras({ x, resultado, f }) {
                        if (x.V2 > x.V1) resultado.passo(`Água a acrescentar: V₂ − V₁ = ${f(x.V2)} − ${f(x.V1)} = ${f(x.V2 - x.V1)} mL`);
                    },
                },
                {
                    id: 'mistura',
                    nome: 'Mistura do mesmo soluto: Cf = (C₁ · V₁ + C₂ · V₂) ÷ (V₁ + V₂)',
                    formula: 'Cf = (C₁ · V₁ + C₂ · V₂) ÷ (V₁ + V₂)',
                    variaveis: [p('Cf', 'Cf', 'Concentração final', 'mol/L', ''), p('C1', 'C₁', 'Concentração da solução 1', 'mol/L', '1'), p('V1', 'V₁', 'Volume da solução 1', 'mL', '200'), p('C2', 'C₂', 'Concentração da solução 2', 'mol/L', '0,4'), p('V2', 'V₂', 'Volume da solução 2', 'mL', '300')],
                    isolar: {
                        Cf: ['({C1} · {V1} + {C2} · {V2}) ÷ ({V1} + {V2})', (x) => (x.C1 * x.V1 + x.C2 * x.V2) / (x.V1 + x.V2)],
                    },
                    notas: ['Volume final: Vf = V₁ + V₂'],
                },
                {
                    id: 'titulacao',
                    nome: 'Titulação (ácido 1 e base 2, reação 1 : 1): M₁ · V₁ = M₂ · V₂',
                    formula: 'M₁ · V₁ = M₂ · V₂ (1 = ácido; 2 = base)',
                    variaveis: [p('Ma', 'M₁', 'Concentração do ácido', 'mol/L', '0,2'), p('Va', 'V₁', 'Volume do ácido', 'mL', '25'), p('Mb', 'M₂', 'Concentração da base', 'mol/L', '0,1'), p('Vb', 'V₂', 'Volume da base gasto', 'mL', '50')],
                    isolar: {
                        Ma: ['{Mb} · {Vb} ÷ {Va}', (x) => (x.Mb * x.Vb) / x.Va],
                        Mb: ['{Ma} · {Va} ÷ {Vb}', (x) => (x.Ma * x.Va) / x.Vb],
                        Vb: ['{Ma} · {Va} ÷ {Mb}', (x) => (x.Ma * x.Va) / x.Mb],
                        Va: ['{Mb} · {Vb} ÷ {Ma}', (x) => (x.Mb * x.Vb) / x.Ma],
                    },
                    notas: ['Vale quando 1 mol de ácido reage com 1 mol de base (ex.: HCl + NaOH)', 'No ponto de equivalência, mols de H⁺ = mols de OH⁻'],
                },
            ],
        });
    }
}
