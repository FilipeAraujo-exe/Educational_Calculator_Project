/**
 * Área e perímetro das principais figuras planas, com desenho.
 */
class AreaPerimetro extends Conteudo {
    /** Medidas pedidas para cada figura (na ordem m1, m2, m3). */
    static MEDIDAS = {
        quadrado: ['Lado'],
        retangulo: ['Base', 'Altura'],
        triangulo: ['Base', 'Altura'],
        paralelogramo: ['Base', 'Altura'],
        trapezio: ['Base maior (B)', 'Base menor (b)', 'Altura (h)'],
        losango: ['Diagonal maior (D)', 'Diagonal menor (d)'],
        circulo: ['Raio (r)'],
    };

    constructor() {
        super({
            id: 'areas',
            nivel: 2,
            nome: 'Área e perímetro',
            descricao: 'Área e perímetro das principais figuras planas.',
            campos: [
                Campo.selecao('figura', 'Figura', [
                    ['quadrado', 'Quadrado'],
                    ['retangulo', 'Retângulo'],
                    ['triangulo', 'Triângulo'],
                    ['paralelogramo', 'Paralelogramo'],
                    ['trapezio', 'Trapézio'],
                    ['losango', 'Losango'],
                    ['circulo', 'Círculo'],
                ], 'trapezio'),
                Campo.numero('m1', 'Medida 1', '10', { positivo: true }),
                Campo.numero('m2', 'Medida 2', '6', { positivo: true }),
                Campo.numero('m3', 'Medida 3', '4', { positivo: true }),
            ],
        });
    }

    /** Dá nome a cada medida e esconde (null) as que a figura não usa. */
    rotulos(valores) {
        const nomes = AreaPerimetro.MEDIDAS[valores.figura] || [];
        return { m1: nomes[0] || null, m2: nomes[1] || null, m3: nomes[2] || null };
    }

    calcular(valores) {
        const f = Formatador.numero;
        const figura = valores.figura;
        const nomes = AreaPerimetro.MEDIDAS[figura];

        const medidas = nomes.map((nome, i) => {
            const valor = Leitor.numero(valores['m' + (i + 1)], nome);
            if (valor <= 0) throw new ErroEntrada(`“${nome}” deve ser maior que zero.`);
            return valor;
        });

        const resultado = new Resultado();
        const { area, perimetro } = this.calcularFigura(figura, medidas, resultado);

        resultado.passo('Lembre: a área fica na unidade ao quadrado (cm², m²) e o perímetro na unidade simples (cm, m).');
        resultado.definirResposta(
            `Área = <mark>${f(area)}</mark>` +
            (perimetro !== undefined ? ` &nbsp; Perímetro = <mark>${f(perimetro)}</mark>` : '')
        );
        return resultado.comFigura(Desenhos.figura(figura, medidas.map(f)));
    }

    calcularFigura(figura, [a, b, c], resultado) {
        const f = Formatador.numero;

        switch (figura) {
            case 'quadrado': {
                resultado
                    .passo(`Área = lado × lado = ${f(a)} × ${f(a)} = <b>${f(a * a)}</b>`)
                    .passo(`Perímetro = 4 × lado = 4 × ${f(a)} = <b>${f(4 * a)}</b>`);
                return { area: a * a, perimetro: 4 * a };
            }
            case 'retangulo': {
                resultado
                    .passo(`Área = base × altura = ${f(a)} × ${f(b)} = <b>${f(a * b)}</b>`)
                    .passo(`Perímetro = 2 × (base + altura) = 2 × (${f(a)} + ${f(b)}) = <b>${f(2 * (a + b))}</b>`);
                return { area: a * b, perimetro: 2 * (a + b) };
            }
            case 'triangulo': {
                resultado
                    .passo(`Área = (base × altura) ÷ 2 = (${f(a)} × ${f(b)}) ÷ 2 = <b>${f((a * b) / 2)}</b>`)
                    .passo('Para o perímetro, some as medidas dos três lados.');
                return { area: (a * b) / 2 };
            }
            case 'paralelogramo': {
                resultado
                    .passo(`Área = base × altura = ${f(a)} × ${f(b)} = <b>${f(a * b)}</b>`)
                    .passo('Para o perímetro, some os quatro lados.');
                return { area: a * b };
            }
            case 'trapezio': {
                const area = ((a + b) * c) / 2;
                resultado.passo(`Área = (B + b) × h ÷ 2 = (${f(a)} + ${f(b)}) × ${f(c)} ÷ 2 = ${f(a + b)} × ${f(c)} ÷ 2 = <b>${f(area)}</b>`);
                return { area };
            }
            case 'losango': {
                const lado = Math.hypot(a / 2, b / 2);
                resultado
                    .passo(`Área = (D × d) ÷ 2 = (${f(a)} × ${f(b)}) ÷ 2 = <b>${f((a * b) / 2)}</b>`)
                    .passo(`Lado (Pitágoras com metade das diagonais): √(${f(a / 2)}² + ${f(b / 2)}²) ≅ ${f(lado)}`)
                    .passo(`Perímetro = 4 × lado ≅ <b>${f(4 * lado)}</b>`);
                return { area: (a * b) / 2, perimetro: 4 * lado };
            }
            default: { // círculo
                const area = Math.PI * a * a;
                const comprimento = 2 * Math.PI * a;
                resultado
                    .passo(`Área = π × r² = 3,1416 × ${f(a)}² ≅ <b>${f(area)}</b>`)
                    .passo(`Comprimento (perímetro) = 2 × π × r = 2 × 3,1416 × ${f(a)} ≅ <b>${f(comprimento)}</b>`)
                    .passo(`Usando π = 3,14: área = ${f(3.14 * a * a)} e comprimento = ${f(6.28 * a)}`);
                return { area, perimetro: comprimento };
            }
        }
    }
}
