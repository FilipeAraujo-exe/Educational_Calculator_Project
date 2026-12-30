/**
 * Química: coeficiente de solubilidade.
 *   m(máx) = Cs · m(água) ÷ 100      precipitado = m(adicionada) − m(máx)
 */
class Solubilidade extends CalculadoraDeFormulas {
    constructor() {
        const p = CalculadoraDeFormulas.positiva;
        const classificar = (adicionada, maxima) => (adicionada < maxima - 1e-9 ? 'insaturada' : adicionada <= maxima + 1e-9 ? 'saturada' : 'saturada com corpo de fundo (precipitado)');
        super({
            id: 'solubilidade',
            area: 'quimica',
            nivel: 2,
            nome: 'Coeficiente de solubilidade',
            descricao: 'Quanto de soluto dissolve numa massa de água, se a solução fica insaturada, saturada ou com corpo de fundo, e quanto precipita ao resfriar.',
            dica: 'O coeficiente de solubilidade (Cs) é a massa máxima que dissolve em 100 g de água naquela temperatura. Ele sai da curva de solubilidade.',
            tipos: [
                {
                    id: 'dissolve',
                    nome: 'Quanto dissolve: m(máx) = Cs · m(água) ÷ 100',
                    formula: 'm<sub>máx</sub> = Cs · m<sub>água</sub> ÷ 100',
                    variaveis: [p('mx', 'm(máx)', 'Massa máxima que dissolve', 'g', ''), p('Cs', 'Cs', 'Coeficiente de solubilidade', 'g/100 g de água', '36'), p('ma', 'm(água)', 'Massa de água', 'g', '250'), p('ad', 'm(adicionada)', 'Massa de soluto colocada', 'g', '100')],
                    isolar: {
                        mx: ['{Cs} · {ma} ÷ 100', (x) => (x.Cs * x.ma) / 100],
                        ma: ['100 · {mx} ÷ {Cs}', (x) => (100 * x.mx) / x.Cs],
                        Cs: ['100 · {mx} ÷ {ma}', (x) => (100 * x.mx) / x.ma],
                    },
                    notas: ['Exemplo: sal de cozinha (NaCl) a 20 °C, Cs ≅ 36 g/100 g de água'],
                    extras({ x, resultado, f }) {
                        const tipo = classificar(x.ad, x.mx);
                        resultado.passo(`Colocando ${f(x.ad)} g: solução <b>${tipo}</b>`);
                        if (x.ad > x.mx) resultado.passo(`Corpo de fundo: ${f(x.ad)} − ${f(x.mx)} = ${f(x.ad - x.mx)} g não dissolvem`);
                        else if (x.ad < x.mx) resultado.passo(`Ainda dá para dissolver ${f(x.mx - x.ad)} g`);
                    },
                },
                {
                    id: 'resfriamento',
                    nome: 'Ao resfriar: precipita m = (Cs₁ − Cs₂) · m(água) ÷ 100',
                    formula: 'm<sub>precipitada</sub> = (Cs₁ − Cs₂) · m<sub>água</sub> ÷ 100',
                    variaveis: [p('mp', 'm(precipitada)', 'Massa que precipita', 'g', ''), p('Cs1', 'Cs₁', 'Solubilidade na temperatura maior', 'g/100 g de água', '110'), p('Cs2', 'Cs₂', 'Solubilidade na temperatura menor', 'g/100 g de água', '32'), p('ma', 'm(água)', 'Massa de água', 'g', '50')],
                    isolar: {
                        mp: ['({Cs1} − {Cs2}) · {ma} ÷ 100', (x) => ((x.Cs1 - x.Cs2) * x.ma) / 100],
                        ma: ['100 · {mp} ÷ ({Cs1} − {Cs2})', (x) => (100 * x.mp) / (x.Cs1 - x.Cs2)],
                    },
                    validar(x) {
                        if (x.Cs2 >= x.Cs1) throw new ErroEntrada('Cs₂ precisa ser menor que Cs₁ (a solubilidade cai ao resfriar).');
                    },
                    notas: ['Vale para solução saturada na temperatura maior', 'Exemplo: KNO₃ de 60 °C (110 g) para 20 °C (32 g)', 'Para a maioria dos sólidos, a solubilidade aumenta com a temperatura; para gases, diminui'],
                },
                {
                    id: 'massa-solucao',
                    nome: 'Solução saturada: soluto = Cs · m(solução) ÷ (100 + Cs)',
                    formula: 'm<sub>soluto</sub> = Cs · m<sub>solução</sub> ÷ (100 + Cs)',
                    variaveis: [p('ms', 'm(soluto)', 'Massa de soluto', 'g', ''), p('Cs', 'Cs', 'Coeficiente de solubilidade', 'g/100 g de água', '36'), p('msol', 'm(solução)', 'Massa da solução saturada', 'g', '272')],
                    isolar: {
                        ms: ['{Cs} · {msol} ÷ (100 + {Cs})', (x) => (x.Cs * x.msol) / (100 + x.Cs)],
                        msol: ['{ms} · (100 + {Cs}) ÷ {Cs}', (x) => (x.ms * (100 + x.Cs)) / x.Cs],
                    },
                    notas: ['100 g de água + Cs g de soluto = (100 + Cs) g de solução saturada'],
                    extras({ x, resultado, f }) {
                        resultado.passo(`Água: ${f(x.msol)} − ${f(x.ms)} = ${f(x.msol - x.ms)} g`);
                    },
                },
            ],
        });
    }
}
