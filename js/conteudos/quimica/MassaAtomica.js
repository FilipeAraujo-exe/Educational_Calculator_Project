/**
 * Química: massa atômica média de um elemento pelos isótopos e suas abundâncias.
 *   MA = Σ (massa do isótopo × abundância) ÷ 100
 */
class MassaAtomica extends Conteudo {
    constructor() {
        super({
            id: 'massa-atomica',
            area: 'quimica',
            nivel: 1,
            nome: 'Massa atômica média (isótopos)',
            descricao: 'Massa atômica de um elemento pela média ponderada das massas dos isótopos e de suas abundâncias na natureza. Também acha a abundância que falta.',
            dica: 'Escreva cada isótopo como “massa abundância%”, separados por ponto e vírgula. Ex.: 35 75; 37 25. Se não souber uma abundância, escreva ? e informe a massa atômica média.',
            campos: [
                Campo.texto('lista', 'Isótopos: massa e abundância (%)', '35 75; 37 25', { largo: true }),
                Campo.numero('media', 'Massa atômica média (só se tiver ? na lista)', '', { positivo: true }),
            ],
        });
    }

    formulas() {
        return ['MA = (m₁ · %₁ + m₂ · %₂ + …) ÷ 100', 'As abundâncias somam 100%', 'Isótopos: mesmo número de prótons (Z), massas diferentes'];
    }

    calcular(valores) {
        const f = Formatador.numero;
        const isotopos = String(valores.lista || '').split(/[;\n]+/).map((p) => p.trim()).filter(Boolean).map((parte) => {
            const [m, a, ...resto] = parte.replace(/%/g, '').split(/\s+/);
            if (!a || resto.length) throw new ErroEntrada('Escreva cada isótopo como “massa abundância”, por exemplo: 35 75; 37 25');
            return [Leitor.numero(m, 'Massa do isótopo'), a === '?' ? null : Leitor.numero(a, 'Abundância')];
        });
        if (isotopos.length < 2) throw new ErroEntrada('Digite pelo menos dois isótopos.');
        const resultado = new Resultado();
        const faltam = isotopos.filter(([, a]) => a === null);
        if (faltam.length > 2) throw new ErroEntrada('Só dá para descobrir até duas abundâncias.');

        if (faltam.length === 1 && Leitor.vazio(valores.media)) {
            const somaA = isotopos.reduce((s, [, a]) => s + (a ?? 0), 0);
            faltam[0][1] = 100 - somaA;
            if (faltam[0][1] < 0) throw new ErroEntrada('As abundâncias passam de 100%.');
            resultado.passo(`As abundâncias somam 100%: a que falta é 100 − ${f(somaA)} = ${f(faltam[0][1])}%`);
            faltam.length = 0;
        }
        if (faltam.length) {
            if (Leitor.vazio(valores.media)) throw new ErroEntrada('Para achar a abundância que falta, informe a massa atômica média.');
            const MA = Leitor.numero(valores.media, 'Massa atômica média');
            const conhecidas = isotopos.filter(([, a]) => a !== null);
            const somaA = conhecidas.reduce((s, [, a]) => s + a, 0);
            const somaMA = conhecidas.reduce((s, [m, a]) => s + m * a, 0);
            const resto = 100 - somaA;
            if (faltam.length === 1) {
                faltam[0][1] = resto;
                resultado.passo(`As abundâncias somam 100%: a que falta é 100 − ${f(somaA)} = ${f(resto)}%`);
            } else {
                // x + y = resto; m₁x + m₂y = 100 · MA − somaMA
                const [[m1], [m2]] = faltam;
                const x = (100 * MA - somaMA - m2 * resto) / (m1 - m2);
                faltam[0][1] = x;
                faltam[1][1] = resto - x;
                resultado
                    .passo(`Chamando as abundâncias de x e y: x + y = ${f(resto)}`)
                    .passo(`${f(m1)} · x + ${f(m2)} · y = 100 · ${f(MA)}${somaMA ? ` − ${f(somaMA)}` : ''} → x ≅ ${f(x)}% e y ≅ ${f(resto - x)}%`);
            }
            if (faltam.some(([, a]) => a < 0 || a > 100)) throw new ErroEntrada('Com esses números a abundância sai fora de 0 a 100%. Confira a massa média.');
            return resultado.definirResposta(faltam.map(([m, a]) => `isótopo ${f(m)}: <mark>${f(a)}%</mark>`).join(' &nbsp; '));
        }

        const soma = isotopos.reduce((s, [, a]) => s + a, 0);
        if (Math.abs(soma - 100) > 0.5) resultado.passo(`Atenção: as abundâncias somam ${f(soma)}%, não 100%. A conta divide pela soma.`, null);
        const MA = isotopos.reduce((s, [m, a]) => s + m * a, 0) / soma;
        resultado.passo(`MA = (${isotopos.map(([m, a]) => `${f(m)} · ${f(a)}`).join(' + ')}) ÷ ${f(soma)} ${Formatador.igualOuAprox(MA)} u`);
        resultado.passo('A massa média fica mais perto do isótopo mais abundante.', null);
        return resultado.definirResposta(`MA ${Formatador.ehExato(MA) ? '=' : '≅'} <mark>${f(MA)}</mark> u`);
    }
}
