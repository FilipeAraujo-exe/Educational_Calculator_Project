/**
 * Análise combinatória: fatorial, permutação, arranjo e combinação.
 */
class Combinatoria extends Conteudo {
    constructor() {
        super({
            id: 'combinatoria',
            nivel: 3,
            nome: 'Análise combinatória',
            descricao: 'Fatorial, permutação, arranjo e combinação.',
            campos: [
                Campo.numero('n', 'Total de elementos (n)', '6', { positivo: true }),
                Campo.numero('p', 'Escolhidos (p)', '3', { positivo: true }),
            ],
        });
    }

    calcular(valores) {
        const f = Formatador.numero;
        const n = Leitor.inteiro(valores.n, 'n');
        const p = Leitor.inteiro(valores.p, 'p');
        if (n < 0 || p < 0) throw new ErroEntrada('Use números inteiros não negativos.');
        if (p > n) throw new ErroEntrada('p não pode ser maior que n.');
        if (n > 170) throw new ErroEntrada('n deve ser no máximo 170.');

        const permutacao = Matematica.fatorial(n);
        const arranjo = permutacao / Matematica.fatorial(n - p);
        const combinacao = this.combinacao(n, p);

        // Mostra as multiplicações quando forem curtas.
        const decrescente = (inicio, quantos) => Array.from({ length: quantos }, (_, j) => inicio - j).join(' × ');
        const contaFatorial = n > 1 && n <= 10 ? decrescente(n, n) + ' = ' : '';
        const contaArranjo = p > 0 && p <= 10 ? decrescente(n, p) + ' = ' : '';

        const resultado = new Resultado(`${n}! = <mark>${f(permutacao)}</mark> &nbsp; A = <mark>${f(arranjo)}</mark> &nbsp; C = <mark>${f(combinacao)}</mark>`)
            .passo(`Fatorial: ${n}! = ${contaFatorial}<b>${f(permutacao)}</b> (permutações de ${n} elementos)`)
            .passo(`Arranjo (a ordem importa): A(${n},${p}) = ${n}! ÷ (${n}−${p})! = ${contaArranjo}<b>${f(arranjo)}</b>`)
            .passo(`Combinação (a ordem não importa): C(${n},${p}) = ${n}! ÷ (${p}! · ${n - p}!) = ${f(arranjo)} ÷ ${f(Matematica.fatorial(p))} = <b>${f(combinacao)}</b>`)
            .passo('Dica: se trocar a ordem gera uma possibilidade nova (senha, pódio), use arranjo. Se não gera (grupo, comissão), use combinação.');

        if (permutacao > 9e15) {
            resultado.passo('Valores muito grandes aparecem arredondados.');
        }
        return resultado;
    }

    /** C(n, p) calculada aos poucos para não estourar com números grandes. */
    combinacao(n, p) {
        let c = 1;
        for (let j = 1; j <= p; j++) {
            c = (c * (n - p + j)) / j;
        }
        return Math.round(c);
    }
}
