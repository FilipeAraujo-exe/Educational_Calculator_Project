/**
 * Divisores, múltiplos, paridade e se o número é primo.
 */
class DivisoresMultiplos extends Conteudo {
    constructor() {
        super({
            id: 'divisores',
            nivel: 1,
            nome: 'Divisores e múltiplos',
            descricao: 'Divisores, múltiplos, par ou ímpar e se o número é primo.',
            campos: [
                Campo.numero('n', 'Número inteiro positivo', '36', { positivo: true }),
            ],
        });
    }

    calcular(valores) {
        const f = Formatador.numero;
        const n = Leitor.inteiro(valores.n, 'Número inteiro positivo');
        if (n < 1) throw new ErroEntrada('Use um número inteiro maior que zero.');
        if (n > 1e12) throw new ErroEntrada('Número grande demais.');

        // Procura os divisores em pares até a raiz quadrada.
        const divisores = [];
        const pares = [];
        for (let i = 1; i * i <= n; i++) {
            if (n % i === 0) {
                divisores.push(i);
                if (i !== n / i) divisores.push(n / i);
                pares.push(`${f(i)} × ${f(n / i)} = ${f(n)}`);
            }
        }
        divisores.sort((x, y) => x - y);

        const multiplos = Array.from({ length: 10 }, (_, i) => f(n * i));

        return new Resultado(`D(${f(n)}) = {<mark>${divisores.map(f).join(', ')}</mark>}`)
            .passo(`Procure os pares de números que multiplicados dão ${f(n)}:<br>${pares.join('<br>')}`)
            .passo(`Divisores de ${f(n)}: ${divisores.map(f).join(', ')} (${divisores.length} divisores)`)
            .passo(`${f(n)} é ${n % 2 ? 'ímpar (não é divisível por 2)' : 'par (é divisível por 2)'}.`)
            .passo(this.descreverPrimo(n, divisores.length))
            .passo(`Primeiros múltiplos de ${f(n)}: ${multiplos.join(', ')}…`);
    }

    descreverPrimo(n, quantidade) {
        const f = Formatador.numero;
        if (n === 1) return 'O 1 não é primo nem composto.';
        if (quantidade === 2) return `${f(n)} é primo: só é divisível por 1 e por ele mesmo.`;
        return `${f(n)} não é primo (é composto): tem mais de dois divisores.`;
    }
}
