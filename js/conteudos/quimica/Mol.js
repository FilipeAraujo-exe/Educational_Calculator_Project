/**
 * Química: mol, massa, número de partículas (Avogadro) e volume molar.
 *   n = m ÷ M      N = n · 6,02 × 10²³      V = n · 22,4 L (CNTP)
 */
class Mol extends CalculadoraDeFormulas {
    constructor() {
        const p = CalculadoraDeFormulas.positiva;
        super({
            id: 'mol',
            area: 'quimica',
            nivel: 1,
            nome: 'Mol e número de Avogadro',
            descricao: 'Número de mols pela massa (n = m ÷ M), número de moléculas pela constante de Avogadro e volume de um gás nas CNTP.',
            dica: 'Não sabe a massa molar (M)? Calcule antes na calculadora de Massa molar. Números grandes podem ser escritos como 3 × 10^23.',
            tipos: [
                {
                    id: 'massa',
                    nome: 'Mols e massa: n = m ÷ M',
                    formula: 'n = m ÷ M',
                    variaveis: [p('n', 'n', 'Número de mols', 'mol', '2'), p('m', 'm', 'Massa', 'g', '36'), p('M', 'M', 'Massa molar', 'g/mol', '18')],
                    isolar: {
                        n: ['{m} ÷ {M}', (x) => x.m / x.M],
                        m: ['{n} · {M}', (x) => x.n * x.M],
                        M: ['{m} ÷ {n}', (x) => x.m / x.n],
                    },
                    notas: ['Água: M = 18 g/mol; CO₂: 44 g/mol; NaCl: 58,5 g/mol'],
                },
                {
                    id: 'particulas',
                    nome: 'Número de partículas: N = n · 6,02 × 10²³',
                    formula: 'N = n · 6,02 × 10²³',
                    variaveis: [p('N', 'N', 'Número de moléculas (ou átomos)', '', '1,204 × 10^24'), p('n', 'n', 'Número de mols', 'mol', '2')],
                    isolar: {
                        N: ['{n} · 6,02 × 10<sup>23</sup>', (x) => x.n * 6.02e23],
                        n: ['{N} ÷ (6,02 × 10<sup>23</sup>)', (x) => x.N / 6.02e23],
                    },
                    notas: ['Constante de Avogadro: 1 mol = 6,02 × 10²³ partículas'],
                },
                {
                    id: 'volume',
                    nome: 'Volume de gás nas CNTP: V = n · 22,4',
                    formula: 'V = n · 22,4',
                    variaveis: [p('V', 'V', 'Volume do gás', 'L', '11,2'), p('n', 'n', 'Número de mols', 'mol', '0,5')],
                    isolar: {
                        V: ['{n} · 22,4', (x) => x.n * 22.4],
                        n: ['{V} ÷ 22,4', (x) => x.V / 22.4],
                    },
                    notas: ['CNTP: 0 °C e 1 atm; 1 mol de qualquer gás ocupa 22,4 L', 'Fora das CNTP, use P · V = n · R · T (Física 2 · Gases)'],
                },
            ],
        });
    }
}
