/**
 * Raízes quadradas, cúbicas e de qualquer índice, com simplificação de radicais.
 */
class Radiciacao extends Conteudo {
    constructor() {
        super({
            id: 'raiz',
            nivel: 2,
            nome: 'Raiz quadrada e cúbica',
            descricao: 'Calcule raízes e simplifique radicais, como √72 = 6√2.',
            campos: [
                Campo.numero('x', 'Radicando (número dentro da raiz)', '72'),
                Campo.numero('k', 'Índice (2 = quadrada, 3 = cúbica)', '2', { positivo: true }),
            ],
        });
    }

    calcular(valores) {
        const f = Formatador.numero;
        const p = Formatador.parenteses;
        const x = Leitor.numero(valores.x, 'Radicando');
        const k = Leitor.inteiro(valores.k, 'Índice');

        if (k < 2) throw new ErroEntrada('O índice deve ser 2 ou maior.');
        if (x < 0 && k % 2 === 0) throw new ErroEntrada('Raiz de índice par de número negativo não existe nos números reais.');

        const simbolo = k === 2 ? '√' : `<sup>${k}</sup>√`;
        if (x === 0) {
            return new Resultado(`${simbolo}0 = <mark>0</mark>`).passo(`${simbolo}0 = <b>0</b>, pois 0<sup>${k}</sup> = 0`);
        }
        const sinal = x < 0 ? -1 : 1;
        const modulo = Math.abs(x);
        const aproximado = sinal * modulo ** (1 / k);

        // Radicando inteiro: fatora e tira da raiz os grupos de k fatores iguais.
        if (Number.isInteger(modulo) && modulo > 0 && modulo < 1e12) {
            const pares = Matematica.agruparPotencias(Matematica.fatorar(modulo));
            let fora = 1;
            let dentro = 1;
            for (const [base, expoente] of pares) {
                fora *= base ** Math.floor(expoente / k);
                dentro *= base ** (expoente % k);
            }

            const textoSinal = sinal < 0 ? '−' : '';
            const simplificado = dentro === 1
                ? textoSinal + f(fora)
                : textoSinal + (fora === 1 ? '' : f(fora)) + simbolo + f(dentro);

            const resultado = new Resultado(`${simbolo}${f(x)} = <mark>${simplificado}</mark>${dentro === 1 ? '' : ' ≅ ' + f(aproximado)}`)
                .passo(`Fatore o radicando: ${f(modulo)} = ${Formatador.potencias(pares)}`)
                .passo(`Cada grupo de ${k} fatores iguais sai da raiz como um só fator.`);

            if (dentro === 1) {
                resultado.passo(`Raiz exata: ${simbolo}${f(x)} = <b>${simplificado}</b>, pois ${p(sinal * fora)}<sup>${k}</sup> = ${f(x)}`);
            } else {
                resultado
                    .passo(`${simbolo}${f(x)} = <b>${simplificado}</b>`)
                    .passo(`Valor aproximado: ≅ ${f(aproximado)}`);
            }
            return resultado;
        }

        const exata = Formatador.ehExato(aproximado) && Math.abs(aproximado ** k - x) < 1e-9;
        const sinalIgual = exata ? '=' : '≅';
        return new Resultado(`${simbolo}${f(x)} ${sinalIgual} <mark>${f(aproximado)}</mark>`)
            .passo(`${simbolo}${f(x)} ${sinalIgual} <b>${f(aproximado)}</b>`)
            .passo(`Confira: ${p(aproximado)}<sup>${k}</sup> ${sinalIgual} ${f(aproximado ** k)}`);
    }
}
