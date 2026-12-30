/**
 * Polígonos regulares: perímetro, área, apótema, raio e ângulos,
 * a partir do número de lados e de uma medida (lado, apótema ou raio).
 */
class PoligonosRegulares extends Conteudo {
    static NOMES = {
        3: 'triângulo equilátero', 4: 'quadrado', 5: 'pentágono regular', 6: 'hexágono regular',
        7: 'heptágono regular', 8: 'octógono regular', 9: 'eneágono regular', 10: 'decágono regular',
        11: 'undecágono regular', 12: 'dodecágono regular', 15: 'pentadecágono regular', 20: 'icoságono regular',
    };

    constructor() {
        super({
            id: 'poligonos-regulares',
            nivel: 3,
            nome: 'Polígonos regulares',
            descricao: 'Área, perímetro, apótema, raio e ângulos de polígonos regulares (triângulo, quadrado, pentágono, hexágono...).',
            campos: [
                Campo.numero('n', 'Número de lados', '6', { positivo: true }),
                Campo.selecao('dado', 'Medida que você tem', [
                    ['lado', 'o lado (l)'],
                    ['apotema', 'o apótema (a)'],
                    ['raio', 'o raio da circunferência circunscrita (R)'],
                ], 'lado'),
                Campo.numero('medida', 'Medida', '4', { positivo: true }),
            ],
            dica: 'Apótema: distância do centro até o meio de um lado. Raio: distância do centro até um vértice.',
        });
    }

    rotulos(valores) {
        const nomes = { lado: 'Lado (l)', apotema: 'Apótema (a)', raio: 'Raio (R)' };
        return { medida: nomes[valores.dado] || 'Medida' };
    }

    calcular(valores) {
        const f = Formatador.numero;
        const n = Leitor.inteiro(valores.n, 'Número de lados');
        if (n < 3) throw new ErroEntrada('Um polígono tem pelo menos 3 lados.');
        if (n > 100) throw new ErroEntrada('Use no máximo 100 lados.');
        const medida = Leitor.numero(valores.medida, 'Medida');
        if (medida <= 0) throw new ErroEntrada('A medida deve ser maior que zero.');

        const meioCentral = Math.PI / n;               // metade do ângulo central, em radianos
        const central = 360 / n;
        const tangente = Math.tan(meioCentral);
        const seno = Math.sin(meioCentral);
        const nome = PoligonosRegulares.NOMES[n] || `polígono regular de ${n} lados`;
        const resultado = new Resultado();

        resultado
            .passo(`${nome[0].toUpperCase() + nome.slice(1)}: ${n} lados iguais e ${n} ângulos iguais.`)
            .passo(`Ângulo central = 360° ÷ ${n} = <b>${f(central)}°</b>`)
            .passo(`Soma dos ângulos internos = (n − 2) · 180° = ${n - 2} · 180° = ${f((n - 2) * 180)}°; cada ângulo interno = ${f((n - 2) * 180)}° ÷ ${n} = <b>${f(((n - 2) * 180) / n)}°</b>`)
            .passo(`Ângulo externo = 360° ÷ ${n} = ${f(central)}°. Diagonais: n·(n − 3) ÷ 2 = ${f((n * (n - 3)) / 2)}`);

        // Liga lado, apótema e raio pelo triângulo retângulo do centro (ângulo de 180°/n no centro)
        resultado.passo(`Ligando o centro a um vértice e ao meio de um lado, forma-se um triângulo retângulo com ângulo de 180° ÷ ${n} = ${f(180 / n)}° no centro.`);
        let lado;
        let apotema;
        let raio;
        if (valores.dado === 'apotema') {
            apotema = medida;
            lado = 2 * apotema * tangente;
            raio = apotema / Math.cos(meioCentral);
            resultado.passo(`l = 2 · a · tg(${f(180 / n)}°) = 2 · ${f(apotema)} · ${f(tangente)} ≅ ${f(lado)}`);
        } else if (valores.dado === 'raio') {
            raio = medida;
            lado = 2 * raio * seno;
            apotema = raio * Math.cos(meioCentral);
            resultado.passo(`l = 2 · R · sen(${f(180 / n)}°) = 2 · ${f(raio)} · ${f(seno)} ≅ ${f(lado)}`);
        } else {
            lado = medida;
            apotema = lado / (2 * tangente);
            raio = lado / (2 * seno);
        }

        // Fórmulas exatas dos polígonos mais cobrados
        const exatas = {
            3: [`a = l·√3 ÷ 6`, `R = l·√3 ÷ 3`, `A = l²·√3 ÷ 4`],
            4: [`a = l ÷ 2`, `R = l·√2 ÷ 2`, `A = l²`],
            6: [`a = l·√3 ÷ 2`, `R = l`, `A = 6 · l²·√3 ÷ 4`],
        }[n];
        if (exatas) resultado.passo(`No ${nome}: ${exatas.join('; ')}.`);

        const perimetro = n * lado;
        const area = (perimetro * apotema) / 2;
        resultado
            .passo(`Apótema: a = l ÷ (2 · tg(${f(180 / n)}°)) ≅ <b>${f(apotema)}</b>`)
            .passo(`Raio: R = l ÷ (2 · sen(${f(180 / n)}°)) ≅ <b>${f(raio)}</b>`)
            .passo(`Perímetro: 2p = n · l = ${n} · ${f(lado)} ≅ <b>${f(perimetro)}</b>`)
            .passo(`Área = (perímetro · apótema) ÷ 2 = (${f(perimetro)} · ${f(apotema)}) ÷ 2 ≅ <b>${f(area)}</b>`)
            .passo(`O polígono se divide em ${n} triângulos iguais de base l e altura a: ${n} · (${f(lado)} · ${f(apotema)} ÷ 2) dá a mesma área.`);

        return resultado
            .definirResposta(`Área = <mark>${f(area)}</mark> &nbsp; Perímetro = <mark>${f(perimetro)}</mark> &nbsp; Lado = <mark>${f(lado)}</mark> &nbsp; Apótema = <mark>${f(apotema)}</mark>`)
            .comFigura(Desenhos.poligonoRegular(n, f(lado), f(apotema), f(raio)));
    }
}
