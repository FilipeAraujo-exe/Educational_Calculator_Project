/**
 * Função do 1º grau (função afim) f(x) = ax + b, com gráfico:
 * valor de f(x), zero da função, crescimento e estudo do sinal.
 */
class FuncaoAfim extends Conteudo {
    constructor() {
        super({
            id: 'funcao-1-grau',
            nivel: 3,
            nome: 'Função do 1º grau (função afim)',
            descricao: 'Calcule f(x) = ax + b, o zero (raiz) da função, se é crescente ou decrescente, o estudo do sinal e veja o gráfico da reta.',
            campos: [
                Campo.numero('a', 'a (coeficiente angular)', '2'),
                Campo.numero('b', 'b (coeficiente linear)', '-4'),
                Campo.numero('x', 'Calcular f(x) para x =', '3'),
            ],
            dica: 'Exemplo de uso: uma corrida de táxi com bandeirada de R$ 5 e R$ 2 por km é f(x) = 2x + 5.',
        });
    }

    calcular(valores) {
        const f = Formatador.numero;
        const p = Formatador.parenteses;
        const a = Leitor.numero(valores.a, 'a');
        const b = Leitor.numero(valores.b, 'b');
        const x = Leitor.numero(valores.x, 'x');
        const lei = Formatador.polinomio([[a, 'x'], [b, '']]) || '0';
        const y = a * x + b;

        const resultado = new Resultado()
            .passo(`Lei da função: f(x) = ${lei} (a = ${f(a)}, b = ${f(b)})`)
            .passo(`f(${f(x)}) = ${f(a)}·${p(x)} + ${p(b)} = ${f(a * x)} + ${p(b)} = <b>${f(y)}</b>`)
            .passo(`O gráfico corta o eixo y em (0; ${f(b)}): é o coeficiente linear b.`);

        const pontos = [
            { x, y, rotulo: `(${f(x)}; ${f(y)})` },
            { x: 0, y: b, rotulo: '' },
        ];

        if (a === 0) {
            resultado
                .passo(`Com a = 0 a função é <b>constante</b>: f(x) = ${f(b)} para todo x (reta horizontal).`)
                .passo(b === 0 ? 'Como b = 0, todo x é zero da função.' : 'Como b ≠ 0, a função não tem zero (a reta não toca o eixo x).');
            resultado.definirResposta(`f(${f(x)}) = <mark>${f(y)}</mark> &nbsp; função constante`);
        } else {
            const raiz = -b / a;
            const textoRaiz = Matematica.saoInteiros(a, b) ? Formatador.fracao(-b, a) : f(raiz);
            const cresce = a > 0;
            resultado
                .passo(`Zero da função (raiz): f(x) = 0 → ${lei} = 0 → ${Formatador.polinomio([[a, 'x']])} = ${f(-b)} → x = ${f(-b)} ÷ ${p(a)} = <b>${textoRaiz}</b>`)
                .passo(`Como a ${cresce ? '> 0' : '< 0'}, a função é <b>${cresce ? 'crescente' : 'decrescente'}</b>: cada vez que x aumenta 1, f(x) ${cresce ? 'aumenta' : 'diminui'} ${f(Math.abs(a))}.`)
                .passo(`Estudo do sinal: f(x) > 0 para x ${cresce ? '>' : '<'} ${textoRaiz}; f(x) = 0 para x = ${textoRaiz}; f(x) < 0 para x ${cresce ? '<' : '>'} ${textoRaiz}.`)
                .definirResposta(`f(${f(x)}) = <mark>${f(y)}</mark> &nbsp; zero: x = <mark>${textoRaiz}</mark> &nbsp; ${cresce ? 'crescente' : 'decrescente'}`);
            if (Math.abs(raiz) > 1e-12 || Math.abs(b) > 1e-12) pontos.push({ x: raiz, y: 0, rotulo: `x = ${textoRaiz}` });
        }

        const xs = pontos.map((ponto) => ponto.x);
        const folga = Math.max(2, (Math.max(...xs) - Math.min(...xs)) * 0.3);
        const inicio = Math.min(...xs) - folga;
        const fim = Math.max(...xs) + folga;
        if (fim - inicio <= 200) {
            resultado.comGrafico({ intervaloX: [inicio, fim], funcoes: [(t) => a * t + b], pontos });
        }
        return resultado;
    }
}
