/**
 * Logaritmo de x na base b.
 */
class Logaritmo extends Conteudo {
    constructor() {
        super({
            id: 'logaritmo',
            nivel: 3,
            nome: 'Logaritmo',
            descricao: 'Calcule log na base b de x.',
            campos: [
                Campo.numero('b', 'Base (b)', '2', { positivo: true }),
                Campo.numero('x', 'Logaritmando (x)', '32', { positivo: true }),
            ],
        });
    }

    calcular(valores) {
        const f = Formatador.numero;
        const b = Leitor.numero(valores.b, 'Base');
        const x = Leitor.numero(valores.x, 'Logaritmando');
        if (b <= 0 || b === 1) throw new ErroEntrada('A base deve ser positiva e diferente de 1.');
        if (x <= 0) throw new ErroEntrada('O logaritmando deve ser positivo.');

        const y = Math.log(x) / Math.log(b);
        const inteiro = Math.round(y);

        const resultado = new Resultado(`log<sub>${f(b)}</sub> ${f(x)} = <mark>${f(y)}</mark>`)
            .passo(`log<sub>${f(b)}</sub> ${f(x)} = y significa: ${f(b)}<sup>y</sup> = ${f(x)}`);

        if (Math.abs(y - inteiro) < 1e-9) {
            resultado
                .passo(`Descubra o expoente: ${f(b)}<sup>${inteiro}</sup> = ${f(b ** inteiro)}`)
                .passo(`Então y = <b>${inteiro}</b>`);
        } else {
            resultado
                .passo('O resultado não é inteiro. Use a mudança de base: log<sub>b</sub> x = ln x ÷ ln b')
                .passo(`y = ln ${f(x)} ÷ ln ${f(b)} = ${f(Math.log(x))} ÷ ${f(Math.log(b))} ≅ <b>${f(y)}</b>`);
        }

        resultado
            .passo(`Confira: ${f(b)}<sup>${f(y)}</sup> ≅ ${f(b ** y)}`)
            .passo(`O gráfico de y = log<sub>${f(b)}</sub> x passa sempre por (1; 0) e é ${b > 1 ? 'crescente (b > 1)' : 'decrescente (0 < b < 1)'}. Ele é o “espelho” da exponencial ${f(b)}<sup>x</sup>.`);

        // Gráfico da função logarítmica (só existe para x > 0)
        if (x <= 1e4) {
            resultado.comGrafico({
                intervaloX: [0, Math.max(x * 1.3, 4)],
                funcoes: [(t) => (t > 0 ? Math.log(t) / Math.log(b) : NaN)],
                pontos: [
                    { x, y, rotulo: `(${f(x)}; ${f(y)})` },
                    { x: 1, y: 0, rotulo: '' },
                ],
            });
        }
        return resultado;
    }
}
