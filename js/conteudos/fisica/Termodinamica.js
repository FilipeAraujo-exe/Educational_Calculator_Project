/**
 * Física 2 · Termologia: termodinâmica.
 *   Q = τ + ΔU      τ = p · ΔV      η = τ ÷ Q₁      η = 1 − T₂ ÷ T₁ (Carnot)
 */
class Termodinamica extends CalculadoraDeFormulas {
    constructor() {
        const v = CalculadoraDeFormulas.variavel;
        const p = CalculadoraDeFormulas.positiva;
        const porcentagem = ({ x, resultado }) => {
            resultado.passo(`Em porcentagem: η = ${Formatador.porcento(x.eta)}`);
        };
        super({
            id: 'termodinamica',
            area: 'fisica',
            nivel: 2,
            nome: 'Termodinâmica (1ª lei e máquinas térmicas)',
            descricao: 'Primeira lei da termodinâmica (Q = τ + ΔU), trabalho de um gás, rendimento de máquinas térmicas e ciclo de Carnot.',
            dica: 'Use joules (J) e kelvin (K). Rendimento é um número entre 0 e 1 (0,4 = 40%).',
            tipos: [
                {
                    id: 'primeira',
                    nome: '1ª lei: Q = τ + ΔU',
                    formula: 'Q = τ + ΔU',
                    variaveis: [v('Q', 'Q', 'Calor trocado', 'J', '500'), v('tau', 'τ', 'Trabalho do gás', 'J', '300'), v('dU', 'ΔU', 'Variação da energia interna', 'J', '200')],
                    isolar: {
                        dU: ['{Q} − {tau}', (x) => x.Q - x.tau],
                        Q: ['{tau} + {dU}', (x) => x.tau + x.dU],
                        tau: ['{Q} − {dU}', (x) => x.Q - x.dU],
                    },
                    notas: ['Q > 0: o gás recebe calor; τ > 0: o gás se expande; ΔU > 0: a temperatura sobe'],
                    extras({ x, resultado }) {
                        const partes = [];
                        if (x.Q) partes.push(x.Q > 0 ? 'recebeu calor' : 'cedeu calor');
                        if (x.tau) partes.push(x.tau > 0 ? 'se expandiu (realizou trabalho)' : 'foi comprimido (recebeu trabalho)');
                        if (x.dU) partes.push(x.dU > 0 ? 'esquentou (ΔU > 0)' : 'esfriou (ΔU < 0)');
                        if (partes.length) resultado.passo(`Ou seja, o gás ${partes.join(', ')}.`, null);
                    },
                },
                {
                    id: 'isobarico',
                    nome: 'Trabalho a pressão constante: τ = p · ΔV',
                    formula: 'τ = p · ΔV',
                    variaveis: [v('tau', 'τ', 'Trabalho', 'J', '600'), p('pr', 'p', 'Pressão', 'Pa', '200000'), v('dV', 'ΔV', 'Variação de volume', 'm³', '0,003')],
                    isolar: {
                        tau: ['{pr} · {dV}', (x) => x.pr * x.dV],
                        pr: ['{tau} ÷ {dV}', (x) => x.tau / x.dV],
                        dV: ['{tau} ÷ {pr}', (x) => x.tau / x.pr],
                    },
                    notas: ['1 L = 0,001 m³', 'No gráfico p × V, o trabalho é a área embaixo da curva'],
                },
                {
                    id: 'rendimento',
                    nome: 'Rendimento: η = τ ÷ Q₁',
                    formula: 'η = τ ÷ Q₁',
                    variaveis: [p('eta', 'η', 'Rendimento', '', '0,4'), p('tau', 'τ', 'Trabalho realizado', 'J', '400'), p('Q1', 'Q₁', 'Calor recebido da fonte quente', 'J', '1000')],
                    isolar: {
                        eta: ['{tau} ÷ {Q1}', (x) => x.tau / x.Q1],
                        tau: ['{eta} · {Q1}', (x) => x.eta * x.Q1],
                        Q1: ['{tau} ÷ {eta}', (x) => x.tau / x.eta],
                    },
                    notas: ['τ = Q₁ − Q₂ (Q₂ é o calor jogado na fonte fria)'],
                    extras({ x, resultado, f }) {
                        porcentagem({ x, resultado });
                        resultado.passo(`Calor jogado na fonte fria: Q₂ = Q₁ − τ = ${f(x.Q1)} − ${f(x.tau)} = ${f(x.Q1 - x.tau)} J`);
                    },
                },
                {
                    id: 'carnot',
                    nome: 'Carnot (rendimento máximo): η = 1 − T₂ ÷ T₁',
                    formula: 'η = 1 − T₂ ÷ T₁',
                    variaveis: [p('eta', 'η', 'Rendimento', '', '0,5'), p('T1', 'T₁', 'Temperatura da fonte quente', 'K', '600'), p('T2', 'T₂', 'Temperatura da fonte fria', 'K', '300')],
                    isolar: {
                        eta: ['1 − {T2} ÷ {T1}', (x) => 1 - x.T2 / x.T1],
                        T2: ['(1 − {eta}) · {T1}', (x) => (1 - x.eta) * x.T1],
                        T1: ['{T2} ÷ (1 − {eta})', (x) => x.T2 / (1 - x.eta)],
                    },
                    notas: ['Temperaturas em kelvin', 'Nenhuma máquina real chega ao rendimento de Carnot'],
                    extras: porcentagem,
                },
                {
                    id: 'refrigerador',
                    nome: 'Refrigerador (eficiência): K = Q₂ ÷ τ',
                    formula: 'K = Q₂ ÷ τ',
                    variaveis: [p('K', 'K', 'Eficiência do refrigerador', '', '4'), p('Q2', 'Q₂', 'Calor tirado da fonte fria', 'J', '2000'), p('tau', 'τ', 'Trabalho gasto', 'J', '500')],
                    isolar: {
                        K: ['{Q2} ÷ {tau}', (x) => x.Q2 / x.tau],
                        Q2: ['{K} · {tau}', (x) => x.K * x.tau],
                        tau: ['{Q2} ÷ {K}', (x) => x.Q2 / x.K],
                    },
                    notas: ['Refrigerador de Carnot: K = T₂ ÷ (T₁ − T₂)', 'Calor jogado para fora (atrás da geladeira): Q₁ = Q₂ + τ'],
                },
                {
                    id: 'entropia',
                    nome: 'Entropia (temperatura constante): ΔS = Q ÷ T',
                    formula: 'ΔS = Q ÷ T',
                    variaveis: [v('dS', 'ΔS', 'Variação de entropia', 'J/K', ''), v('Q', 'Q', 'Calor trocado', 'J', '33400'), p('T', 'T', 'Temperatura', 'K', '273')],
                    isolar: {
                        dS: ['{Q} ÷ {T}', (x) => x.Q / x.T],
                        Q: ['{dS} · {T}', (x) => x.dS * x.T],
                    },
                    notas: ['2ª lei: num sistema isolado, a entropia nunca diminui (ΔS ≥ 0)', 'Ex.: 100 g de gelo derretendo: Q = 100 · 334 = 33.400 J a 273 K', 'S = k · ln Ω (entropia e probabilidade)'],
                },
                {
                    id: 'entropia-gas',
                    nome: 'Entropia de um gás ideal: ΔS = n · cᵥ · ln(T₂ ÷ T₁) + n · R · ln(V₂ ÷ V₁)',
                    formula: 'ΔS = n · cᵥ · ln(T₂ ÷ T₁) + n · R · ln(V₂ ÷ V₁)',
                    variaveis: [v('dS', 'ΔS', 'Variação de entropia', 'J/K', ''), p('n', 'n', 'Número de mols', 'mol', '1'), p('cv', 'cᵥ', 'Calor específico molar a volume constante', 'J/(mol·K)', '12,47'), p('T1', 'T₁', 'Temperatura inicial', 'K', '300'), p('T2', 'T₂', 'Temperatura final', 'K', '300'), p('R', 'R', 'Constante dos gases', 'J/(mol·K)', '8,31'), p('V1', 'V₁', 'Volume inicial', 'L', '10'), p('V2', 'V₂', 'Volume final', 'L', '20')],
                    isolar: {
                        dS: ['{n} · {cv} · ln({T2} ÷ {T1}) + {n} · {R} · ln({V2} ÷ {V1})', (x) => x.n * x.cv * Math.log(x.T2 / x.T1) + x.n * x.R * Math.log(x.V2 / x.V1)],
                    },
                    notas: ['cᵥ = 3R/2 ≅ 12,47 (monoatômico); 5R/2 ≅ 20,8 (diatômico)'],
                },
                {
                    id: 'rendimento-calores',
                    nome: 'Rendimento pelos calores: η = 1 − Q₂ ÷ Q₁',
                    formula: 'η = 1 − Q₂ ÷ Q₁',
                    variaveis: [v('eta', 'η', 'Rendimento (0 a 1)', '', ''), p('Q2', 'Q₂', 'Calor rejeitado à fonte fria', 'J', '600'), p('Q1', 'Q₁', 'Calor recebido da fonte quente', 'J', '1000')],
                    isolar: {
                        eta: ['1 − {Q2} ÷ {Q1}', (x) => 1 - x.Q2 / x.Q1],
                        Q2: ['{Q1} · (1 − {eta})', (x) => x.Q1 * (1 - x.eta)],
                        Q1: ['{Q2} ÷ (1 − {eta})', (x) => x.Q2 / (1 - x.eta)],
                    },
                    notas: ['Trabalho: τ = Q₁ − Q₂', '2ª lei: nenhuma máquina tem η = 1 (sempre rejeita calor)'],
                    extras: porcentagem,
                },
                {
                    id: 'boltzmann',
                    nome: 'Entropia de Boltzmann: S = k · ln Ω',
                    formula: 'S = k · ln Ω',
                    variaveis: [p('S', 'S', 'Entropia', 'J/K', ''), p('k', 'k', 'Constante de Boltzmann', 'J/K', '1,38 × 10^-23'), p('W', 'Ω', 'Número de microestados', '', '1 × 10^20')],
                    isolar: {
                        S: ['{k} · ln {W}', (x) => x.k * Math.log(x.W)],
                        W: ['e<sup>{S} ÷ {k}</sup>', (x) => Math.exp(x.S / x.k)],
                    },
                    notas: ['Ω: de quantas maneiras as moléculas podem se arrumar com a mesma energia', '2ª lei: num sistema isolado, ΔS ≥ 0 (a entropia nunca diminui)', 'Processo reversível: ΔS = 0; irreversível: ΔS > 0'],
                },
            ],
        });
    }
}
