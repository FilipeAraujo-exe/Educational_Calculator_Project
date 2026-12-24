/**
 * Média, mediana, moda e amplitude de uma lista de números.
 */
class Estatistica extends Conteudo {
    constructor() {
        super({
            id: 'estatistica',
            nivel: 2,
            nome: 'Média, mediana e moda',
            descricao: 'Medidas de tendência central de uma lista de números.',
            campos: [
                Campo.texto('lista', 'Números (separe por espaço ou ponto e vírgula)', '7 8 5 9 8 6 10', { largo: true }),
            ],
        });
    }

    calcular(valores) {
        const f = Formatador.numero;
        const numeros = Leitor.lista(valores.lista, 'Números');
        const n = numeros.length;
        const soma = numeros.reduce((total, x) => total + x, 0);
        const media = soma / n;
        const ordenados = [...numeros].sort((x, y) => x - y);

        const resultado = new Resultado()
            .passo(`Some todos: ${numeros.map(f).join(' + ')} = ${f(soma)}`)
            .passo(`Média = soma ÷ quantidade = ${f(soma)} ÷ ${n} = <b>${f(media)}</b>`)
            .passo(`Coloque em ordem: ${ordenados.map(f).join(', ')}`);

        const mediana = this.mediana(ordenados, resultado);
        const moda = this.moda(numeros, resultado);

        resultado.passo(`Amplitude: maior − menor = ${f(ordenados[n - 1])} − ${f(ordenados[0])} = ${f(ordenados[n - 1] - ordenados[0])}`);

        return resultado.definirResposta(
            `Média = <mark>${f(media)}</mark> &nbsp; Mediana = <mark>${f(mediana)}</mark> &nbsp; Moda = <mark>${moda}</mark>`
        );
    }

    mediana(ordenados, resultado) {
        const f = Formatador.numero;
        const n = ordenados.length;

        if (n % 2) {
            const valor = ordenados[(n - 1) / 2];
            resultado.passo(`Quantidade ímpar (${n}): a mediana é o termo do meio, o ${(n + 1) / 2}º = <b>${f(valor)}</b>`, `Mediana = <b>${f(valor)}</b>`);
            return valor;
        }

        const esquerda = ordenados[n / 2 - 1];
        const direita = ordenados[n / 2];
        const valor = (esquerda + direita) / 2;
        resultado.passo(`Quantidade par (${n}): a mediana é a média dos dois do meio: (${f(esquerda)} + ${f(direita)}) ÷ 2 = <b>${f(valor)}</b>`, `Mediana = (${f(esquerda)} + ${f(direita)}) ÷ 2 = <b>${f(valor)}</b>`);
        return valor;
    }

    moda(numeros, resultado) {
        const f = Formatador.numero;
        const contagem = new Map();
        for (const x of numeros) {
            contagem.set(x, (contagem.get(x) || 0) + 1);
        }

        const vezes = [...contagem.values()];
        const maximo = Math.max(...vezes);
        if (maximo === 1) {
            resultado.passo('Moda: nenhum valor se repete, então não há moda.');
            return 'não há (amodal)';
        }
        if (contagem.size > 1 && vezes.every((v) => v === maximo)) {
            resultado.passo(`Moda: todos os valores aparecem o mesmo número de vezes (${maximo}), então não há moda.`);
            return 'não há (amodal)';
        }

        const modas = [...contagem]
            .filter(([, quantas]) => quantas === maximo)
            .map(([valor]) => valor)
            .sort((x, y) => x - y)
            .map(f)
            .join(' e ');
        resultado.passo(`Moda: o que mais aparece (${maximo} vezes) = <b>${modas}</b>`, `Moda = <b>${modas}</b>`);
        return modas;
    }
}
