/**
 * Fatoração do trinômio do 2º grau ax² + bx + c:
 *   - trinômio quadrado perfeito: (px ± q)²;
 *   - com a = 1 e raízes inteiras: soma e produto, (x − x₁)(x − x₂);
 *   - caso geral: a(x − x₁)(x − x₂), com as raízes pela fórmula de Bhaskara.
 */
class Trinomio extends Conteudo {
    constructor() {
        super({
            id: 'trinomio',
            nivel: 2,
            nome: 'Fatoração de trinômios',
            descricao: 'Fatore trinômios ax² + bx + c: trinômio quadrado perfeito, soma e produto e forma fatorada a(x − x₁)(x − x₂).',
            campos: [
                Campo.numero('a', 'a (número que multiplica x²)', '1'),
                Campo.numero('b', 'b (termo de 1º grau)', '5'),
                Campo.numero('c', 'c (termo independente)', '6'),
            ],
        });
    }

    calcular(valores) {
        const f = Formatador.numero;
        const p = Formatador.parenteses;
        const a = Leitor.numero(valores.a, 'a');
        const b = Leitor.numero(valores.b, 'b');
        const c = Leitor.numero(valores.c, 'c');
        if (a === 0) throw new ErroEntrada('Com a = 0 não há x²: não é um trinômio do 2º grau.');

        const trinomio = Formatador.polinomio([[a, 'x²'], [b, 'x'], [c, '']]);
        const resultado = new Resultado().passo(`Trinômio: ${trinomio}`, null);
        const delta = b * b - 4 * a * c;
        const inteiros = Matematica.saoInteiros(a, b, c);

        // Trinômio quadrado perfeito (raiz de a e de c exatas e b = ±2·√a·√c).
        const quadrado = this.quadradoPerfeito(a, b, c);
        if (quadrado) {
            const { ra, rc, sinal } = quadrado;
            const forma = `(${Formatador.polinomio([[ra, 'x'], [sinal * rc, '']])})²`;
            return resultado
                .passo(`√(${Formatador.polinomio([[a, 'x²']])}) = ${Formatador.polinomio([[ra, 'x']])} e √${f(c)} = ${f(rc)}`)
                .passo(`Confira o termo do meio: 2 · ${Formatador.polinomio([[ra, 'x']])} · ${f(rc)} = ${Formatador.polinomio([[2 * ra * rc, 'x']])} ✓ (é igual a ${Formatador.polinomio([[Math.abs(b), 'x']])})`)
                .passo(`É um trinômio quadrado perfeito: ${trinomio} = <b>${forma}</b>`)
                .passo(`Δ = ${p(b)}² − 4 · ${p(a)} · ${p(c)} = 0: há uma raiz dupla, x = ${Formatador.fracao(-b, 2 * a)}.`, null)
                .definirResposta(`${trinomio} = <mark>${forma}</mark>`);
        }

        resultado.passo(`Δ = b² − 4ac = ${p(b)}² − 4 · ${p(a)} · ${p(c)} = ${f(b * b)} − ${p(4 * a * c)} = ${f(delta)}`);

        if (delta < 0) {
            return resultado
                .passo('Δ < 0: o trinômio não tem raízes reais, então não pode ser fatorado nos números reais.')
                .definirResposta(`${trinomio}: <mark>não fatora nos reais</mark> (Δ < 0)`);
        }

        // Raízes exatas (racionais) quando os coeficientes são inteiros e Δ é quadrado perfeito.
        const raizDelta = Math.sqrt(delta);
        const exato = inteiros && Number.isInteger(raizDelta);

        if (exato && a === 1 && Number.isInteger((-b + raizDelta) / 2)) {
            const x1 = (-b + raizDelta) / 2;
            const x2 = (-b - raizDelta) / 2;
            const forma = this.formaFatorada(1, [[x1, 1], [x2, 1]]);
            return resultado
                .passo(`Com a = 1, procure dois números com soma ${f(-b)} e produto ${f(c)} (as raízes): ${f(x1)} e ${f(x2)}`)
                .passo(`Conferindo: ${p(x1)} + ${p(x2)} = ${f(x1 + x2)} e ${p(x1)} · ${p(x2)} = ${f(x1 * x2)} ✓`)
                .passo(`${trinomio} = (x − x₁)(x − x₂) = <b>${forma}</b>`)
                .definirResposta(`${trinomio} = <mark>${forma}</mark>`);
        }

        if (exato) {
            // x = (−b ± √Δ) / 2a, como frações.
            const r1 = Matematica.simplificar(-b + raizDelta, 2 * a);
            const r2 = Matematica.simplificar(-b - raizDelta, 2 * a);
            const forma = this.formaFatorada(a, [r1, r2]);
            resultado
                .passo(`x = (−b ± √Δ) ÷ 2a = (${f(-b)} ± ${f(raizDelta)}) ÷ ${f(2 * a)}`)
                .passo(`x₁ = ${Formatador.fracao(r1[0], r1[1])} e x₂ = ${Formatador.fracao(r2[0], r2[1])}`)
                .passo(`${trinomio} = a(x − x₁)(x − x₂) = <b>${forma}</b>`);
            return resultado.definirResposta(`${trinomio} = <mark>${forma}</mark>`);
        }

        // Raízes irracionais (ou coeficientes decimais): forma aproximada.
        const x1 = (-b + raizDelta) / (2 * a);
        const x2 = (-b - raizDelta) / (2 * a);
        const fator = (x) => `(x ${x < 0 ? '+' : '−'} ${f(Math.abs(x))})`;
        const inicio = a === 1 ? '' : a === -1 ? '−' : f(a);
        const forma = delta === 0 ? `${inicio}${fator(x1)}²` : `${inicio}${fator(x1)}${fator(x2)}`;
        return resultado
            .passo(`x = (−b ± √Δ) ÷ 2a = (${f(-b)} ± √${f(delta)}) ÷ ${f(2 * a)}`)
            .passo(`x₁ ≅ ${f(x1)} e x₂ ≅ ${f(x2)}`)
            .passo(`${trinomio} = a(x − x₁)(x − x₂) ≅ <b>${forma}</b>`)
            .definirResposta(`${trinomio} ≅ <mark>${forma}</mark>`);
    }

    /** Devolve { ra, rc, sinal } se ax² + bx + c = (ra·x + sinal·rc)². */
    quadradoPerfeito(a, b, c) {
        if (a <= 0 || c <= 0) return null;
        const ra = Math.sqrt(a);
        const rc = Math.sqrt(c);
        const exata = (n) => Math.abs(n * 1000 - Math.round(n * 1000)) < 1e-9;
        if (!exata(ra) || !exata(rc)) return null;
        if (Math.abs(Math.abs(b) - 2 * ra * rc) > 1e-9) return null;
        return { ra, rc, sinal: b < 0 ? -1 : 1 };
    }

    /**
     * a(x − n₁/d₁)(x − n₂/d₂) = k(d₁x − n₁)(d₂x − n₂), com k = a ÷ (d₁·d₂).
     * Ex.: 2x² − x − 3 → raízes −1 e 3/2 → (x + 1)(2x − 3).
     */
    formaFatorada(a, raizes) {
        const k = a / (raizes[0][1] * raizes[1][1]);
        const fatores = raizes.map(([n, d]) => {
            const binomio = Formatador.polinomio([[d, 'x'], [-n, '']]);
            return binomio.includes(' ') ? `(${binomio})` : binomio;
        });
        const iguais = fatores[0] === fatores[1];
        const corpo = iguais ? (fatores[0].startsWith('(') ? `${fatores[0]}²` : `${fatores[0]}²`) : fatores.join('');
        // "x" sozinho vai para a frente: x(x + 2) em vez de (x + 2)x.
        const ordenado = !iguais && !fatores[1].startsWith('(') ? fatores[1] + fatores[0] : corpo;
        const inicio = k === 1 ? '' : k === -1 ? '−' : Formatador.numero(k);
        return inicio + ordenado;
    }
}
