/**
 * Medidas de dispersão: variância, desvio padrão e coeficiente de variação.
 */
class Dispersao extends Conteudo {
    constructor() {
        super({
            id: 'dispersao',
            nivel: 3,
            nome: 'Variância e desvio padrão',
            descricao: 'Medidas de dispersão: o quanto os dados se espalham em torno da média.',
            campos: [
                Campo.texto('lista', 'Números (separe por espaço ou ponto e vírgula)', '6 7 8 9 10', { largo: true }),
                Campo.selecao('tipo', 'Os dados são', [
                    ['populacao', 'a população toda (divide por n)'],
                    ['amostra', 'uma amostra (divide por n − 1)'],
                ], 'populacao'),
            ],
        });
    }

    calcular(valores) {
        const f = Formatador.numero;
        const p = Formatador.parenteses;
        const dados = Leitor.lista(valores.lista, 'Números');
        const n = dados.length;
        const amostra = valores.tipo === 'amostra';
        if (n < 2) throw new ErroEntrada('Digite pelo menos dois números.');

        const media = dados.reduce((soma, x) => soma + x, 0) / n;
        const desvios = dados.map((x) => x - media);
        const quadrados = desvios.map((d) => d * d);
        const somaQuadrados = quadrados.reduce((soma, q) => soma + q, 0);
        const divisor = amostra ? n - 1 : n;
        const variancia = somaQuadrados / divisor;
        const desvioPadrao = Math.sqrt(variancia);

        const resultado = new Resultado(`Variância = <mark>${f(variancia)}</mark> &nbsp; Desvio padrão = <mark>${f(desvioPadrao)}</mark>`)
            .passo(`Média: (${dados.map(f).join(' + ')}) ÷ ${n} = ${f(media)}`)
            .passo(`Desvios (cada valor − média): ${desvios.map(f).join(', ')}`)
            .passo(`Desvios ao quadrado: ${desvios.map((d) => `${p(d)}² = ${f(d * d)}`).join(', ')}`)
            .passo(`Soma dos quadrados: ${quadrados.map(f).join(' + ')} = ${f(somaQuadrados)}`)
            .passo(`Variância = soma ÷ ${amostra ? '(n − 1)' : 'n'} = ${f(somaQuadrados)} ÷ ${divisor} = <b>${f(variancia)}</b>`)
            .passo(`Desvio padrão = √variância = √${f(variancia)} ≅ <b>${f(desvioPadrao)}</b>`);

        if (media !== 0) {
            const cv = (desvioPadrao / Math.abs(media)) * 100;
            const leitura = cv <= 15 ? 'baixa dispersão (dados homogêneos)' : cv <= 30 ? 'média dispersão' : 'alta dispersão (dados heterogêneos)';
            resultado.passo(`Coeficiente de variação = desvio padrão ÷ média × 100 = ${f(cv)}%: ${leitura}.`);
        }
        return resultado.passo('Quanto menor o desvio padrão, mais próximos da média os dados estão.');
    }
}
