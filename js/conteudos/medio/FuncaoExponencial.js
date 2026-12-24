/**
 * Função exponencial f(x) = a · bˣ, com gráfico.
 */
class FuncaoExponencial extends Conteudo {
    constructor() {
        super({
            id: 'exponencial',
            nivel: 3,
            nome: 'Função exponencial',
            descricao: 'Calcule f(x) = a · bˣ, veja o gráfico e se a função cresce ou decresce.',
            campos: [
                Campo.numero('a', 'a (valor inicial)', '1'),
                Campo.numero('b', 'b (base)', '2', { positivo: true }),
                Campo.numero('x', 'x', '3'),
            ],
            dica: 'Exemplo de uso: uma população de 100 bactérias que dobra a cada hora é f(x) = 100 · 2ˣ.',
        });
    }

    calcular(valores) {
        const f = Formatador.numeroOuCientifica;
        const p = Formatador.parenteses;
        const a = Leitor.numero(valores.a, 'a');
        const b = Leitor.numero(valores.b, 'b');
        const x = Leitor.numero(valores.x, 'x');
        if (a === 0) throw new ErroEntrada('Com a = 0 a função é sempre zero. Use outro valor para a.');
        if (b <= 0 || b === 1) throw new ErroEntrada('A base b deve ser positiva e diferente de 1.');

        const potencia = b ** x;
        const y = a * potencia;
        const cresce = (b > 1) === (a > 0);

        const resultado = new Resultado(`f(${Formatador.numero(x)}) = <mark>${f(y)}</mark>`)
            .passo(`f(x) = ${Formatador.numero(a)} · ${Formatador.numero(b)}<sup>x</sup>`)
            .passo(`f(${Formatador.numero(x)}) = ${Formatador.numero(a)} · ${p(b)}<sup>${Formatador.numero(x)}</sup> = ${Formatador.numero(a)} · ${f(potencia)} = <b>${f(y)}</b>`)
            .passo(`Como b ${b > 1 ? '> 1' : 'está entre 0 e 1'} ${a > 0 ? 'e a > 0' : 'e a < 0'}, a função é <b>${cresce ? 'crescente' : 'decrescente'}</b>.`)
            .passo(`O gráfico corta o eixo y em (0; ${Formatador.numero(a)}) e nunca toca o eixo x (y = 0 é uma assíntota).`)
            .passo(`Cada vez que x aumenta 1, o valor de f é multiplicado por ${Formatador.numero(b)}${b > 1 ? ` (aumento de ${Formatador.porcento(b - 1)})` : ` (redução de ${Formatador.porcento(1 - b)})`}.`)
            .passo(`Para descobrir x quando f(x) = k, use logaritmo: x = log<sub>${Formatador.numero(b)}</sub>(k ÷ ${Formatador.numero(a)}).`);

        const inicio = Math.min(-3, x - 1);
        const fim = Math.max(3, x + 1);
        if (fim - inicio <= 20) {
            resultado.comGrafico({
                intervaloX: [inicio, fim],
                funcoes: [(t) => a * b ** t],
                pontos: [
                    { x, y, rotulo: `(${Formatador.numero(x)}; ${Formatador.numero(y)})` },
                    { x: 0, y: a, rotulo: '' },
                ],
            });
        }
        return resultado;
    }
}
