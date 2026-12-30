/**
 * Física 3 · Eletricidade e Magnetismo: geradores e circuitos RC.
 *   U = ε − r · i      i = ε ÷ (R + r)      q = C · ε · (1 − e^(−t/RC))      q = q₀ · e^(−t/RC)      τ = R · C
 */
class Circuitos extends CalculadoraDeFormulas {
    constructor() {
        const p = CalculadoraDeFormulas.positiva;
        super({
            id: 'circuitos',
            area: 'fisica',
            nivel: 3,
            nome: 'Geradores e circuito RC',
            descricao: 'Força eletromotriz e resistência interna do gerador, lei de Ohm generalizada (Pouillet), potências do gerador e carga e descarga de capacitor (circuito RC).',
            dica: 'ε é a força eletromotriz (tensão “de fábrica”) da pilha ou bateria; r é a resistência interna. Leis de Kirchhoff: a soma das correntes num nó é zero e a soma das tensões numa malha é zero.',
            tipos: [
                {
                    id: 'gerador',
                    nome: 'Gerador: U = ε − r · i',
                    formula: 'U = ε − r · i',
                    variaveis: [p('U', 'U', 'Tensão nos terminais', 'V', ''), p('e', 'ε', 'Força eletromotriz', 'V', '12'), p('r', 'r', 'Resistência interna', 'Ω', '0,5'), p('i', 'i', 'Corrente', 'A', '2')],
                    isolar: {
                        U: ['{e} − {r} · {i}', (x) => x.e - x.r * x.i],
                        r: ['({e} − {U}) ÷ {i}', (x) => (x.e - x.U) / x.i],
                        e: ['{U} + {r} · {i}', (x) => x.U + x.r * x.i],
                    },
                    notas: ['Corrente de curto-circuito: i = ε ÷ r', 'Receptor (motor): U = ε′ + r′ · i'],
                    extras({ x, resultado, f }) {
                        resultado.passo(`Potência total: ε · i = ${f(x.e * x.i)} W; útil: U · i = ${f(x.U * x.i)} W; perdida: r · i² = ${f(x.r * x.i ** 2)} W; rendimento η = U ÷ ε = ${Formatador.porcento(x.U / x.e)}`);
                    },
                },
                {
                    id: 'pouillet',
                    nome: 'Circuito simples: i = ε ÷ (R + r)',
                    formula: 'i = ε ÷ (R + r)',
                    variaveis: [p('i', 'i', 'Corrente', 'A', ''), p('e', 'ε', 'Força eletromotriz', 'V', '12'), p('R', 'R', 'Resistência externa', 'Ω', '5,5'), p('r', 'r', 'Resistência interna', 'Ω', '0,5')],
                    isolar: {
                        i: ['{e} ÷ ({R} + {r})', (x) => x.e / (x.R + x.r)],
                        R: ['{e} ÷ {i} − {r}', (x) => x.e / x.i - x.r],
                        e: ['{i} · ({R} + {r})', (x) => x.i * (x.R + x.r)],
                    },
                    notas: ['Potência máxima transferida quando R = r', 'Amperímetro ideal: resistência zero, em série; voltímetro ideal: resistência infinita, em paralelo'],
                },
                {
                    id: 'carga',
                    nome: 'Carregando (RC): q = C · ε · (1 − e^(−t ÷ RC))',
                    formula: 'q = C · ε · (1 − e<sup>−t ÷ RC</sup>)',
                    variaveis: [p('q', 'q', 'Carga no capacitor', 'C', ''), p('C', 'C', 'Capacitância', 'F', '100 × 10^-6'), p('e', 'ε', 'Força eletromotriz', 'V', '12'), p('t', 't', 'Tempo', 's', '1'), p('R', 'R', 'Resistência', 'Ω', '10000')],
                    isolar: {
                        q: ['{C} · {e} · (1 − e<sup>−{t} ÷ ({R} · {C})</sup>)', (x) => x.C * x.e * (1 - Math.exp(-x.t / (x.R * x.C)))],
                        t: ['−{R} · {C} · ln(1 − {q} ÷ ({C} · {e}))', (x) => {
                            if (x.q >= x.C * x.e) throw new ErroEntrada('A carga não chega a C · ε: ela só se aproxima desse valor.');
                            return -x.R * x.C * Math.log(1 - x.q / (x.C * x.e));
                        }],
                    },
                    notas: ['Constante de tempo τ = R · C: em t = τ o capacitor tem 63% da carga final', 'Corrente: i = (ε ÷ R) · e<sup>−t ÷ RC</sup>'],
                    extras({ x, resultado, f }) {
                        resultado.passo(`τ = R · C = ${f(x.R * x.C)} s; carga final C · ε = ${CalculadoraDeFormulas.numero(x.C * x.e)} C (${f((x.q / (x.C * x.e)) * 100)}% atingido)`);
                    },
                },
                {
                    id: 'descarga',
                    nome: 'Descarregando (RC): q = q₀ · e^(−t ÷ RC)',
                    formula: 'q = q₀ · e<sup>−t ÷ RC</sup>',
                    variaveis: [p('q', 'q', 'Carga restante', 'C', ''), p('q0', 'q₀', 'Carga inicial', 'C', '1,2 × 10^-3'), p('t', 't', 'Tempo', 's', '1'), p('R', 'R', 'Resistência', 'Ω', '10000'), p('C', 'C', 'Capacitância', 'F', '100 × 10^-6')],
                    isolar: {
                        q: ['{q0} · e<sup>−{t} ÷ ({R} · {C})</sup>', (x) => x.q0 * Math.exp(-x.t / (x.R * x.C))],
                        t: ['{R} · {C} · ln({q0} ÷ {q})', (x) => x.R * x.C * Math.log(x.q0 / x.q)],
                    },
                    notas: ['Em t = τ sobra 37% da carga'],
                },
                {
                    id: 'constante',
                    nome: 'Constante de tempo: τ = R · C',
                    formula: 'τ = R · C',
                    variaveis: [p('tau', 'τ', 'Constante de tempo', 's', ''), p('R', 'R', 'Resistência', 'Ω', '10000'), p('C', 'C', 'Capacitância', 'F', '100 × 10^-6')],
                    isolar: {
                        tau: ['{R} · {C}', (x) => x.R * x.C],
                        R: ['{tau} ÷ {C}', (x) => x.tau / x.C],
                        C: ['{tau} ÷ {R}', (x) => x.tau / x.R],
                    },
                },
            ],
        });
    }
}
