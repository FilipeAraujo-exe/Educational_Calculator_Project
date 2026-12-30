/**
 * Acha, com contas numéricas, os pontos importantes de uma função num intervalo:
 * zeros (onde corta o eixo x), onde corta o eixo y, máximos e mínimos,
 * e onde duas funções se cruzam.
 *
 * As funções recebem um número x e devolvem y (NaN fora do domínio).
 */
class AnaliseDeFuncao {
    static AMOSTRAS = 800;
    static MAXIMO_DE_PONTOS = 12; // função periódica (seno) não enche a tela de bolinhas

    /** Valores de f em pontos igualmente espaçados de x0 a x1. */
    static amostrar(f, x0, x1, n = AnaliseDeFuncao.AMOSTRAS) {
        const xs = [];
        const ys = [];
        for (let i = 0; i <= n; i++) {
            const x = x0 + ((x1 - x0) * i) / n;
            xs.push(x);
            ys.push(f(x));
        }
        return { xs, ys };
    }

    /** Bisseção: estreita [a; b] (com f(a) e f(b) de sinais opostos) até achar o zero. */
    static bissecao(f, a, b) {
        let fa = f(a);
        for (let i = 0; i < 60; i++) {
            const m = (a + b) / 2;
            const fm = f(m);
            if (!isFinite(fm)) return null;
            if (fm === 0) return m;
            if (Math.sign(fm) === Math.sign(fa)) {
                a = m;
                fa = fm;
            } else {
                b = m;
            }
        }
        return (a + b) / 2;
    }

    /** Busca da razão áurea: acha o máximo (ou mínimo) de f em [a; b]. */
    static extremoEm(f, a, b, maximo) {
        const g = maximo ? (x) => -f(x) : f;
        const razao = (Math.sqrt(5) - 1) / 2;
        let c = b - razao * (b - a);
        let d = a + razao * (b - a);
        for (let i = 0; i < 60; i++) {
            if (g(c) < g(d)) b = d;
            else a = c;
            c = b - razao * (b - a);
            d = a + razao * (b - a);
        }
        return (a + b) / 2;
    }

    /** Tolerância para dizer que um valor "é zero", conforme o tamanho dos números da tela. */
    static tolerancia(ys) {
        const finitos = ys.filter((y) => isFinite(y)).map(Math.abs);
        const escala = finitos.length ? Math.max(1, ...finitos.slice(0, 2000)) : 1;
        return escala * 1e-7;
    }

    /** Zeros de f em [x0; x1]: troca de sinal (sem saltar uma assíntota) ou encostar no eixo. */
    static zeros(f, x0, x1) {
        const { xs, ys } = AnaliseDeFuncao.amostrar(f, x0, x1);
        const folga = AnaliseDeFuncao.tolerancia(ys);
        const achados = [];
        const guardar = (x) => {
            if (!achados.some((z) => Math.abs(z - x) < (x1 - x0) * 1e-4)) achados.push(x);
        };
        for (let i = 0; i < xs.length - 1; i++) {
            const a = ys[i];
            const b = ys[i + 1];
            if (!isFinite(a) || !isFinite(b)) continue;
            if (a === 0) guardar(xs[i]);
            else if (Math.sign(a) !== Math.sign(b) && b !== 0) {
                const x = AnaliseDeFuncao.bissecao(f, xs[i], xs[i + 1]);
                // Se perto do "zero" o valor é enorme, era uma assíntota (como em 1/x), não um zero.
                if (x !== null && Math.abs(f(x)) < Math.max(folga * 1e3, 1e-6)) guardar(x);
            }
        }
        // Zero que só encosta no eixo (x² em x = 0): mínimo de |f| quase zero.
        for (let i = 1; i < xs.length - 1; i++) {
            const [a, b, c] = [ys[i - 1], ys[i], ys[i + 1]].map(Math.abs);
            if (!isFinite(a) || !isFinite(b) || !isFinite(c)) continue;
            if (b <= a && b <= c && b < folga * 1e4) {
                const x = AnaliseDeFuncao.extremoEm((t) => Math.abs(f(t)), xs[i - 1], xs[i + 1], false);
                if (Math.abs(f(x)) < Math.max(folga, 1e-9)) guardar(x);
            }
        }
        return achados.sort((a, b) => a - b);
    }

    /** Máximos e mínimos locais em [x0; x1]. */
    static extremos(f, x0, x1) {
        const { xs, ys } = AnaliseDeFuncao.amostrar(f, x0, x1);
        const folga = AnaliseDeFuncao.tolerancia(ys);
        const achados = [];
        for (let i = 1; i < xs.length - 1; i++) {
            const [a, b, c] = [ys[i - 1], ys[i], ys[i + 1]];
            if (!isFinite(a) || !isFinite(b) || !isFinite(c)) continue;
            // Pico: sobe e depois desce. Vale: desce e depois sobe. (Reta parada não conta.)
            const pico = b - a > folga && b - c >= -folga && b >= c && !(b === c && b - a <= folga);
            const vale = a - b > folga && c - b >= -folga && b <= c;
            if (pico || vale) {
                const ehMaximo = pico;
                const x = AnaliseDeFuncao.extremoEm(f, xs[i - 1], xs[i + 1], ehMaximo);
                const y = f(x);
                // Bico (como |x|) ou ponta de assíntota não contam se o valor explodir.
                if (isFinite(y) && AnaliseDeFuncao.continuaEm(f, x, y, x1 - x0)) {
                    achados.push({ x, y, tipo: ehMaximo ? 'máximo' : 'mínimo' });
                }
            }
        }
        return achados;
    }

    /** A função não dá um salto em x (num salto, como nas funções por partes, não há máximo nem mínimo). */
    static continuaEm(f, x, y, largura) {
        const h = largura * 1e-7;
        const antes = f(x - h);
        const depois = f(x + h);
        const folga = 1e-4 * (1 + Math.abs(y));
        return isFinite(antes) && isFinite(depois) && Math.abs(antes - y) < folga && Math.abs(depois - y) < folga;
    }

    /** Ponto onde corta o eixo y (x = 0), se 0 estiver na tela e f existir ali. */
    static cortaEixoY(f, x0, x1) {
        if (x0 > 0 || x1 < 0) return null;
        const y = f(0);
        return isFinite(y) ? { x: 0, y } : null;
    }

    /** Onde f e g se cruzam em [x0; x1]. */
    static intersecoes(f, g, x0, x1) {
        return AnaliseDeFuncao.zeros((x) => f(x) - g(x), x0, x1).map((x) => ({ x, y: f(x) }));
    }

    /** Número arredondado para mostrar: 3 casas, vírgula decimal. */
    static numero(n) {
        const arredondado = Math.round(n * 1000) / 1000;
        return Formatador.numero(Object.is(arredondado, -0) ? 0 : arredondado);
    }

    static ponto(x, y) {
        return `(${AnaliseDeFuncao.numero(x)}; ${AnaliseDeFuncao.numero(y)})`;
    }
}
