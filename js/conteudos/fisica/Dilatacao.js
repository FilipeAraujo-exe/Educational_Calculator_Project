/**
 * Física 2 · Termologia: dilatação térmica dos sólidos.
 *   ΔL = L₀ · α · ΔT      ΔA = A₀ · β · ΔT      ΔV = V₀ · γ · ΔT      (β = 2α, γ = 3α)
 */
class Dilatacao extends CalculadoraDeFormulas {
    constructor() {
        const v = CalculadoraDeFormulas.variavel;
        const p = CalculadoraDeFormulas.positiva;
        const tipo = (id, nome, D, inicial, coef, unidade, padroes, final) => ({
            id,
            nome,
            formula: `Δ${D} = ${D}₀ · ${coef} · ΔT`,
            variaveis: [
                v('dX', `Δ${D}`, 'Dilatação (quanto aumentou)', unidade, padroes[0]),
                p('X0', `${D}₀`, inicial, unidade, padroes[1]),
                v('k', coef, 'Coeficiente de dilatação', '°C⁻¹', padroes[2]),
                v('dT', 'ΔT', 'Variação de temperatura', '°C', padroes[3]),
            ],
            isolar: {
                dX: ['{X0} · {k} · {dT}', (x) => x.X0 * x.k * x.dT],
                dT: ['{dX} ÷ ({X0} · {k})', (x) => x.dX / (x.X0 * x.k)],
                k: ['{dX} ÷ ({X0} · {dT})', (x) => x.dX / (x.X0 * x.dT)],
                X0: ['{dX} ÷ ({k} · {dT})', (x) => x.dX / (x.k * x.dT)],
            },
            notas: [`${final}`, 'β = 2 · α e γ = 3 · α', 'Escreva o coeficiente como 1,2 × 10^-5 ou 0,000012'],
            extras({ x, resultado, f }) {
                resultado.passo(`Medida final: ${D} = ${D}₀ + Δ${D} = ${f(x.X0)} + ${CalculadoraDeFormulas.valor(x.dX)} = ${f(x.X0 + x.dX)} ${unidade}`);
            },
        });
        super({
            id: 'dilatacao',
            area: 'fisica',
            nivel: 2,
            nome: 'Dilatação térmica',
            descricao: 'Dilatação linear (ΔL = L₀ · α · ΔT), superficial e volumétrica dos sólidos, com o tamanho final.',
            dica: 'O coeficiente pode ser escrito como 1,2 × 10^-5 (ou 1,2x10^-5). A dilatação sai na mesma unidade do tamanho inicial.',
            tipos: [
                tipo('linear', 'Linear (comprimento): ΔL = L₀ · α · ΔT', 'L', 'Comprimento inicial', 'α', 'm', ['', '10', '1,2 × 10^-5', '50'], 'L = L₀ + ΔL (comprimento final)'),
                tipo('superficial', 'Superficial (área): ΔA = A₀ · β · ΔT', 'A', 'Área inicial', 'β', 'm²', ['', '2', '2,4 × 10^-5', '100'], 'A = A₀ + ΔA (área final)'),
                tipo('volumetrica', 'Volumétrica (volume): ΔV = V₀ · γ · ΔT', 'V', 'Volume inicial', 'γ', 'cm³', ['', '1000', '3,6 × 10^-5', '40'], 'V = V₀ + ΔV (volume final)'),
                {
                    id: 'coeficientes',
                    nome: 'Relação dos coeficientes: β = 2α; γ = 3α',
                    formula: 'β = 2 · α; γ = 3 · α',
                    variaveis: [p('gama', 'γ', 'Coeficiente volumétrico', '°C⁻¹', ''), p('alfa', 'α', 'Coeficiente linear', '°C⁻¹', '1,2 × 10^-5')],
                    isolar: {
                        gama: ['3 · {alfa}', (x) => 3 * x.alfa],
                        alfa: ['{gama} ÷ 3', (x) => x.gama / 3],
                    },
                    notas: ['Exemplo: aço (α ≅ 1,2 × 10⁻⁵ °C⁻¹)', 'Vale para sólidos que dilatam igual em todas as direções'],
                    extras({ x, resultado, f }) {
                        resultado.passo(`Coeficiente superficial: β = 2 · α = ${f(2 * x.alfa)} °C⁻¹`);
                    },
                },
            ],
        });
    }
}
