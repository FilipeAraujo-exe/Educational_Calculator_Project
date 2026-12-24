/**
 * Educação financeira: impostos (ICMS, IPVA, IPTU, Imposto de Renda)
 * e financiamento com parcelas iguais (tabela Price), com planilha.
 */
class TributosFinanciamento extends Conteudo {
    static EXEMPLOS = {
        imposto: ['50000', '4', ''],
        ir: ['4000', '15', '380'],
        financiamento: ['10000', '2', '12'],
    };

    static LIMITE_DE_LINHAS = 36;

    constructor() {
        super({
            id: 'tributos',
            nivel: 3,
            nome: 'Impostos e financiamento',
            descricao: 'ICMS, IPVA, IPTU, Imposto de Renda e parcelas de um financiamento, com planilha.',
            campos: [
                Campo.selecao('tipo', 'O que você quer calcular?', [
                    ['imposto', 'ICMS, IPVA ou IPTU'],
                    ['ir', 'Imposto de Renda'],
                    ['financiamento', 'financiamento (Price)'],
                ], 'imposto'),
                Campo.numero('m1', 'Valor (R$)', '50000', { positivo: true }),
                Campo.numero('m2', 'Alíquota (%)', '4', { positivo: true }),
                Campo.numero('m3', 'Parcela a deduzir (R$)', '', { positivo: true }),
            ],
        });
    }

    rotulos(valores) {
        switch (valores.tipo) {
            case 'imposto': return { m1: 'Valor do produto, veículo ou imóvel (R$)', m2: 'Alíquota (%)', m3: null };
            case 'ir': return { m1: 'Base de cálculo mensal (R$)', m2: 'Alíquota da faixa (%)', m3: 'Parcela a deduzir da faixa (R$)' };
            default: return { m1: 'Valor financiado (R$)', m2: 'Taxa de juros (% ao mês)', m3: 'Número de parcelas' };
        }
    }

    ajustarValores(valores, campoAlterado) {
        if (campoAlterado === 'tipo') {
            [valores.m1, valores.m2, valores.m3] = TributosFinanciamento.EXEMPLOS[valores.tipo];
        }
        return valores;
    }

    calcular(valores) {
        const rotulos = this.rotulos(valores);
        const ler = (id) => Leitor.numero(valores[id], rotulos[id]);

        switch (valores.tipo) {
            case 'imposto': return this.imposto(ler('m1'), ler('m2'));
            case 'ir': return this.impostoDeRenda(ler('m1'), ler('m2'), ler('m3'));
            default: return this.financiamento(ler('m1'), ler('m2'), Leitor.inteiro(valores.m3, rotulos.m3));
        }
    }

    imposto(valor, aliquota) {
        const R = Formatador.moeda;
        const f = Formatador.numero;
        if (valor < 0 || aliquota < 0) throw new ErroEntrada('Use valores positivos.');
        const imposto = (valor * aliquota) / 100;

        return new Resultado(`Imposto = <mark>${R(imposto)}</mark>`)
            .passo(`Imposto = valor × alíquota = ${R(valor)} × ${f(aliquota)}% = ${R(valor)} × ${f(aliquota / 100)} = <b>${R(imposto)}</b>`)
            .passo('IPVA: a base é o valor venal do veículo (tabela do governo). IPTU: o valor venal do imóvel. ICMS: o valor do produto ou serviço.')
            .passo(`Se pagar em 10 parcelas iguais: ${R(imposto / 10)} cada.`)
            .passo('As alíquotas mudam de estado para estado e de cidade para cidade. Este é o cálculo simplificado usado em sala de aula.');
    }

    impostoDeRenda(base, aliquota, deducao) {
        const R = Formatador.moeda;
        const f = Formatador.numero;
        const bruto = (base * aliquota) / 100;
        const imposto = Math.max(bruto - deducao, 0);
        const efetiva = base > 0 ? (imposto / base) * 100 : 0;

        return new Resultado(`Imposto de Renda = <mark>${R(imposto)}</mark> &nbsp; Alíquota efetiva = <mark>${f(efetiva)}%</mark>`)
            .passo('Procure na tabela do ano a faixa em que a base de cálculo se encaixa. Ela dá a alíquota e a parcela a deduzir.')
            .passo(`Imposto = base × alíquota − parcela a deduzir`)
            .passo(`= ${R(base)} × ${f(aliquota)}% − ${R(deducao)} = ${R(bruto)} − ${R(deducao)} = <b>${R(imposto)}</b>`)
            .passo(`Alíquota efetiva (o que de fato se paga): ${R(imposto)} ÷ ${R(base)} × 100 = ${f(efetiva)}%, menor que a da faixa (${f(aliquota)}%).`)
            .passo('Os valores da tabela mudam com o tempo: confira a tabela atual da Receita Federal.');
    }

    financiamento(valor, taxaPercentual, parcelas) {
        const R = Formatador.moeda;
        const f = Formatador.numero;
        if (valor <= 0) throw new ErroEntrada('O valor financiado deve ser maior que zero.');
        if (parcelas < 1 || parcelas > 480) throw new ErroEntrada('Use de 1 a 480 parcelas.');
        if (taxaPercentual < 0) throw new ErroEntrada('A taxa de juros não pode ser negativa.');

        const i = taxaPercentual / 100;
        const prestacao = i === 0 ? valor / parcelas : (valor * i) / (1 - (1 + i) ** -parcelas);
        const totalPago = prestacao * parcelas;

        const resultado = new Resultado(`Parcela = <mark>${R(prestacao)}</mark> &nbsp; Total pago = <mark>${R(totalPago)}</mark>`)
            .passo('Tabela Price (parcelas iguais): P = V · i ÷ (1 − (1 + i)⁻ⁿ)')
            .passo(i === 0
                ? `Sem juros, é só dividir: P = ${R(valor)} ÷ ${parcelas} = <b>${R(prestacao)}</b>`
                : `P = ${f(valor)} · ${f(i)} ÷ (1 − ${f(1 + i)}<sup>−${parcelas}</sup>) = <b>${R(prestacao)}</b>`)
            .passo(`Total pago = ${parcelas} × ${R(prestacao)} = <b>${R(totalPago)}</b>`)
            .passo(`Juros pagos = ${R(totalPago)} − ${R(valor)} = <b>${R(totalPago - valor)}</b> (${f(((totalPago - valor) / valor) * 100)}% a mais que o valor financiado)`);

        resultado.passo(`Planilha do financiamento:${this.planilha(valor, i, prestacao, parcelas)}`);
        return resultado.passo('Em cada parcela, primeiro se pagam os juros do saldo; o resto (amortização) diminui a dívida.');
    }

    /** Planilha: juros, amortização e saldo devedor de cada parcela. */
    planilha(valor, i, prestacao, parcelas) {
        const R = Formatador.moeda;
        const limite = Math.min(parcelas, TributosFinanciamento.LIMITE_DE_LINHAS);
        let saldo = valor;
        let linhas = `<tr><td>0</td><td>—</td><td>—</td><td>—</td><td>${R(saldo)}</td></tr>`;

        for (let k = 1; k <= limite; k++) {
            const juros = saldo * i;
            const amortizacao = prestacao - juros;
            saldo = Math.max(saldo - amortizacao, 0);
            linhas += `<tr><td>${k}</td><td>${R(prestacao)}</td><td>${R(juros)}</td><td>${R(amortizacao)}</td><td>${R(saldo)}</td></tr>`;
        }

        const aviso = parcelas > limite ? `<p>Mostrando as ${limite} primeiras de ${parcelas} parcelas.</p>` : '';
        return (
            '<div class="planilha"><table>' +
            '<tr><th>Nº</th><th>Parcela</th><th>Juros</th><th>Amortização</th><th>Saldo devedor</th></tr>' +
            linhas +
            `</table></div>${aviso}`
        );
    }
}
