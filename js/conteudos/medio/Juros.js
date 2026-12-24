/**
 * Juros simples e compostos: montante e juros.
 */
class Juros extends Conteudo {
    constructor() {
        super({
            id: 'juros',
            nivel: 3,
            nome: 'Juros simples e compostos',
            descricao: 'Montante e juros. A taxa e o tempo devem estar na mesma unidade (mês com mês, ano com ano).',
            campos: [
                Campo.selecao('tipo', 'Tipo de juros', [
                    ['compostos', 'compostos'],
                    ['simples', 'simples'],
                ], 'compostos'),
                Campo.numero('capital', 'Capital (R$)', '1000', { positivo: true }),
                Campo.numero('taxa', 'Taxa (% por período)', '2', { positivo: true }),
                Campo.numero('tempo', 'Tempo (períodos)', '12', { positivo: true }),
            ],
        });
    }

    calcular(valores) {
        const C = Leitor.numero(valores.capital, 'Capital');
        const i = Leitor.numero(valores.taxa, 'Taxa') / 100;
        const t = Leitor.numero(valores.tempo, 'Tempo');

        const resultado = new Resultado()
            .passo(`Taxa em decimal: ${Formatador.numero(i * 100)}% = ${Formatador.numero(i)}`);

        return valores.tipo === 'simples'
            ? this.simples(C, i, t, resultado)
            : this.compostos(C, i, t, resultado);
    }

    simples(C, i, t, resultado) {
        const f = Formatador.numero;
        const R = Formatador.moeda;
        const juros = C * i * t;
        const montante = C + juros;

        return resultado
            .passo(`Juros simples: J = C · i · t = ${f(C)} · ${f(i)} · ${f(t)} = <b>${R(juros)}</b>`)
            .passo(`Montante: M = C + J = ${f(C)} + ${f(juros)} = <b>${R(montante)}</b>`)
            .passo(`Nos juros compostos o montante seria ${R(C * (1 + i) ** t)}.`)
            .definirResposta(`Montante = <mark>${R(montante)}</mark> &nbsp; Juros = <mark>${R(juros)}</mark>`);
    }

    compostos(C, i, t, resultado) {
        const f = Formatador.numero;
        const R = Formatador.moeda;
        const montante = C * (1 + i) ** t;
        const juros = montante - C;

        resultado
            .passo(`Montante: M = C · (1 + i)ᵗ = ${f(C)} · (${f(1 + i)})<sup>${f(t)}</sup> = ${f(C)} · ${f((1 + i) ** t)} = <b>${R(montante)}</b>`)
            .passo(`Juros: J = M − C = ${R(montante)} − ${R(C)} = <b>${R(juros)}</b>`);

        // Tabela de evolução para até 24 períodos
        if (Number.isInteger(t) && t <= 24) {
            const linhas = Array.from({ length: t }, (_, k) => `<span>${k + 1}: ${R(C * (1 + i) ** (k + 1))}</span>`);
            resultado.passo(`Evolução período a período:<div class="tabela">${linhas.join('')}</div>`);
        }

        return resultado
            .passo(`Nos juros simples o montante seria ${R(C + C * i * t)}.`)
            .definirResposta(`Montante = <mark>${R(montante)}</mark> &nbsp; Juros = <mark>${R(juros)}</mark>`);
    }
}
