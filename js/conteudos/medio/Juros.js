/**
 * Juros simples e compostos: montante e juros, com a planilha período a período
 * e o gráfico comparando juros simples (função afim) e compostos (função exponencial).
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

        (valores.tipo === 'simples' ? this.simples(C, i, t, resultado) : this.compostos(C, i, t, resultado));
        Juros.planilha(C, i, t, resultado);
        // Valores grandes no eixo y não cabem: o gráfico usa milhares de reais.
        const escala = C * (1 + i) ** t >= 1000 ? 1000 : 1;
        resultado.passo(`No gráfico, a reta é a dos juros simples e a curva é a dos compostos${escala > 1 ? ' (eixo y em milhares de reais: 2 = R$ 2.000)' : ''}; o eixo x é o tempo.`, null);
        return resultado.comGrafico({
            intervaloX: [0, t],
            funcoes: [(x) => (C * (1 + i * x)) / escala, (x) => (C * (1 + i) ** x) / escala],
            pontos: [
                { x: t, y: (C * (1 + i * t)) / escala, rotulo: '' },
                { x: t, y: (C * (1 + i) ** t) / escala, rotulo: '' },
            ],
        });
    }

    /** Planilha: montante dos dois tipos de juros em cada período, e a leitura do gráfico. */
    static planilha(C, i, t, resultado) {
        const R = Formatador.moeda;
        const f = Formatador.numero;
        // Na planilha o "R$" fica só no cabeçalho, para a tabela caber no celular.
        const dinheiro = (valor) => R(valor).replace(/^R\$\s*/, '');
        if (Number.isInteger(t) && t <= 36) {
            const linhas = Array.from({ length: t + 1 }, (_, k) =>
                `<tr><td>${k}</td><td>${dinheiro(C * (1 + i * k))}</td><td>${dinheiro(C * (1 + i) ** k)}</td></tr>`).join('');
            resultado.passo(
                `Planilha período a período (valores em R$):<table class="tabela-juros"><thead><tr><th>t</th><th>Simples</th><th>Compostos</th></tr></thead><tbody>${linhas}</tbody></table>`,
                null
            );
        }
        resultado
            .passo(`Juros simples: M(t) = ${f(C)} + ${f(C * i)}·t é uma <b>função afim</b> (o gráfico é uma reta): soma ${R(C * i)} a cada período.`)
            .passo(`Juros compostos: M(t) = ${f(C)} · ${f(1 + i)}<sup>t</sup> é uma <b>função exponencial</b> (o gráfico é uma curva): multiplica por ${f(1 + i)} a cada período.`)
            .passo('No gráfico, as duas começam juntas; depois de 1 período os compostos passam os simples e a diferença só aumenta.');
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

        return resultado
            .passo(`Nos juros simples o montante seria ${R(C + C * i * t)}.`)
            .definirResposta(`Montante = <mark>${R(montante)}</mark> &nbsp; Juros = <mark>${R(juros)}</mark>`);
    }
}
