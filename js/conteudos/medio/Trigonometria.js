/**
 * Seno, cosseno e tangente de um ângulo em graus,
 * com valores exatos para os ângulos notáveis.
 */
class Trigonometria extends Conteudo {
    /** Valores exatos de [seno, cosseno, tangente] no 1º quadrante. */
    static NOTAVEIS = {
        0: ['0', '1', '0'],
        30: ['1/2', '√3/2', '√3/3'],
        45: ['√2/2', '√2/2', '1'],
        60: ['√3/2', '1/2', '√3'],
        90: ['1', '0', '—'],
    };

    constructor() {
        super({
            id: 'trigonometria',
            nivel: 3,
            nome: 'Seno, cosseno e tangente',
            descricao: 'Valores trigonométricos de um ângulo em graus, com valores exatos dos ângulos notáveis.',
            campos: [
                Campo.numero('g', 'Ângulo (graus)', '150'),
            ],
        });
    }

    /** Valor decimal ao lado do exato ("√3/2 ≅ 0,866"); some quando os dois são iguais ("1/2 = 0,5"). */
    static decimal(texto, valor) {
        if (texto === Formatador.numero(valor)) return '';
        return ' ' + Formatador.igualOuAprox(valor);
    }

    calcular(valores) {
        const f = Formatador.numero;
        const graus = Leitor.numero(valores.g, 'Ângulo');
        const reduzido = ((graus % 360) + 360) % 360;
        const radianos = (graus * Math.PI) / 180;
        const quadrante = reduzido < 90 ? 1 : reduzido < 180 ? 2 : reduzido < 270 ? 3 : 4;
        const referencia = [reduzido, 180 - reduzido, reduzido - 180, 360 - reduzido][quadrante - 1];

        const zerar = (v) => (Math.abs(v) < 1e-12 ? 0 : v);
        const sinal = (v) => (zerar(v) < 0 ? '−' : '');
        const seno = zerar(Math.sin(radianos));
        const cosseno = zerar(Math.cos(radianos));
        const semTangente = cosseno === 0;
        const tangente = semTangente ? NaN : zerar(seno / cosseno);

        const resultado = new Resultado();
        const emPi = Number.isInteger(graus) ? `${Formatador.multiploDePi(graus, 180)} ` : '';
        resultado.passo(`Em radianos: ${f(graus)} × π ÷ 180 = ${emPi}${Formatador.igualOuAprox(radianos)} rad`);

        if (reduzido % 90 === 0) {
            resultado.passo(`${f(reduzido)}° está sobre um eixo do ciclo trigonométrico.`);
        } else {
            resultado.passo(`${f(reduzido)}° está no ${quadrante}º quadrante. Ângulo de referência: ${f(referencia)}°.`);
        }

        // Textos exibidos: exatos se o ângulo for notável, senão decimais.
        let textoSeno = f(seno);
        let textoCosseno = f(cosseno);
        let textoTangente = semTangente ? 'não existe' : f(tangente);

        const exatos = Trigonometria.NOTAVEIS[referencia];
        if (exatos) {
            textoSeno = sinal(seno) + exatos[0];
            textoCosseno = sinal(cosseno) + exatos[1];
            textoTangente = semTangente ? 'não existe' : sinal(tangente) + exatos[2];
            resultado.passo(`Ângulo notável: use a tabela de ${f(referencia)}° e ajuste o sinal pelo quadrante (seno positivo no 1º e 2º, cosseno no 1º e 4º, tangente no 1º e 3º).`);
        }

        resultado
            .passo(`sen ${f(graus)}° = <b>${textoSeno}</b>${Trigonometria.decimal(textoSeno, seno)}`)
            .passo(`cos ${f(graus)}° = <b>${textoCosseno}</b>${Trigonometria.decimal(textoCosseno, cosseno)}`)
            .passo(semTangente
                ? `tg ${f(graus)}° não existe (cosseno igual a zero).`
                : `tg ${f(graus)}° = sen ÷ cos = <b>${textoTangente}</b>${Trigonometria.decimal(textoTangente, tangente)}`)
            .passo(`Relação fundamental: sen² + cos² = ${f(seno * seno + cosseno * cosseno)} ✓`);

        return resultado
            .definirResposta(`sen = <mark>${textoSeno}</mark> &nbsp; cos = <mark>${textoCosseno}</mark> &nbsp; tg = <mark>${textoTangente}</mark>`)
            .comGrafico({
                intervaloX: [0, 360],
                funcoes: [
                    (x) => Math.sin((x * Math.PI) / 180),
                    (x) => Math.cos((x * Math.PI) / 180),
                ],
                pontos: [
                    { x: reduzido, y: seno, rotulo: 'sen' },
                    { x: reduzido, y: cosseno, rotulo: 'cos' },
                ],
                legendas: ['seno', 'cosseno'],
            });
    }
}
