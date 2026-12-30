/**
 * Química: espontaneidade das reações pela energia livre de Gibbs.
 *   ΔG = ΔH − T · ΔS (ΔH em kJ, ΔS em J/K: divide por 1000)
 */
class Espontaneidade extends CalculadoraDeFormulas {
    constructor() {
        const v = CalculadoraDeFormulas.variavel;
        const p = CalculadoraDeFormulas.positiva;
        const conclusao = (dG) => (dG < -1e-9 ? 'espontânea' : dG > 1e-9 ? 'não espontânea (a reação inversa é que é espontânea)' : 'em equilíbrio');
        super({
            id: 'espontaneidade',
            area: 'quimica',
            nivel: 2,
            nome: 'Espontaneidade (energia livre de Gibbs)',
            descricao: 'Diz se uma reação é espontânea pela energia livre de Gibbs (ΔG = ΔH − T · ΔS) e calcula a temperatura em que ela passa a ser (ou deixa de ser) espontânea.',
            dica: 'ΔH em kJ e ΔS em J/K (como nas tabelas); a conta converte ΔS para kJ/K. Temperatura em kelvin (°C + 273).',
            tipos: [
                {
                    id: 'gibbs',
                    nome: 'ΔG = ΔH − T · ΔS',
                    formula: 'ΔG = ΔH − T · ΔS',
                    variaveis: [v('dG', 'ΔG', 'Energia livre de Gibbs', 'kJ', ''), v('dH', 'ΔH', 'Variação de entalpia', 'kJ', '-92'), p('T', 'T', 'Temperatura', 'K', '298'), v('dS', 'ΔS', 'Variação de entropia', 'J/K', '-199')],
                    isolar: {
                        dG: ['{dH} − {T} · {dS} ÷ 1000', (x) => x.dH - (x.T * x.dS) / 1000],
                        dH: ['{dG} + {T} · {dS} ÷ 1000', (x) => x.dG + (x.T * x.dS) / 1000],
                        dS: ['1000 · ({dH} − {dG}) ÷ {T}', (x) => (1000 * (x.dH - x.dG)) / x.T],
                    },
                    notas: ['Exemplo: síntese da amônia (N₂ + 3 H₂ → 2 NH₃) a 25 °C', 'ΔG < 0: espontânea; ΔG = 0: equilíbrio; ΔG > 0: não espontânea'],
                    extras({ x, resultado, f }) {
                        resultado.passo(`ΔG ${x.dG < 0 ? '< 0' : x.dG > 0 ? '> 0' : '= 0'}: reação ${conclusao(x.dG)}`);
                        const sinal = `${x.dH < 0 ? 'ΔH < 0' : 'ΔH > 0'} e ${x.dS < 0 ? 'ΔS < 0' : 'ΔS > 0'}`;
                        const regra = x.dH < 0 && x.dS > 0 ? 'espontânea em qualquer temperatura'
                            : x.dH > 0 && x.dS < 0 ? 'nunca espontânea'
                                : x.dH < 0 ? `espontânea só abaixo de ${f((1000 * x.dH) / x.dS)} K`
                                    : `espontânea só acima de ${f((1000 * x.dH) / x.dS)} K`;
                        resultado.passo(`Com ${sinal}: ${regra}`);
                    },
                },
                {
                    id: 'temperatura',
                    nome: 'Temperatura de inversão: T = ΔH ÷ ΔS (ΔG = 0)',
                    formula: 'T = ΔH ÷ ΔS (com ΔS em kJ/K)',
                    variaveis: [p('T', 'T', 'Temperatura em que ΔG = 0', 'K', ''), v('dH', 'ΔH', 'Variação de entalpia', 'kJ', '178'), v('dS', 'ΔS', 'Variação de entropia', 'J/K', '160')],
                    isolar: {
                        T: ['1000 · {dH} ÷ {dS}', (x) => (1000 * x.dH) / x.dS],
                    },
                    validar(x) {
                        if (x.dH * x.dS <= 0) throw new ErroEntrada('ΔH e ΔS precisam ter o mesmo sinal; com sinais diferentes a reação é sempre (ou nunca) espontânea.');
                    },
                    notas: ['Exemplo: decomposição do calcário (CaCO₃ → CaO + CO₂)'],
                    extras({ x, resultado, f }) {
                        resultado.passo(`${x.dH > 0 ? 'Acima' : 'Abaixo'} de ${f(x.T)} K (${f(x.T - 273)} °C) a reação é espontânea`);
                    },
                },
            ],
        });
    }
}
