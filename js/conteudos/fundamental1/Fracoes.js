/**
 * Operações com frações, com MMC e simplificação.
 */
class Fracoes extends Conteudo {
    static SIMBOLOS = { '+': '+', '-': '−', '*': '×', '/': '÷' };

    constructor() {
        super({
            id: 'fracoes',
            nivel: 1,
            nome: 'Frações',
            descricao: 'Some, subtraia, multiplique e divida frações, com simplificação. Digite como 3/4.',
            campos: [
                Campo.texto('a', 'Primeira fração', '3/4'),
                Campo.selecao('op', 'Operação', [
                    ['+', '+ adição'],
                    ['-', '− subtração'],
                    ['*', '× multiplicação'],
                    ['/', '÷ divisão'],
                ], '+'),
                Campo.texto('b', 'Segunda fração', '5/6'),
            ],
        });
    }

    calcular(valores) {
        const fb = Formatador.fracaoBruta;
        const [an, ad] = Leitor.fracao(valores.a, 'Primeira fração');
        const [bn, bd] = Leitor.fracao(valores.b, 'Segunda fração');
        const op = valores.op;
        const resultado = new Resultado();

        let n;
        let d;
        if (op === '+' || op === '-') {
            [n, d] = this.somarOuSubtrair(an, ad, bn, bd, op, resultado);
        } else if (op === '*') {
            n = an * bn;
            d = ad * bd;
            resultado.passo(`Multiplique numerador com numerador e denominador com denominador: ${fb(an, ad)} × ${fb(bn, bd)} = ${fb(n, d)}`);
        } else {
            if (bn === 0) throw new ErroEntrada('Não dá para dividir por zero.');
            resultado.passo(`Mantenha a primeira fração e multiplique pelo inverso da segunda: ${fb(an, ad)} ÷ ${fb(bn, bd)} = ${fb(an, ad)} × ${fb(bd, bn)}`);
            n = an * bd;
            d = ad * bn;
            if (d < 0) {
                n = -n;
                d = -d;
            }
            resultado.passo(`= ${fb(n, d)}`);
        }

        this.simplificarEExplicar(n, d, resultado);

        const [sn, sd] = Matematica.simplificar(n, d);
        return resultado.definirResposta(`${fb(an, ad)} ${Fracoes.SIMBOLOS[op]} ${fb(bn, bd)} = <mark>${Formatador.fracao(sn, sd)}</mark>`);
    }

    somarOuSubtrair(an, ad, bn, bd, op, resultado) {
        const f = Formatador.numero;
        const p = Formatador.parenteses;
        const fb = Formatador.fracaoBruta;
        const m = Matematica.mmc(ad, bd);
        const a2 = an * (m / ad);
        const b2 = bn * (m / bd);

        if (ad === bd) {
            resultado.passo(`Os denominadores já são iguais (${f(ad)}). Basta ${op === '+' ? 'somar' : 'subtrair'} os numeradores.`);
        } else {
            resultado
                .passo(`Os denominadores são diferentes. Calcule o MMC(${f(ad)}, ${f(bd)}) = ${f(m)}.`)
                .passo(
                    'Divida o MMC pelo denominador e multiplique pelo numerador:<br>' +
                    `${fb(an, ad)} = ${fb(a2, m)} (pois ${f(m)} ÷ ${f(ad)} = ${f(m / ad)} e ${f(m / ad)} × ${p(an)} = ${f(a2)})<br>` +
                    `${fb(bn, bd)} = ${fb(b2, m)} (pois ${f(m)} ÷ ${f(bd)} = ${f(m / bd)} e ${f(m / bd)} × ${p(bn)} = ${f(b2)})`
                );
        }

        const n = op === '+' ? a2 + b2 : a2 - b2;
        resultado.passo(`${fb(a2, m)} ${Fracoes.SIMBOLOS[op]} ${fb(b2, m)} = ${fb(n, m)}`);
        return [n, m];
    }

    simplificarEExplicar(n, d, resultado) {
        const f = Formatador.numero;
        const fb = Formatador.fracaoBruta;
        const [sn, sd] = Matematica.simplificar(n, d);
        const divisor = Matematica.mdc(n, d);

        if (divisor > 1) {
            resultado.passo(`Simplifique dividindo em cima e embaixo por ${f(divisor)} (o MDC): ${fb(n, d)} = ${Formatador.fracao(sn, sd)}`);
        } else {
            resultado.passo('A fração já está na forma mais simples (irredutível).');
        }

        if (sd !== 1) {
            resultado.passo(`Em número decimal: ${f(sn)} ÷ ${f(sd)} ${Formatador.igualOuAprox(sn / sd)}`);
            if (Math.abs(sn) > sd) {
                const inteiros = Math.trunc(sn / sd);
                const resto = Math.abs(sn % sd);
                resultado.passo(`Como número misto: ${f(inteiros)} inteiros e ${fb(resto, sd)}`);
            }
        }
    }
}
