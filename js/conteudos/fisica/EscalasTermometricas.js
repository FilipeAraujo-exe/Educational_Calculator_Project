/**
 * Física 2 · Termologia: escalas Celsius, Fahrenheit e Kelvin.
 *   C ÷ 5 = (F − 32) ÷ 9      K = C + 273      ΔC ÷ 5 = ΔF ÷ 9
 */
class EscalasTermometricas extends CalculadoraDeFormulas {
    constructor() {
        const v = CalculadoraDeFormulas.variavel;
        const kelvin = (padrao) => v('K', 'K', 'Temperatura em kelvin', 'K', padrao, { positivo: true });
        const notas = ['Água congela: 0 °C = 32 °F = 273 K', 'Água ferve: 100 °C = 212 °F = 373 K', 'Zero absoluto: 0 K = −273 °C (valor exato: −273,15 °C)'];
        super({
            id: 'escalas-termometricas',
            area: 'fisica',
            nivel: 2,
            nome: 'Escalas termométricas (°C, °F e K)',
            descricao: 'Conversão de temperatura entre Celsius, Fahrenheit e Kelvin e de variação de temperatura, com a fórmula de cada escala.',
            dica: 'Kelvin não usa grau: escreve-se 300 K, e não 300 °K. Não existe temperatura em kelvin negativa.',
            tipos: [
                {
                    id: 'cf',
                    nome: 'Celsius e Fahrenheit',
                    formula: 'C ÷ 5 = (F − 32) ÷ 9',
                    variaveis: [v('C', 'C', 'Temperatura em Celsius', '°C', '25'), v('F', 'F', 'Temperatura em Fahrenheit', '°F', '77')],
                    isolar: {
                        F: ['9 · {C} ÷ 5 + 32', (x) => (9 * x.C) / 5 + 32],
                        C: ['5 · ({F} − 32) ÷ 9', (x) => (5 * (x.F - 32)) / 9],
                    },
                    notas,
                },
                {
                    id: 'ck',
                    nome: 'Celsius e Kelvin',
                    formula: 'K = C + 273',
                    variaveis: [kelvin('298'), v('C', 'C', 'Temperatura em Celsius', '°C', '25')],
                    isolar: {
                        K: ['{C} + 273', (x) => x.C + 273],
                        C: ['{K} − 273', (x) => x.K - 273],
                    },
                    notas,
                },
                {
                    id: 'fk',
                    nome: 'Fahrenheit e Kelvin',
                    formula: '(F − 32) ÷ 9 = (K − 273) ÷ 5',
                    variaveis: [v('F', 'F', 'Temperatura em Fahrenheit', '°F', '77'), kelvin('298')],
                    isolar: {
                        K: ['5 · ({F} − 32) ÷ 9 + 273', (x) => (5 * (x.F - 32)) / 9 + 273],
                        F: ['9 · ({K} − 273) ÷ 5 + 32', (x) => (9 * (x.K - 273)) / 5 + 32],
                    },
                    notas,
                },
                {
                    id: 'variacao',
                    nome: 'Variação de temperatura (ΔC e ΔF)',
                    formula: 'ΔC ÷ 5 = ΔF ÷ 9',
                    variaveis: [v('dC', 'ΔC', 'Variação em Celsius', '°C', '20'), v('dF', 'ΔF', 'Variação em Fahrenheit', '°F', '36')],
                    isolar: {
                        dF: ['9 · {dC} ÷ 5', (x) => (9 * x.dC) / 5],
                        dC: ['5 · {dF} ÷ 9', (x) => (5 * x.dF) / 9],
                    },
                    notas: ['Variação em kelvin é igual à variação em Celsius: ΔK = ΔC', 'Na variação, o 32 e o 273 não entram'],
                },
            ],
        });
    }
}
