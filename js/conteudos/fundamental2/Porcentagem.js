/**
 * Porcentagem de um valor, aumento, desconto, razão percentual e variação.
 */
class Porcentagem extends Conteudo {
    /** Rótulos dos campos para cada tipo de cálculo. */
    static ROTULOS = {
        de: { a: 'Porcentagem (%)', b: 'Valor' },
        aumento: { a: 'Valor inicial', b: 'Aumento (%)' },
        desconto: { a: 'Valor inicial', b: 'Desconto (%)' },
        quanto: { a: 'Parte', b: 'Total' },
        variacao: { a: 'Valor inicial', b: 'Valor final' },
    };

    constructor() {
        super({
            id: 'porcentagem',
            nivel: 2,
            nome: 'Porcentagem',
            descricao: 'Porcentagem de um valor, aumento, desconto e variação percentual.',
            campos: [
                Campo.selecao('tipo', 'O que você quer calcular?', [
                    ['de', 'x% de um valor'],
                    ['aumento', 'valor com aumento'],
                    ['desconto', 'valor com desconto'],
                    ['quanto', 'quantos % uma parte é do total'],
                    ['variacao', 'variação percentual'],
                ], 'desconto'),
                Campo.numero('a', 'Valor inicial', '250'),
                Campo.numero('b', 'Desconto (%)', '20'),
            ],
        });
    }

    rotulos(valores) {
        return Porcentagem.ROTULOS[valores.tipo];
    }

    calcular(valores) {
        const rotulos = this.rotulos(valores);
        const a = Leitor.numero(valores.a, rotulos.a);
        const b = Leitor.numero(valores.b, rotulos.b);

        switch (valores.tipo) {
            case 'de': return this.porcentagemDe(a, b);
            case 'aumento': return this.aumentoOuDesconto(a, b, true);
            case 'desconto': return this.aumentoOuDesconto(a, b, false);
            case 'quanto': return this.quantoPorCento(a, b);
            default: return this.variacao(a, b);
        }
    }

    porcentagemDe(pct, valor) {
        const f = Formatador.numero;
        const r = (pct / 100) * valor;
        return new Resultado(`${f(pct)}% de ${f(valor)} = <mark>${f(r)}</mark>`)
            .passo(`${f(pct)}% significa ${f(pct)} de cada 100: ${Formatador.fracaoBruta(pct, 100)}`)
            .passo(`${Formatador.fracaoBruta(pct, 100)} × ${f(valor)} = ${f(pct * valor)} ÷ 100 = <b>${f(r)}</b>`);
    }

    aumentoOuDesconto(valor, pct, aumento) {
        const f = Formatador.numero;
        const diferenca = (valor * pct) / 100;
        const novo = aumento ? valor + diferenca : valor - diferenca;
        const fator = 1 + (aumento ? pct : -pct) / 100;

        return new Resultado(`Valor ${aumento ? 'com aumento' : 'com desconto'}: <mark>${f(novo)}</mark> (${aumento ? '+' : '−'}${f(diferenca)})`)
            .passo(`${aumento ? 'Aumento' : 'Desconto'}: ${f(pct)}% de ${f(valor)} = ${f(pct)} ÷ 100 × ${f(valor)} = ${f(diferenca)}`)
            .passo(`Novo valor: ${f(valor)} ${aumento ? '+' : '−'} ${f(diferenca)} = <b>${f(novo)}</b>`)
            .passo(`Atalho: ${f(valor)} × ${f(fator)} = ${f(novo)} (multiplique por ${f(fator)})`);
    }

    quantoPorCento(parte, total) {
        const f = Formatador.numero;
        if (total === 0) throw new ErroEntrada('O total não pode ser zero.');
        const r = (parte / total) * 100;
        return new Resultado(`${f(parte)} é <mark>${f(r)}%</mark> de ${f(total)}`)
            .passo(`Divida a parte pelo total: ${f(parte)} ÷ ${f(total)} = ${f(parte / total)}`)
            .passo(`Multiplique por 100: ${f(parte / total)} × 100 = <b>${f(r)}%</b>`);
    }

    variacao(inicial, final) {
        const f = Formatador.numero;
        if (inicial === 0) throw new ErroEntrada('O valor inicial não pode ser zero.');
        const r = ((final - inicial) / inicial) * 100;
        return new Resultado(`${r >= 0 ? 'Aumento' : 'Redução'} de <mark>${f(Math.abs(r))}%</mark>`)
            .passo(`Diferença: ${f(final)} − ${f(inicial)} = ${f(final - inicial)}`)
            .passo(`Divida pelo valor inicial: ${f(final - inicial)} ÷ ${f(inicial)} = ${f((final - inicial) / inicial)}`)
            .passo(`Multiplique por 100: <b>${f(r)}%</b>`);
    }
}
