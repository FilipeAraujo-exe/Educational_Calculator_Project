/**
 * Taxas e índices acumulados (inflação, reajustes): multiplica os fatores.
 */
class TaxasAcumuladas extends Conteudo {
    constructor() {
        super({
            id: 'taxas-acumuladas',
            nivel: 3,
            nome: 'Taxas e índices acumulados',
            descricao: 'Junte taxas de vários períodos do jeito certo (inflação, reajustes) e corrija um valor.',
            campos: [
                Campo.texto('taxas', 'Taxas de cada período em % (separe por ;)', '0,5; 0,4; 0,6; 0,3', { largo: true }),
                Campo.numero('valor', 'Valor a corrigir (opcional)', '1000'),
            ],
            dica: 'Use número negativo para quedas, como −0,2 (deflação).',
        });
    }

    calcular(valores) {
        const f = Formatador.numero;
        const texto = String(valores.taxas || '');
        const taxas = Leitor.lista(texto.includes(';') ? texto : texto.replace(/\s+/g, ';'), 'Taxas');
        if (taxas.some((t) => t <= -100)) throw new ErroEntrada('Uma taxa não pode ser −100% ou menor.');

        const fatores = taxas.map((t) => 1 + t / 100);
        const produto = fatores.reduce((total, fator) => total * fator, 1);
        const acumulada = (produto - 1) * 100;
        const somaSimples = taxas.reduce((soma, t) => soma + t, 0);

        const resultado = new Resultado(`Taxa acumulada = <mark>${f(acumulada)}%</mark>`)
            .passo(`Transforme cada taxa em fator (1 + taxa ÷ 100): ${fatores.map(f).join(' · ')}`)
            .passo(`Multiplique os fatores: ${fatores.map(f).join(' × ')} = ${f(produto)}`)
            .passo(`Taxa acumulada = (${f(produto)} − 1) × 100 = <b>${f(acumulada)}%</b>`)
            .passo(`Não basta somar as taxas: a soma daria ${f(somaSimples)}%, porque cada taxa incide sobre o valor já corrigido (juros sobre juros).`);

        if (!Leitor.vazio(valores.valor)) {
            const valor = Leitor.numero(valores.valor, 'Valor a corrigir');
            const corrigido = Math.round(valor * produto * 100) / 100;
            resultado
                .passo(`Valor corrigido: ${f(valor)} × ${f(produto)} = <b>${f(corrigido)}</b>`)
                .definirResposta(`Taxa acumulada = <mark>${f(acumulada)}%</mark> &nbsp; Valor corrigido = <mark>${f(corrigido)}</mark>`);
        }
        return resultado;
    }
}
