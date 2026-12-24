/**
 * Ângulos e polígonos: soma dos ângulos internos, diagonais,
 * complemento e suplemento, e o terceiro ângulo de um triângulo.
 */
class AngulosPoligonos extends Conteudo {
    static NOMES = {
        3: 'triângulo', 4: 'quadrilátero', 5: 'pentágono', 6: 'hexágono', 7: 'heptágono',
        8: 'octógono', 9: 'eneágono', 10: 'decágono', 11: 'undecágono', 12: 'dodecágono',
        15: 'pentadecágono', 20: 'icoságono',
    };

    static EXEMPLOS = {
        poligono: ['6', ''],
        complemento: ['35', ''],
        triangulo: ['50', '60'],
    };

    constructor() {
        super({
            id: 'angulos',
            nivel: 2,
            nome: 'Ângulos e polígonos',
            descricao: 'Ângulos internos e diagonais de polígonos, complemento, suplemento e ângulos do triângulo.',
            campos: [
                Campo.selecao('tipo', 'O que você quer calcular?', [
                    ['poligono', 'ângulos e diagonais do polígono'],
                    ['complemento', 'complemento e suplemento'],
                    ['triangulo', '3º ângulo do triângulo'],
                ], 'poligono'),
                Campo.numero('a', 'Número de lados', '6', { positivo: true }),
                Campo.numero('b', 'Ângulo 2 (graus)', '', { positivo: true }),
            ],
        });
    }

    rotulos(valores) {
        switch (valores.tipo) {
            case 'poligono': return { a: 'Número de lados', b: null };
            case 'complemento': return { a: 'Ângulo (graus)', b: null };
            default: return { a: 'Ângulo 1 (graus)', b: 'Ângulo 2 (graus)' };
        }
    }

    ajustarValores(valores, campoAlterado) {
        if (campoAlterado === 'tipo') {
            [valores.a, valores.b] = AngulosPoligonos.EXEMPLOS[valores.tipo];
        }
        return valores;
    }

    calcular(valores) {
        switch (valores.tipo) {
            case 'poligono': return this.poligono(valores);
            case 'complemento': return this.complemento(valores);
            default: return this.triangulo(valores);
        }
    }

    poligono(valores) {
        const f = Formatador.numero;
        const n = Leitor.inteiro(valores.a, 'Número de lados');
        if (n < 3) throw new ErroEntrada('Um polígono tem pelo menos 3 lados.');
        if (n > 1000) throw new ErroEntrada('Use no máximo 1000 lados.');

        const soma = (n - 2) * 180;
        const interno = soma / n;
        const externo = 360 / n;
        const diagonais = (n * (n - 3)) / 2;
        const nome = AngulosPoligonos.NOMES[n] || `polígono de ${n} lados`;

        return new Resultado(`Soma dos ângulos internos = <mark>${f(soma)}°</mark> &nbsp; Diagonais = <mark>${f(diagonais)}</mark>`)
            .passo(`Nome: ${nome}.`)
            .passo(`De um vértice, as diagonais dividem o polígono em ${n} − 2 = ${n - 2} triângulos (veja o desenho).`)
            .passo(`Cada triângulo tem 180°: Sᵢ = (n − 2) × 180° = ${n - 2} × 180° = <b>${f(soma)}°</b>`)
            .passo(`Se o polígono for regular (lados e ângulos iguais), cada ângulo interno mede ${f(soma)}° ÷ ${n} = <b>${f(interno)}°</b>`)
            .passo(`A soma dos ângulos externos é sempre 360°. Em um polígono regular, cada um mede 360° ÷ ${n} = <b>${f(externo)}°</b>`)
            .passo(`Diagonais: d = n·(n − 3) ÷ 2 = ${n}·${n - 3} ÷ 2 = <b>${f(diagonais)}</b>`)
            .comFigura(Desenhos.poligono(n));
    }

    complemento(valores) {
        const f = Formatador.numero;
        const a = Leitor.numero(valores.a, 'Ângulo');
        if (a <= 0 || a >= 360) throw new ErroEntrada('Digite um ângulo maior que 0° e menor que 360°.');

        const tipo = a < 90 ? 'agudo (menor que 90°)'
            : a === 90 ? 'reto (exatamente 90°)'
                : a < 180 ? 'obtuso (entre 90° e 180°)'
                    : a === 180 ? 'raso (exatamente 180°)'
                        : 'côncavo (maior que 180°)';

        const resultado = new Resultado().passo(`O ângulo de ${f(a)}° é ${tipo}.`);
        const partes = [];

        if (a < 90) {
            resultado.passo(`Complemento (soma 90°): 90° − ${f(a)}° = <b>${f(90 - a)}°</b>`);
            partes.push(`complemento = <mark>${f(90 - a)}°</mark>`);
        } else {
            resultado.passo('Não tem complemento: só ângulos menores que 90° têm.');
        }

        if (a < 180) {
            resultado.passo(`Suplemento (soma 180°): 180° − ${f(a)}° = <b>${f(180 - a)}°</b>`);
            partes.push(`suplemento = <mark>${f(180 - a)}°</mark>`);
        } else {
            resultado.passo('Não tem suplemento: só ângulos menores que 180° têm.');
        }

        resultado.passo(`Replemento (soma 360°): 360° − ${f(a)}° = <b>${f(360 - a)}°</b>`);
        partes.push(`replemento = <mark>${f(360 - a)}°</mark>`);

        return resultado.definirResposta(partes.join(' &nbsp; '));
    }

    triangulo(valores) {
        const f = Formatador.numero;
        const a = Leitor.numero(valores.a, 'Ângulo 1');
        const b = Leitor.numero(valores.b, 'Ângulo 2');
        if (a <= 0 || b <= 0) throw new ErroEntrada('Os ângulos devem ser maiores que zero.');
        if (a + b >= 180) throw new ErroEntrada('A soma dos dois ângulos precisa ser menor que 180°.');

        const c = 180 - a - b;
        const maior = Math.max(a, b, c);
        const tipo = Math.abs(maior - 90) < 1e-9 ? 'retângulo (tem um ângulo de 90°)'
            : maior > 90 ? 'obtusângulo (tem um ângulo maior que 90°)'
                : 'acutângulo (todos os ângulos menores que 90°)';

        return new Resultado(`Terceiro ângulo = <mark>${f(c)}°</mark>`)
            .passo('A soma dos ângulos internos de qualquer triângulo é 180°.')
            .passo(`${f(a)}° + ${f(b)}° + x = 180°`)
            .passo(`x = 180° − ${f(a + b)}° = <b>${f(c)}°</b>`)
            .passo(`O triângulo é ${tipo}.`);
    }
}
