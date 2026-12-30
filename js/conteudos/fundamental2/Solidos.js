/**
 * Volume e área da superfície de sólidos geométricos, com desenho.
 */
class Solidos extends Conteudo {
    static MEDIDAS = {
        cubo: ['Aresta (a)'],
        paralelepipedo: ['Comprimento (a)', 'Largura (b)', 'Altura (c)'],
        cilindro: ['Raio da base (r)', 'Altura (h)'],
        cone: ['Raio da base (r)', 'Altura (h)'],
        piramide: ['Lado da base quadrada (l)', 'Altura (h)'],
        'prisma-triangular': ['Aresta da base (l)', 'Altura do prisma (h)'],
        'prisma-hexagonal': ['Aresta da base (l)', 'Altura do prisma (h)'],
        'piramide-triangular': ['Aresta da base (l)', 'Altura da pirâmide (h)'],
        'piramide-hexagonal': ['Aresta da base (l)', 'Altura da pirâmide (h)'],
        esfera: ['Raio (r)'],
    };

    /** Quantos litros cabem em 1 unidade cúbica: 1 cm³ = 0,001 L, 1 dm³ = 1 L, 1 m³ = 1.000 L. */
    static LITROS = { mm: 1e-6, cm: 1e-3, dm: 1, m: 1000 };

    /** Como explicar a troca para litros em cada unidade. */
    static REGRA_LITROS = {
        mm: '1 L = 1.000.000 mm³',
        cm: '1 L = 1.000 cm³',
        dm: '1 L = 1 dm³',
        m: '1 m³ = 1.000 L',
    };

    /** Bases regulares dos prismas e pirâmides: número de lados e como achar a área. */
    static BASES = {
        triangular: { lados: 3, nome: 'triângulo equilátero', formula: 'l²·√3 ÷ 4', area: (l) => (l * l * Math.sqrt(3)) / 4 },
        quadrada: { lados: 4, nome: 'quadrado', formula: 'l²', area: (l) => l * l },
        hexagonal: { lados: 6, nome: 'hexágono regular (6 triângulos equiláteros)', formula: '6 · l²·√3 ÷ 4', area: (l) => (6 * l * l * Math.sqrt(3)) / 4 },
    };

    static CAVALIERI = 'Princípio de Cavalieri: sólidos com a mesma altura e seções de mesma área têm o mesmo volume. ' +
        'Por isso V = área da base × altura vale para prismas e cilindros.';

    constructor() {
        super({
            id: 'solidos',
            nivel: 2,
            nome: 'Volume de sólidos',
            descricao: 'Volume e área da superfície de cubo, paralelepípedo, prismas, cilindro, cone, pirâmides e esfera.',
            campos: [
                Campo.selecao('figura', 'Sólido', [
                    ['cubo', 'Cubo'],
                    ['paralelepipedo', 'Paralelepípedo (bloco retangular)'],
                    ['prisma-triangular', 'Prisma de base triangular'],
                    ['prisma-hexagonal', 'Prisma de base hexagonal'],
                    ['cilindro', 'Cilindro'],
                    ['cone', 'Cone'],
                    ['piramide-triangular', 'Pirâmide de base triangular'],
                    ['piramide', 'Pirâmide de base quadrada'],
                    ['piramide-hexagonal', 'Pirâmide de base hexagonal'],
                    ['esfera', 'Esfera'],
                ], 'cilindro'),
                Campo.selecao('unidade', 'Unidade das medidas', [
                    ['cm', 'centímetro (cm)'],
                    ['m', 'metro (m)'],
                    ['dm', 'decímetro (dm)'],
                    ['mm', 'milímetro (mm)'],
                ], 'cm'),
                Campo.numero('m1', 'Medida 1', '3', { positivo: true }),
                Campo.numero('m2', 'Medida 2', '10', { positivo: true }),
                Campo.numero('m3', 'Medida 3', '4', { positivo: true }),
            ],
        });
    }

    rotulos(valores) {
        const nomes = Solidos.MEDIDAS[valores.figura] || [];
        return { m1: nomes[0] || null, m2: nomes[1] || null, m3: nomes[2] || null };
    }

    calcular(valores) {
        const f = Formatador.numero;
        const figura = valores.figura;
        const medidas = Solidos.MEDIDAS[figura].map((nome, i) => {
            const valor = Leitor.numero(valores['m' + (i + 1)], nome);
            if (valor <= 0) throw new ErroEntrada(`“${nome}” deve ser maior que zero.`);
            return valor;
        });

        const unidade = Solidos.LITROS[valores.unidade] ? valores.unidade : 'cm';
        const resultado = new Resultado();
        const { volume, area } = this.calcularSolido(figura, medidas, resultado);
        const litros = volume * Solidos.LITROS[unidade];

        resultado
            .passo(`Como as medidas estão em ${unidade}, o volume fica em ${unidade}³ e a área em ${unidade}².`, null)
            .passo(`Em litros: ${f(volume)} ${unidade}³ = <b>${Formatador.numeroOuCientifica(litros)}</b> L (${Solidos.REGRA_LITROS[unidade]})`)
            .definirResposta(
                `Volume = <mark>${f(volume)}</mark> ${unidade}³ (${Formatador.numeroOuCientifica(litros)} L) &nbsp; Área total = <mark>${f(area)}</mark> ${unidade}²`
            );

        return resultado.comFigura(Desenhos.solido(figura, medidas.map(f)));
    }

    /** Pirâmide regular de base triangular ou hexagonal. */
    static piramide(tipo, l, h, resultado) {
        const f = Formatador.numero;
        const base = tipo.area(l);
        // Apótema da base: distância do centro da base até o meio de uma aresta
        const apotemaBase = l / (2 * Math.tan(Math.PI / tipo.lados));
        const formulaApotema = tipo.lados === 3 ? 'l·√3 ÷ 6' : 'l·√3 ÷ 2';
        const apotema = Math.hypot(h, apotemaBase);
        const lateral = (tipo.lados * l * apotema) / 2;
        resultado
            .passo(`A base é um ${tipo.nome} de aresta l = ${f(l)}.`)
            .passo(`Área da base = ${tipo.formula} ≅ ${f(base)}`)
            .passo(`Volume = (área da base × altura) ÷ 3 = (${f(base)} × ${f(h)}) ÷ 3 ≅ <b>${f((base * h) / 3)}</b>`)
            .passo('A pirâmide cabe 3 vezes dentro do prisma de mesma base e altura.')
            .passo(`Apótema da base = ${formulaApotema} ≅ ${f(apotemaBase)}`)
            .passo(`Apótema da face (Pitágoras): √(h² + apótema da base²) = √(${f(h * h)} + ${f(apotemaBase ** 2)}) ≅ ${f(apotema)}`)
            .passo(`Área lateral = ${tipo.lados} triângulos = ${tipo.lados} × (${f(l)} × ${f(apotema)} ÷ 2) ≅ ${f(lateral)}; área total ≅ <b>${f(base + lateral)}</b>`);
        return { volume: (base * h) / 3, area: base + lateral };
    }

    calcularSolido(figura, [a, b, c], resultado) {
        const f = Formatador.numero;

        switch (figura) {
            case 'cubo': {
                resultado
                    .passo(`Volume = aresta³ = ${f(a)} × ${f(a)} × ${f(a)} = <b>${f(a ** 3)}</b>`)
                    .passo(`Área total = 6 faces quadradas = 6 × ${f(a)}² = <b>${f(6 * a * a)}</b>`)
                    .passo(`Diagonal do cubo = a√3 ≅ ${f(a * Math.sqrt(3))}`);
                return { volume: a ** 3, area: 6 * a * a };
            }
            case 'paralelepipedo': {
                const area = 2 * (a * b + a * c + b * c);
                resultado
                    .passo(`Volume = comprimento × largura × altura = ${f(a)} × ${f(b)} × ${f(c)} = <b>${f(a * b * c)}</b>`)
                    .passo(`Área total = 2·(ab + ac + bc) = 2·(${f(a * b)} + ${f(a * c)} + ${f(b * c)}) = <b>${f(area)}</b>`)
                    .passo(`Diagonal = √(a² + b² + c²) ≅ ${f(Math.hypot(a, b, c))}`)
                    .passo(Solidos.CAVALIERI);
                return { volume: a * b * c, area };
            }
            case 'cilindro': {
                const base = Math.PI * a * a;
                const lateral = 2 * Math.PI * a * b;
                resultado
                    .passo(`Área da base = π·r² = 3,1416 × ${f(a)}² ≅ ${f(base)}`)
                    .passo(`Volume = área da base × altura = ${f(base)} × ${f(b)} ≅ <b>${f(base * b)}</b>`)
                    .passo(`Área lateral = 2·π·r·h = 2 × 3,1416 × ${f(a)} × ${f(b)} ≅ ${f(lateral)}`)
                    .passo(`Área total = 2 bases + lateral = 2 × ${f(base)} + ${f(lateral)} ≅ <b>${f(2 * base + lateral)}</b>`)
                    .passo(Solidos.CAVALIERI);
                return { volume: base * b, area: 2 * base + lateral };
            }
            case 'cone': {
                const geratriz = Math.hypot(a, b);
                const base = Math.PI * a * a;
                const lateral = Math.PI * a * geratriz;
                resultado
                    .passo(`Volume = (área da base × altura) ÷ 3 = (${f(base)} × ${f(b)}) ÷ 3 ≅ <b>${f((base * b) / 3)}</b>`)
                    .passo('O cone cabe 3 vezes dentro do cilindro de mesma base e altura.')
                    .passo(`Geratriz (Pitágoras): g = √(r² + h²) = √(${f(a * a)} + ${f(b * b)}) ≅ ${f(geratriz)}`)
                    .passo(`Área lateral = π·r·g ≅ ${f(lateral)}; área total = base + lateral ≅ <b>${f(base + lateral)}</b>`);
                return { volume: (base * b) / 3, area: base + lateral };
            }
            case 'prisma-triangular':
            case 'prisma-hexagonal': {
                const tipo = Solidos.BASES[figura.split('-')[1]];
                const base = tipo.area(a);
                const lateral = tipo.lados * a * b;
                resultado
                    .passo(`A base é um ${tipo.nome} de aresta l = ${f(a)}.`)
                    .passo(`Área da base = ${tipo.formula} = ${f(base)}`)
                    .passo(`Volume = área da base × altura = ${f(base)} × ${f(b)} ≅ <b>${f(base * b)}</b>`)
                    .passo(`Área lateral = ${tipo.lados} retângulos de ${f(a)} × ${f(b)} = ${f(lateral)}`)
                    .passo(`Área total = 2 bases + lateral = 2 × ${f(base)} + ${f(lateral)} ≅ <b>${f(2 * base + lateral)}</b>`)
                    .passo(Solidos.CAVALIERI);
                return { volume: base * b, area: 2 * base + lateral };
            }
            case 'piramide-triangular':
            case 'piramide-hexagonal':
                return Solidos.piramide(Solidos.BASES[figura.split('-')[1]], a, b, resultado);
            case 'piramide': {
                const base = a * a;
                const apotema = Math.hypot(b, a / 2);
                const lateral = 2 * a * apotema;
                resultado
                    .passo(`Área da base = l² = ${f(a)}² = ${f(base)}`)
                    .passo(`Volume = (área da base × altura) ÷ 3 = (${f(base)} × ${f(b)}) ÷ 3 = <b>${f((base * b) / 3)}</b>`)
                    .passo(`Apótema da face (Pitágoras): √(h² + (l/2)²) = √(${f(b * b)} + ${f((a / 2) ** 2)}) ≅ ${f(apotema)}`)
                    .passo(`Área lateral = 4 triângulos = 4 × (${f(a)} × ${f(apotema)} ÷ 2) ≅ ${f(lateral)}; área total ≅ <b>${f(base + lateral)}</b>`);
                return { volume: (base * b) / 3, area: base + lateral };
            }
            default: { // esfera
                const volume = (4 / 3) * Math.PI * a ** 3;
                const area = 4 * Math.PI * a * a;
                resultado
                    .passo(`Volume = (4/3)·π·r³ = (4/3) × 3,1416 × ${f(a)}³ ≅ <b>${f(volume)}</b>`)
                    .passo(`Área da superfície = 4·π·r² = 4 × 3,1416 × ${f(a)}² ≅ <b>${f(area)}</b>`);
                return { volume, area };
            }
        }
    }
}
