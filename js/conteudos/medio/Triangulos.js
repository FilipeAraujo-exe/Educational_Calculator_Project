/**
 * Triângulos quaisquer (leis dos senos e dos cossenos)
 * e relações métricas no triângulo retângulo.
 */
class Triangulos extends Conteudo {
    static EXEMPLOS = {
        'cossenos-lado': ['5', '7', '60'],
        'cossenos-angulo': ['7', '5', '8'],
        senos: ['10', '30', '45'],
        metricas: ['6', '8', ''],
    };

    constructor() {
        super({
            id: 'triangulos',
            nivel: 3,
            nome: 'Leis dos senos e cossenos',
            descricao: 'Resolva triângulos quaisquer e use as relações métricas do triângulo retângulo.',
            campos: [
                Campo.selecao('tipo', 'O que você tem?', [
                    ['cossenos-lado', '2 lados e o ângulo entre eles'],
                    ['cossenos-angulo', 'os 3 lados'],
                    ['senos', '1 lado e 2 ângulos'],
                    ['metricas', 'os 2 catetos (relações métricas)'],
                ], 'cossenos-lado'),
                Campo.numero('m1', 'Lado b', '5', { positivo: true }),
                Campo.numero('m2', 'Lado c', '7', { positivo: true }),
                Campo.numero('m3', 'Ângulo A', '60', { positivo: true }),
            ],
        });
    }

    rotulos(valores) {
        switch (valores.tipo) {
            case 'cossenos-lado': return { m1: 'Lado b', m2: 'Lado c', m3: 'Ângulo A entre b e c (graus)' };
            case 'cossenos-angulo': return { m1: 'Lado a', m2: 'Lado b', m3: 'Lado c' };
            case 'senos': return { m1: 'Lado a', m2: 'Ângulo A, oposto ao lado a (graus)', m3: 'Ângulo B (graus)' };
            default: return { m1: 'Cateto b', m2: 'Cateto c', m3: null };
        }
    }

    ajustarValores(valores, campoAlterado) {
        if (campoAlterado === 'tipo') {
            [valores.m1, valores.m2, valores.m3] = Triangulos.EXEMPLOS[valores.tipo];
        }
        return valores;
    }

    static rad(graus) {
        return (graus * Math.PI) / 180;
    }

    static graus(rad) {
        return (rad * 180) / Math.PI;
    }

    /** Lê as medidas visíveis e confere se são positivas. */
    lerMedidas(valores) {
        const rotulos = this.rotulos(valores);
        return ['m1', 'm2', 'm3']
            .filter((id) => rotulos[id])
            .map((id) => {
                const valor = Leitor.numero(valores[id], rotulos[id]);
                if (valor <= 0) throw new ErroEntrada(`“${rotulos[id]}” deve ser maior que zero.`);
                return valor;
            });
    }

    calcular(valores) {
        const medidas = this.lerMedidas(valores);
        switch (valores.tipo) {
            case 'cossenos-lado': return this.ladoPorCossenos(...medidas);
            case 'cossenos-angulo': return this.angulosPorCossenos(...medidas);
            case 'senos': return this.leiDosSenos(...medidas);
            default: return this.relacoesMetricas(...medidas);
        }
    }

    ladoPorCossenos(b, c, A) {
        const f = Formatador.numero;
        if (A >= 180) throw new ErroEntrada('O ângulo deve ser menor que 180°.');
        const cosA = Math.cos(Triangulos.rad(A));
        const a2 = b * b + c * c - 2 * b * c * cosA;
        const a = Math.sqrt(a2);
        const area = (b * c * Math.sin(Triangulos.rad(A))) / 2;

        return new Resultado(`Lado a ≅ <mark>${f(a)}</mark>`)
            .passo('Lei dos cossenos: a² = b² + c² − 2·b·c·cos A')
            .passo(`a² = ${f(b)}² + ${f(c)}² − 2·${f(b)}·${f(c)}·cos ${f(A)}°`)
            .passo(`a² = ${f(b * b)} + ${f(c * c)} − ${f(2 * b * c)} · ${f(cosA)} = ${f(a2)}`)
            .passo(`a = √${f(a2)} ≅ <b>${f(a)}</b>`)
            .passo(`Área do triângulo = (b · c · sen A) ÷ 2 ≅ ${f(area)}`)
            .passo('Se A = 90°, cos A = 0 e a fórmula vira o Teorema de Pitágoras.');
    }

    angulosPorCossenos(a, b, c) {
        const f = Formatador.numero;
        if (a >= b + c || b >= a + c || c >= a + b) {
            throw new ErroEntrada('Esses lados não formam um triângulo: cada lado deve ser menor que a soma dos outros dois.');
        }
        const cosA = (b * b + c * c - a * a) / (2 * b * c);
        const cosB = (a * a + c * c - b * b) / (2 * a * c);
        const A = Triangulos.graus(Math.acos(cosA));
        const B = Triangulos.graus(Math.acos(cosB));
        const C = 180 - A - B;
        const s = (a + b + c) / 2;
        const area = Math.sqrt(s * (s - a) * (s - b) * (s - c));
        const maior = Math.max(A, B, C);
        const tipo = Math.abs(maior - 90) < 1e-6 ? 'retângulo' : maior > 90 ? 'obtusângulo' : 'acutângulo';

        return new Resultado(`A ≅ <mark>${f(A)}°</mark> &nbsp; B ≅ <mark>${f(B)}°</mark> &nbsp; C ≅ <mark>${f(C)}°</mark>`)
            .passo('Lei dos cossenos isolando o cosseno: cos A = (b² + c² − a²) ÷ (2·b·c)')
            .passo(`cos A = (${f(b * b)} + ${f(c * c)} − ${f(a * a)}) ÷ ${f(2 * b * c)} = ${f(cosA)} → A ≅ <b>${f(A)}°</b>`)
            .passo(`cos B = (${f(a * a)} + ${f(c * c)} − ${f(b * b)}) ÷ ${f(2 * a * c)} = ${f(cosB)} → B ≅ <b>${f(B)}°</b>`)
            .passo(`C = 180° − A − B ≅ <b>${f(C)}°</b>`)
            .passo(`O triângulo é ${tipo}.`)
            .passo(`Área (fórmula de Heron, com p = ${f(s)}): √(p(p − a)(p − b)(p − c)) ≅ ${f(area)}`);
    }

    leiDosSenos(a, A, B) {
        const f = Formatador.numero;
        if (A + B >= 180) throw new ErroEntrada('A soma dos dois ângulos precisa ser menor que 180°.');
        const C = 180 - A - B;
        const senA = Math.sin(Triangulos.rad(A));
        const senB = Math.sin(Triangulos.rad(B));
        const senC = Math.sin(Triangulos.rad(C));
        const razao = a / senA;
        const b = razao * senB;
        const c = razao * senC;

        return new Resultado(`b ≅ <mark>${f(b)}</mark> &nbsp; c ≅ <mark>${f(c)}</mark> &nbsp; C = <mark>${f(C)}°</mark>`)
            .passo(`Terceiro ângulo: C = 180° − ${f(A)}° − ${f(B)}° = ${f(C)}°`)
            .passo('Lei dos senos: a ÷ sen A = b ÷ sen B = c ÷ sen C = 2R')
            .passo(`a ÷ sen A = ${f(a)} ÷ ${f(senA)} ≅ ${f(razao)}`)
            .passo(`b = ${f(razao)} × sen ${f(B)}° = ${f(razao)} × ${f(senB)} ≅ <b>${f(b)}</b>`)
            .passo(`c = ${f(razao)} × sen ${f(C)}° = ${f(razao)} × ${f(senC)} ≅ <b>${f(c)}</b>`)
            .passo(`Raio da circunferência que passa pelos vértices: R = ${f(razao)} ÷ 2 ≅ ${f(razao / 2)}`);
    }

    relacoesMetricas(b, c) {
        const f = Formatador.numero;
        const a = Math.hypot(b, c);
        const h = (b * c) / a;
        const m = (b * b) / a;
        const n = (c * c) / a;

        return new Resultado(`a = <mark>${f(a)}</mark> &nbsp; h = <mark>${f(h)}</mark> &nbsp; m = <mark>${f(m)}</mark> &nbsp; n = <mark>${f(n)}</mark>`)
            .passo('a = hipotenusa, h = altura relativa à hipotenusa, m e n = projeções dos catetos b e c sobre a hipotenusa.')
            .passo(`Hipotenusa (Pitágoras): a = √(${f(b)}² + ${f(c)}²) = <b>${f(a)}</b>`)
            .passo(`b² = a·m → m = b² ÷ a = ${f(b * b)} ÷ ${f(a)} = <b>${f(m)}</b>`)
            .passo(`c² = a·n → n = c² ÷ a = ${f(c * c)} ÷ ${f(a)} = <b>${f(n)}</b>`)
            .passo(`b·c = a·h → h = ${f(b * c)} ÷ ${f(a)} = <b>${f(h)}</b>`)
            .passo(`Confira: h² = m·n → ${f(h * h)} = ${f(m * n)} ✓ e m + n = ${f(m + n)} = a ✓`)
            .comFigura(Desenhos.figura('triangulo-retangulo', [a, b, c].map(f)));
    }
}
