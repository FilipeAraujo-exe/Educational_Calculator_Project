/**
 * Física 1 · Mecânica: vetores.
 * Decompõe (aₓ = a · cos θ, aᵧ = a · sen θ), compõe (a = √(aₓ² + aᵧ²)), soma dois vetores
 * e faz os produtos escalar e vetorial pelas componentes.
 */
class Vetores extends Conteudo {
    constructor() {
        super({
            id: 'vetores',
            area: 'fisica',
            nivel: 1,
            nome: 'Vetores (componentes, soma e produtos)',
            descricao: 'Componentes de um vetor, módulo e ângulo, soma de dois vetores, vetor unitário e produtos escalar e vetorial.',
            dica: 'Ângulos em graus, medidos a partir do eixo x, no sentido anti-horário. Componentes separadas por ponto e vírgula: 3; 4; 0 (x; y; z).',
            campos: [
                Campo.selecao('tipo', 'O que fazer', [
                    ['decompor', 'decompor: módulo e ângulo → componentes'],
                    ['compor', 'compor: componentes → módulo e ângulo'],
                    ['somar', 'somar dois vetores'],
                    ['escalar', 'produto escalar (a · b)'],
                    ['vetorial', 'produto vetorial (a × b)'],
                ], 'decompor'),
                Campo.numero('a', 'Módulo do vetor a', '10', { positivo: true }),
                Campo.numero('ta', 'Ângulo de a (°)', '30'),
                Campo.numero('b', 'Módulo do vetor b', '8', { positivo: true }),
                Campo.numero('tb', 'Ângulo de b (°)', '120'),
                Campo.numero('ax', 'Componente aₓ', '3'),
                Campo.numero('ay', 'Componente aᵧ', '4'),
                Campo.texto('va', 'Vetor a: componentes x; y; z', '3; 4; 0'),
                Campo.texto('vb', 'Vetor b: componentes x; y; z', '1; 2; 2'),
            ],
        });
    }

    rotulos(valores) {
        const t = valores.tipo;
        const mostra = (condicao, rotulo) => (condicao ? rotulo : null);
        return {
            tipo: 'O que fazer',
            a: mostra(t === 'decompor' || t === 'somar', 'Módulo do vetor a'),
            ta: mostra(t === 'decompor' || t === 'somar', 'Ângulo de a (°)'),
            b: mostra(t === 'somar', 'Módulo do vetor b'),
            tb: mostra(t === 'somar', 'Ângulo de b (°)'),
            ax: mostra(t === 'compor', 'Componente aₓ'),
            ay: mostra(t === 'compor', 'Componente aᵧ'),
            va: mostra(t === 'escalar' || t === 'vetorial', 'Vetor a: componentes x; y; z'),
            vb: mostra(t === 'escalar' || t === 'vetorial', 'Vetor b: componentes x; y; z'),
        };
    }

    formulas(valores) {
        const mapa = {
            decompor: ['aₓ = a · cos θ', 'aᵧ = a · sen θ'],
            compor: ['a = √(aₓ² + aᵧ²)', 'θ = arctg(aᵧ ÷ aₓ) (conferindo o quadrante)', 'Vetor unitário: â = a⃗ ÷ a'],
            somar: ['rₓ = aₓ + bₓ; rᵧ = aᵧ + bᵧ', 'r = √(rₓ² + rᵧ²)'],
            escalar: ['a · b = aₓ · bₓ + aᵧ · bᵧ + a<sub>z</sub> · b<sub>z</sub>', 'a · b = a · b · cos θ'],
            vetorial: ['a × b = (aᵧb<sub>z</sub> − a<sub>z</sub>bᵧ; a<sub>z</sub>bₓ − aₓb<sub>z</sub>; aₓbᵧ − aᵧbₓ)', '|a × b| = a · b · sen θ', 'Direção: regra da mão direita'],
        };
        return mapa[valores.tipo] || [];
    }

    /** Lê "3; 4; 0" (z opcional) como [3, 4, 0]. */
    static lerVetor(texto, rotulo) {
        const numeros = Leitor.lista(texto, rotulo);
        if (numeros.length < 2 || numeros.length > 3) throw new ErroEntrada(`Escreva “${rotulo}” com 2 ou 3 componentes, por exemplo: 3; 4; 0`);
        return numeros.length === 2 ? [...numeros, 0] : numeros;
    }

    /** Módulo e ângulo (0° a 360°) de componentes (x, y). */
    static polar(x, y) {
        let angulo = (Math.atan2(y, x) * 180) / Math.PI;
        if (angulo < 0) angulo += 360;
        return [Math.hypot(x, y), angulo];
    }

    calcular(valores) {
        const f = Formatador.numero;
        const p = Formatador.parenteses;
        const rad = CalculadoraDeFormulas.rad;
        const resultado = new Resultado();
        const tipo = valores.tipo;

        if (tipo === 'decompor' || tipo === 'somar') {
            const a = Leitor.numero(valores.a, 'Módulo de a');
            const ta = Leitor.numero(valores.ta, 'Ângulo de a');
            const ax = a * Math.cos(rad(ta));
            const ay = a * Math.sin(rad(ta));
            resultado
                .passo(`aₓ = a · cos θ = ${f(a)} · cos ${f(ta)}° = ${f(ax)}`)
                .passo(`aᵧ = a · sen θ = ${f(a)} · sen ${f(ta)}° = ${f(ay)}`);
            if (tipo === 'decompor') return resultado.definirResposta(`aₓ ≅ <mark>${f(ax)}</mark> &nbsp; aᵧ ≅ <mark>${f(ay)}</mark>`);

            const b = Leitor.numero(valores.b, 'Módulo de b');
            const tb = Leitor.numero(valores.tb, 'Ângulo de b');
            const bx = b * Math.cos(rad(tb));
            const by = b * Math.sin(rad(tb));
            resultado
                .passo(`bₓ = ${f(b)} · cos ${f(tb)}° = ${f(bx)}; bᵧ = ${f(b)} · sen ${f(tb)}° = ${f(by)}`)
                .passo(`rₓ = aₓ + bₓ = ${f(ax)} + ${p(bx)} = ${f(ax + bx)}; rᵧ = aᵧ + bᵧ = ${f(ay)} + ${p(by)} = ${f(ay + by)}`);
            const [r, tr] = Vetores.polar(ax + bx, ay + by);
            resultado
                .passo(`r = √(rₓ² + rᵧ²) = √(${p(ax + bx)}² + ${p(ay + by)}²) ≅ <b>${f(r)}</b>`)
                .passo(`Ângulo: θ ≅ <b>${f(tr)}°</b> (a partir do eixo x)`);
            return resultado.definirResposta(`r ≅ <mark>${f(r)}</mark> a <mark>${f(tr)}°</mark>`);
        }

        if (tipo === 'compor') {
            const ax = Leitor.numero(valores.ax, 'aₓ');
            const ay = Leitor.numero(valores.ay, 'aᵧ');
            const [a, ta] = Vetores.polar(ax, ay);
            if (a === 0) throw new ErroEntrada('O vetor nulo (0; 0) não tem direção.');
            resultado
                .passo(`a = √(aₓ² + aᵧ²) = √(${p(ax)}² + ${p(ay)}²) = √${f(ax ** 2 + ay ** 2)} ${Formatador.igualOuAprox(a)}`)
                .passo(`θ = arctg(aᵧ ÷ aₓ), conferindo o quadrante: θ ≅ <b>${f(ta)}°</b>`)
                .passo(`Vetor unitário: â = (${f(ax / a)}; ${f(ay / a)})`);
            return resultado.definirResposta(`a ${Formatador.ehExato(a) ? '=' : '≅'} <mark>${f(a)}</mark> &nbsp; θ ≅ <mark>${f(ta)}°</mark>`);
        }

        const [ax, ay, az] = Vetores.lerVetor(valores.va, 'Vetor a');
        const [bx, by, bz] = Vetores.lerVetor(valores.vb, 'Vetor b');
        const ma = Math.hypot(ax, ay, az);
        const mb = Math.hypot(bx, by, bz);
        if (tipo === 'escalar') {
            const escalar = ax * bx + ay * by + az * bz;
            resultado.passo(`a · b = ${f(ax)} · ${p(bx)} + ${f(ay)} · ${p(by)} + ${f(az)} · ${p(bz)} = <b>${f(escalar)}</b>`);
            if (ma && mb) {
                const angulo = (Math.acos(Math.max(-1, Math.min(1, escalar / (ma * mb)))) * 180) / Math.PI;
                resultado
                    .passo(`|a| = ${f(ma)}; |b| = ${f(mb)}`)
                    .passo(`Ângulo entre eles: cos θ = (a · b) ÷ (|a| · |b|) = ${f(escalar / (ma * mb))} → θ ≅ ${f(angulo)}°`);
            }
            if (escalar === 0) resultado.passo('Produto escalar zero: os vetores são perpendiculares.', null);
            return resultado.definirResposta(`a · b = <mark>${f(escalar)}</mark>`);
        }

        const cx = ay * bz - az * by;
        const cy = az * bx - ax * bz;
        const cz = ax * by - ay * bx;
        resultado
            .passo(`x: aᵧ · b<sub>z</sub> − a<sub>z</sub> · bᵧ = ${f(ay)} · ${p(bz)} − ${f(az)} · ${p(by)} = ${f(cx)}`)
            .passo(`y: a<sub>z</sub> · bₓ − aₓ · b<sub>z</sub> = ${f(az)} · ${p(bx)} − ${f(ax)} · ${p(bz)} = ${f(cy)}`)
            .passo(`z: aₓ · bᵧ − aᵧ · bₓ = ${f(ax)} · ${p(by)} − ${f(ay)} · ${p(bx)} = ${f(cz)}`);
        const modulo = Math.hypot(cx, cy, cz);
        resultado.passo(`|a × b| = √(${p(cx)}² + ${p(cy)}² + ${p(cz)}²) ${Formatador.igualOuAprox(modulo)} (área do paralelogramo formado por a e b)`);
        return resultado.definirResposta(`a × b = <mark>(${f(cx)}; ${f(cy)}; ${f(cz)})</mark> &nbsp; |a × b| ${Formatador.ehExato(modulo) ? '=' : '≅'} ${f(modulo)}`);
    }
}
