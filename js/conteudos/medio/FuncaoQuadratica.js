/**
 * Função do 2º grau (função quadrática) f(x) = ax² + bx + c, com gráfico:
 * valor de f(x), zeros, vértice, máximo ou mínimo, imagem e estudo do sinal.
 */
class FuncaoQuadratica extends Conteudo {
    constructor() {
        super({
            id: 'funcao-2-grau',
            nivel: 3,
            nome: 'Função do 2º grau (função quadrática)',
            descricao: 'Calcule f(x) = ax² + bx + c, os zeros (raízes), o vértice, o valor máximo ou mínimo, o conjunto imagem e o estudo do sinal, com o gráfico da parábola.',
            campos: [
                Campo.numero('a', 'a', '1'),
                Campo.numero('b', 'b (termo de 1º grau)', '-4'),
                Campo.numero('c', 'c (termo independente)', '3'),
                Campo.numero('x', 'Calcular f(x) para x =', '5'),
            ],
            dica: 'Exemplo de uso: a altura de uma bola chutada para cima segue uma parábola com a < 0, e o vértice é a altura máxima.',
        });
    }

    calcular(valores) {
        const f = Formatador.numero;
        const p = Formatador.parenteses;
        const a = Leitor.numero(valores.a, 'a');
        const b = Leitor.numero(valores.b, 'b');
        const c = Leitor.numero(valores.c, 'c');
        const x = Leitor.numero(valores.x, 'x');
        if (a === 0) throw new ErroEntrada('Com a = 0 a função é do 1º grau. Use “Função do 1º grau”.');

        const lei = Formatador.polinomio([[a, 'x²'], [b, 'x'], [c, '']]);
        const y = a * x * x + b * x + c;
        const delta = b * b - 4 * a * c;
        const xv = -b / (2 * a);
        const yv = -delta / (4 * a);
        const minimo = a > 0;

        const resultado = new Resultado()
            .passo(`Lei da função: f(x) = ${lei} (a = ${f(a)}, b = ${f(b)}, c = ${f(c)})`)
            .passo(`f(${f(x)}) = ${f(a)}·${p(x)}² + ${p(b)}·${p(x)} + ${p(c)} = ${f(a * x * x)} + ${p(b * x)} + ${p(c)} = <b>${f(y)}</b>`)
            .passo(`Δ = b² − 4·a·c = ${p(b)}² − 4·${p(a)}·${p(c)} = <b>${f(delta)}</b>`);

        let zeros = [];
        let textoZeros;
        if (delta < 0) {
            resultado.passo('Δ < 0: a função <b>não tem zeros reais</b> (a parábola não toca o eixo x).');
            textoZeros = 'não tem zeros reais';
        } else if (delta === 0) {
            zeros = [xv];
            resultado.passo(`Δ = 0: um zero duplo, x = −b ÷ 2a = <b>${f(xv)}</b> (a parábola só encosta no eixo x).`);
            textoZeros = `zero: x = <mark>${f(xv)}</mark>`;
        } else {
            const raiz = Math.sqrt(delta);
            const x1 = (-b - raiz) / (2 * a);
            const x2 = (-b + raiz) / (2 * a);
            zeros = [Math.min(x1, x2), Math.max(x1, x2)];
            resultado.passo(`Zeros (raízes): x = (−b ± √Δ) ÷ 2a = (${f(-b)} ± ${f(raiz)}) ÷ ${p(2 * a)} → x₁ = <b>${f(zeros[0])}</b> e x₂ = <b>${f(zeros[1])}</b>`);
            textoZeros = `zeros: <mark>${f(zeros[0])}</mark> e <mark>${f(zeros[1])}</mark>`;
        }

        resultado
            .passo(`Vértice: xv = −b ÷ 2a = ${f(xv)} e yv = −Δ ÷ 4a = ${f(yv)} → <b>V(${f(xv)}; ${f(yv)})</b>`)
            .passo(`Concavidade para ${minimo ? 'cima (a > 0)' : 'baixo (a < 0)'}: o valor <b>${minimo ? 'mínimo' : 'máximo'}</b> da função é ${f(yv)}, quando x = ${f(xv)}.`)
            .passo(`Conjunto imagem: Im = {y ∈ ℝ | y ${minimo ? '≥' : '≤'} ${f(yv)}}`)
            .passo(`Eixo de simetria: x = ${f(xv)}. O gráfico corta o eixo y em (0; ${f(c)}).`)
            .passo(`Estudo do sinal: ${FuncaoQuadratica.sinal(a, zeros)}`)
            .definirResposta(`f(${f(x)}) = <mark>${f(y)}</mark> &nbsp; ${textoZeros} &nbsp; V(<mark>${f(xv)}; ${f(yv)}</mark>)`);

        const pontos = [{ x: xv, y: yv, rotulo: `V(${f(xv)}; ${f(yv)})` }];
        zeros.forEach((z) => {
            if (Math.abs(z - xv) > 1e-9) pontos.push({ x: z, y: 0, rotulo: f(z) });
        });
        pontos.push({ x, y, rotulo: `(${f(x)}; ${f(y)})` });
        pontos.push({ x: 0, y: c, rotulo: '' });

        const xs = pontos.map((ponto) => ponto.x);
        const largura = Math.max(3, ...xs.map((valor) => Math.abs(valor - xv) * 1.25));
        if (largura <= 100) {
            resultado.comGrafico({
                intervaloX: [xv - largura, xv + largura],
                funcoes: [(t) => a * t * t + b * t + c],
                pontos,
            });
        }
        return resultado;
    }

    /** Onde a função é positiva, zero e negativa. */
    static sinal(a, zeros) {
        const f = Formatador.numero;
        const fora = a > 0 ? 'f(x) > 0' : 'f(x) < 0';
        const dentro = a > 0 ? 'f(x) < 0' : 'f(x) > 0';
        if (zeros.length === 0) return `${fora} para todo x real.`;
        if (zeros.length === 1) return `${fora} para todo x ≠ ${f(zeros[0])}; f(x) = 0 em x = ${f(zeros[0])}.`;
        const [x1, x2] = zeros.map(f);
        return `${fora} para x < ${x1} ou x > ${x2}; ${dentro} para ${x1} < x < ${x2}; f(x) = 0 em x = ${x1} e x = ${x2}.`;
    }
}
