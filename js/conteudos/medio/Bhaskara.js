/**
 * Equação do 2º grau, com gráfico:
 *   - completa (ax² + bx + c = 0): fórmula de Bhaskara;
 *   - incompleta sem c (ax² + bx = 0): coloca o x em evidência;
 *   - incompleta sem b (ax² + c = 0): isola o x².
 */
class Bhaskara extends Conteudo {
    /** Valores de exemplo para cada tipo de equação. */
    static EXEMPLOS = {
        completa: { a: '1', b: '-2', c: '-3' },
        'sem-c': { a: '2', b: '-8', c: '0' },
        'sem-b': { a: '1', b: '0', c: '-9' },
    };

    constructor() {
        super({
            id: 'bhaskara',
            nivel: 3,
            nome: 'Equação do 2º grau (Bhaskara)',
            descricao: 'Resolva equações do 2º grau completas e incompletas (equação quadrática, segundo grau) e veja a parábola.',
            campos: [
                Campo.selecao('tipo', 'Tipo de equação', [
                    ['completa', 'completa: ax² + bx + c = 0'],
                    ['sem-c', 'incompleta: ax² + bx = 0'],
                    ['sem-b', 'incompleta: ax² + c = 0'],
                ], 'completa'),
                Campo.numero('a', 'a', '1'),
                Campo.numero('b', 'b (termo de 1º grau)', '-2'),
                Campo.numero('c', 'c (termo independente)', '-3'),
            ],
        });
    }

    /** Esconde o coeficiente que não existe na equação incompleta. */
    rotulos(valores) {
        return {
            b: valores.tipo === 'sem-b' ? null : 'b (termo de 1º grau)',
            c: valores.tipo === 'sem-c' ? null : 'c (termo independente)',
        };
    }

    /** Ao trocar o tipo, coloca um exemplo desse tipo. */
    ajustarValores(valores, campoAlterado) {
        if (campoAlterado === 'tipo') {
            Object.assign(valores, Bhaskara.EXEMPLOS[valores.tipo]);
        }
        return valores;
    }

    calcular(valores) {
        const tipo = valores.tipo || 'completa';
        const a = Leitor.numero(valores.a, 'a');
        const b = tipo === 'sem-b' ? 0 : Leitor.numero(valores.b, 'b');
        const c = tipo === 'sem-c' ? 0 : Leitor.numero(valores.c, 'c');
        if (a === 0) throw new ErroEntrada('Se a = 0 a equação é do 1º grau. Use “Equação do 1º grau”.');

        const resultado = new Resultado()
            .passo(`Equação: ${Formatador.polinomio([[a, 'x²'], [b, 'x'], [c, '']])} = 0`);

        let raizes;
        if (tipo === 'sem-c') {
            raizes = this.resolverSemC(resultado, a, b);
        } else if (tipo === 'sem-b') {
            raizes = this.resolverSemB(resultado, a, c);
        } else {
            raizes = this.resolverCompleta(resultado, a, b, c);
        }

        return this.completarComParabola(resultado, a, b, c, raizes);
    }

    /* ---------- Completa: Bhaskara ---------- */

    resolverCompleta(resultado, a, b, c) {
        const f = Formatador.numero;
        const p = Formatador.parenteses;
        const delta = b * b - 4 * a * c;

        resultado
            .passo(`Coeficientes: a = ${f(a)}, b = ${f(b)}, c = ${f(c)}`)
            .passo(`Δ = b² − 4·a·c = ${p(b)}² − 4·${p(a)}·${p(c)} = ${f(b * b)} − ${p(4 * a * c)} = <b>${f(delta)}</b>`);

        if (b === 0 || c === 0) {
            const qual = c === 0 ? 'sem o termo independente (c = 0)' : 'sem o termo de 1º grau (b = 0)';
            resultado.passo(`<small>Dica: esta equação é incompleta, ${qual}. Escolha esse tipo para ver um jeito mais rápido.</small>`, null);
        }

        if (delta < 0) {
            const xv = -b / (2 * a);
            const imaginaria = Math.sqrt(-delta) / Math.abs(2 * a);
            resultado
                .passo('Δ < 0: a equação não tem raízes reais (a parábola não toca o eixo x).')
                .passo(`Raízes complexas: x = (${f(-b)} ± ${f(Math.sqrt(-delta))}i) ÷ ${p(2 * a)} → ${f(xv)} ± ${f(imaginaria)}i`)
                .definirResposta('<mark>Não há raízes reais</mark> (Δ < 0)');
            return [];
        }

        const raizDelta = Math.sqrt(delta);
        const x1 = (-b + raizDelta) / (2 * a);
        const x2 = (-b - raizDelta) / (2 * a);
        resultado.passo(`x = (−b ± √Δ) ÷ 2a = (${f(-b)} ± √${f(delta)}) ÷ ${p(2 * a)} = (${f(-b)} ± ${f(raizDelta)}) ÷ ${p(2 * a)}`);

        if (delta === 0) {
            resultado
                .passo(`Δ = 0: duas raízes iguais. x = ${f(-b)} ÷ ${p(2 * a)} = <b>${f(x1)}</b>`)
                .definirResposta(`x₁ = x₂ = <mark>${f(x1)}</mark>`);
            return [x1];
        }

        resultado
            .passo(`x₁ = (${f(-b)} + ${f(raizDelta)}) ÷ ${p(2 * a)} = <b>${f(x1)}</b>`)
            .passo(`x₂ = (${f(-b)} − ${f(raizDelta)}) ÷ ${p(2 * a)} = <b>${f(x2)}</b>`)
            .passo(`Confira por soma e produto: x₁ + x₂ = ${f(x1 + x2)} = −b/a ✓ e x₁ · x₂ = ${f(x1 * x2)} = c/a ✓`)
            .definirResposta(`x₁ = <mark>${f(x1)}</mark> &nbsp; x₂ = <mark>${f(x2)}</mark>`);
        return [x1, x2];
    }

    /* ---------- Incompleta sem c: ax² + bx = 0 ---------- */

    resolverSemC(resultado, a, b) {
        const f = Formatador.numero;
        const p = Formatador.parenteses;

        if (b === 0) {
            resultado
                .passo(`Com b = 0 e c = 0, sobra ${Formatador.polinomio([[a, 'x²']])} = 0, então x² = 0`)
                .passo('x = <b>0</b> (as duas raízes são iguais)')
                .definirResposta('x₁ = x₂ = <mark>0</mark>');
            return [0];
        }

        // Fração exata quando os coeficientes são inteiros (ex.: −b/a = 4).
        const segunda = Matematica.saoInteiros(a, b) ? Formatador.fracao(-b, a) : f(-b / a);
        const x2 = -b / a;

        resultado
            .passo(`Coeficientes: a = ${f(a)} e b = ${f(b)} (não há termo independente, c = 0)`)
            .passo(`Coloque o x em evidência (fator comum): x · (${Formatador.polinomio([[a, 'x'], [b, '']])}) = 0`)
            .passo('Se um produto dá zero, um dos fatores é zero. Primeiro fator: x₁ = <b>0</b>', 'x₁ = 0')
            .passo(`Segundo fator: ${Formatador.polinomio([[a, 'x'], [b, '']])} = 0 → ${Formatador.polinomio([[a, 'x']])} = ${f(-b)} → x₂ = ${f(-b)} ÷ ${p(a)} = <b>${segunda}</b>`)
            .passo(`Confira: ${f(a)}·${p(x2)}² + ${p(b)}·${p(x2)} = ${f(a * x2 * x2)} + ${p(b * x2)} = 0 ✓`)
            .definirResposta(`x₁ = <mark>0</mark> &nbsp; x₂ = <mark>${segunda}</mark>`);
        return [0, x2];
    }

    /* ---------- Incompleta sem b: ax² + c = 0 ---------- */

    resolverSemB(resultado, a, c) {
        const f = Formatador.numero;
        const p = Formatador.parenteses;
        const quadrado = -c / a;
        const textoQuadrado = Matematica.saoInteiros(a, c) ? Formatador.fracao(-c, a) : f(quadrado);

        resultado
            .passo(`Coeficientes: a = ${f(a)} e c = ${f(c)} (não há termo de 1º grau, b = 0)`)
            .passo(`Isole o x²: ${Formatador.polinomio([[a, 'x²']])} = ${f(-c)} → x² = ${f(-c)} ÷ ${p(a)} = <b>${textoQuadrado}</b>`);

        if (quadrado < 0) {
            resultado
                .passo(`Nenhum número real ao quadrado dá negativo (${textoQuadrado}): não há raízes reais.`)
                .passo(`Raízes complexas: x = ± √${f(-quadrado)} i = ± ${f(Math.sqrt(-quadrado))}i`)
                .definirResposta('<mark>Não há raízes reais</mark> (x² negativo)');
            return [];
        }

        if (quadrado === 0) {
            resultado
                .passo('x² = 0 → x = <b>0</b> (as duas raízes são iguais)')
                .definirResposta('x₁ = x₂ = <mark>0</mark>');
            return [0];
        }

        const raiz = Math.sqrt(quadrado);
        const textoRaiz = Bhaskara.raizComSinal(quadrado);
        resultado
            .passo(`Tire a raiz quadrada dos dois lados, lembrando do ±: x = ±√${f(quadrado)} = ${textoRaiz}`)
            .passo(`x₁ = <b>${f(raiz)}</b> e x₂ = <b>${f(-raiz)}</b> (números opostos)`)
            .passo(`Confira: ${f(a)}·${p(raiz)}² + ${p(c)} = ${f(a * quadrado)} + ${p(c)} = 0 ✓`)
            .definirResposta(`x₁ = <mark>${f(raiz)}</mark> &nbsp; x₂ = <mark>${f(-raiz)}</mark>`);
        return [raiz, -raiz];
    }

    /** ±√9 = ±3; ±√8 = ±2√2 ≅ ±2,8284; ±√2,5 ≅ ±1,5811. */
    static raizComSinal(n) {
        const f = Formatador.numero;
        const raiz = Math.sqrt(n);
        if (Number.isInteger(raiz)) return `<b>±${f(raiz)}</b>`;
        if (Number.isInteger(n)) {
            const { fora, dentro } = Matematica.simplificarRaiz(n);
            if (fora > 1) return `±${fora}√${dentro} ≅ <b>±${f(raiz)}</b>`;
        }
        return `≅ <b>±${f(raiz)}</b>`;
    }

    /* ---------- Vértice e gráfico (todos os tipos) ---------- */

    completarComParabola(resultado, a, b, c, raizes) {
        const f = Formatador.numero;
        const delta = b * b - 4 * a * c;
        const xv = -b / (2 * a);
        const yv = -delta / (4 * a);

        const concavidade = a > 0
            ? 'cima (a > 0): o vértice é ponto de mínimo'
            : 'baixo (a < 0): o vértice é ponto de máximo';
        resultado
            .passo(`Vértice: xv = −b ÷ 2a = ${f(xv)} e yv = −Δ ÷ 4a = ${f(yv)}. A parábola tem concavidade para ${concavidade}.`)
            .passo(`A parábola corta o eixo y em (0; ${f(c)}).`);

        const pontos = [{ x: xv, y: yv, rotulo: `V(${f(xv)}; ${f(yv)})` }];
        raizes.forEach((x, i) => {
            const nome = raizes.length === 1 ? 'x' : `x${i ? '₂' : '₁'}`;
            // Não repete o ponto se a raiz for o próprio vértice.
            if (Math.abs(x - xv) > 1e-9 || Math.abs(yv) > 1e-9) {
                pontos.push({ x, y: 0, rotulo: `${nome} = ${f(x)}` });
            } else {
                pontos[0].rotulo = `${nome} = ${f(x)}`;
            }
        });
        pontos.push({ x: 0, y: c, rotulo: '' });

        // Janela do gráfico centrada no vértice, larga o bastante para mostrar as raízes.
        const largura = Math.max(3, delta > 0 ? (Math.sqrt(delta) / Math.abs(a)) * 1.1 : 0, Math.abs(xv) * 0.3 + 2);
        return resultado.comGrafico({
            intervaloX: [xv - largura, xv + largura],
            funcoes: [(x) => a * x * x + b * x + c],
            pontos,
        });
    }
}
