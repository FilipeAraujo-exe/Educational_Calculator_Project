/**
 * Tabuada de qualquer número, do 1 ao 10, nas quatro operações.
 */
class Tabuada extends Conteudo {
    static SIMBOLOS = { '*': '×', '+': '+', '-': '−', '/': '÷' };

    constructor() {
        super({
            id: 'tabuada',
            nivel: 1,
            nome: 'Tabuada',
            descricao: 'A tabuada completa de qualquer número, do 1 ao 10.',
            campos: [
                Campo.numero('n', 'Número', '7'),
                Campo.selecao('op', 'Operação', [
                    ['*', '× multiplicação'],
                    ['+', '+ adição'],
                    ['-', '− subtração'],
                    ['/', '÷ divisão'],
                ], '*'),
            ],
        });
    }

    calcular(valores) {
        const f = Formatador.numero;
        const n = Leitor.numero(valores.n, 'Número');
        const op = valores.op;

        if (op === '/' && n === 0) {
            throw new ErroEntrada('Não existe divisão por zero.');
        }

        const linhas = [];
        for (let k = 1; k <= 10; k++) {
            linhas.push(this.linha(n, k, op));
        }

        const resultado = new Resultado(`Tabuada do <mark>${f(n)}</mark> (${Tabuada.SIMBOLOS[op]})`)
            .passo(`<div class="tabela">${linhas.map((linha) => `<span>${linha}</span>`).join('')}</div>`);

        if (op === '*') {
            resultado.passo(`Dica: cada resultado é o anterior mais ${f(n)}.`);
        }
        return resultado;
    }

    linha(n, k, op) {
        const f = Formatador.numero;
        switch (op) {
            case '*': return `${f(n)} × ${k} = ${f(n * k)}`;
            case '+': return `${f(n)} + ${k} = ${f(n + k)}`;
            case '-': return `${f(n + k)} − ${f(n)} = ${k}`;
            default: return `${f(n * k)} ÷ ${f(n)} = ${k}`;
        }
    }
}
